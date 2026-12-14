#!/bin/bash
# ====================================
# MBOX 扩展打包脚本（CI 专用）
# ====================================
# 与 scripts/pack.sh 的关系：
#   pack.sh 面向本机 macOS，默认读 ~/.mbox/mbox.pem、用 mac 的 Chrome 路径，
#   面向人手动执行，输出人可读的提示。本脚本面向 GitHub Actions（Linux），
#   只做「打包 + 校验 + 规范命名」，任何本地环境变化都不影响它。
#
# 输入（全部通过环境变量传）：
#   MBOX_PEM   必填，私钥路径（CI 里由 secret 解码到 $RUNNER_TEMP）
#   CHROME_BIN 选填，Chrome 可执行文件路径；不传则自动探测
#
# 前置条件：
#   dist/chrome/ 已构建好（由 npm run build:chrome 产出）
#
# 输出：
#   dist/mbox-<version>.crx   （version 取自 dist/chrome/manifest.json）
#   dist/mbox-<version>.zip   （与 crx 内容一致，Chrome 新版拦截 crx 手动安装时，
#                              用户可解压后「加载已解压的扩展程序」安装）
#
# 退出码：
#   0 = 打包且校验通过
#   1 = 前置检查失败（缺私钥 / 缺构建产物 / 缺工具 / 找不到 Chrome）
#   2 = 打包失败
#   3 = 校验失败（ID 不一致，说明用错了私钥）
#   4 = zip 打包失败
# ====================================

set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(cd "$SCRIPT_DIR/.." && pwd)

SRC_DIR="$ROOT_DIR/dist/chrome"
MANIFEST="$SRC_DIR/manifest.json"
CRX="$SRC_DIR.crx"
ZIP="$SRC_DIR.zip"

info() { printf '[info] %s\n' "$1"; }
ok()   { printf '[ ok ] %s\n' "$1"; }
warn() { printf '[warn] %s\n' "$1"; }
fail() { printf '[fail] %s\n' "$1" >&2; }

# ---------- 定位 Chrome ----------
detect_chrome() {
  if [ -n "${CHROME_BIN:-}" ]; then
    printf '%s' "$CHROME_BIN"
    return
  fi
  for c in \
    /usr/bin/google-chrome \
    /usr/bin/google-chrome-stable \
    /opt/google/chrome/chrome \
    /usr/bin/chromium \
    /usr/bin/chromium-browser \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do
    [ -x "$c" ] && { printf '%s' "$c"; return; }
  done
  for name in google-chrome google-chrome-stable chromium chromium-browser; do
    c=$(command -v "$name" 2>/dev/null || true)
    [ -n "$c" ] && [ -x "$c" ] && { printf '%s' "$c"; return; }
  done
  printf ''
}

CHROME_BIN=$(detect_chrome)

# ---------- 前置检查 ----------
[ -n "$CHROME_BIN" ] || { fail "找不到 Chrome，可用 CHROME_BIN 显式指定"; exit 1; }
[ -x "$CHROME_BIN" ] || { fail "Chrome 不可执行：$CHROME_BIN"; exit 1; }
[ -n "${MBOX_PEM:-}" ] || { fail "未设置 MBOX_PEM（私钥路径）"; exit 1; }
[ -f "$MBOX_PEM" ] || { fail "找不到私钥：$MBOX_PEM"; exit 1; }
[ -f "$MANIFEST" ] || { fail "找不到构建产物：${MANIFEST}（先执行 npm run build:chrome）"; exit 1; }
command -v python3 >/dev/null 2>&1 || { fail "缺少 python3（用于校验 crx）"; exit 1; }
command -v openssl >/dev/null 2>&1 || { fail "缺少 openssl（用于比对公钥）"; exit 1; }
command -v zip >/dev/null 2>&1 || { fail "缺少 zip（用于生成 zip 包）"; exit 1; }

info "Chrome：$($CHROME_BIN --version 2>/dev/null || echo "$CHROME_BIN")"
info "私钥：$MBOX_PEM"
info "产物目录：$SRC_DIR"

# ---------- 读取版本号 ----------
VERSION=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1], encoding="utf-8"))["version"])' "$MANIFEST")
[ -n "$VERSION" ] || { fail "manifest.json 中读不到 version"; exit 1; }
info "版本：$VERSION"

# ---------- 打包 ----------
PROFILE_DIR=$(mktemp -d)
PACK_LOG=$(mktemp)
trap 'rm -rf "$PROFILE_DIR" "$PACK_LOG"' EXIT

pack_once() {
  # 用 || true 兜住退出码：部分环境下 Chrome 打完包仍返回非 0，以产物是否存在为准
  "$CHROME_BIN" \
    --pack-extension="$SRC_DIR" \
    --pack-extension-key="$MBOX_PEM" \
    --no-message-box \
    --no-first-run \
    --user-data-dir="$PROFILE_DIR" \
    "$@" >"$PACK_LOG" 2>&1 || true
}

rm -f "$CRX"
# 清掉扩展目录内的历史打包产物（如本地产物残留），否则会被卷进 crx 和 zip
rm -f "$SRC_DIR"/*.zip "$SRC_DIR"/*.crx
info "开始打包（第 1 次尝试）"
pack_once

if [ ! -f "$CRX" ]; then
  warn "第 1 次未产出 crx，加 --no-sandbox --headless=new 重试"
  pack_once --no-sandbox --headless=new
fi

if [ ! -f "$CRX" ]; then
  fail "打包失败，Chrome 输出如下："
  cat "$PACK_LOG" >&2
  exit 2
fi

# ---------- 校验 ----------
info "校验产物公钥与 ID"
python3 - "$CRX" "$MBOX_PEM" "$MANIFEST" <<'PY'
import base64, hashlib, io, json, struct, subprocess, sys

crx_path, pem_path, manifest_path = sys.argv[1], sys.argv[2], sys.argv[3]

try:
    pub_der = subprocess.check_output(
        ['openssl', 'rsa', '-in', pem_path, '-pubout', '-outform', 'DER'],
        stderr=subprocess.DEVNULL
    )
except Exception:
    print('[fail] 无法从私钥导出公钥，私钥可能损坏')
    sys.exit(3)

def to_id(der: bytes) -> str:
    """把公钥 DER 换算成 Chrome 扩展 ID（sha256 前 16 字节映射到 a-p）"""
    h = hashlib.sha256(der).hexdigest()
    return ''.join(chr(ord('a') + int(c, 16)) for c in h[:32])

manifest = json.load(io.open(manifest_path, encoding='utf-8'))
manifest_key = manifest.get('key', '')
manifest_der = base64.b64decode(manifest_key) if manifest_key else b''
manifest_id = to_id(manifest_der) if manifest_der else '(无 key)'

crx = io.open(crx_path, 'rb').read()
if crx[:4] != b'Cr24':
    print('[fail] 不是合法的 crx 文件（魔数不符）')
    sys.exit(3)

version = struct.unpack('<I', crx[4:8])[0]
header_len = struct.unpack('<I', crx[8:12])[0]
header = crx[12:12 + header_len]

if pub_der not in header:
    print('[fail] crx 头中未找到与私钥配对的公钥（可能被其它密钥签了）')
    sys.exit(3)

print('  crx 版本      : %d' % version)
print('  crx 实际 ID   : %s' % to_id(pub_der))
print('  manifest ID   : %s' % manifest_id)

if not manifest_der:
    print('[warn] manifest 未设置 key，解压加载的 ID 会随路径变化')
elif manifest_id != to_id(pub_der):
    print('[fail] manifest.key 与签名私钥不同源：解压加载与 crx 安装会得到不同 ID')
    sys.exit(3)

print('[ ok ] 公钥一致、ID 一致')
PY

# ---------- 规范命名 ----------
OUT="$ROOT_DIR/dist/mbox-${VERSION}.crx"
mv -f "$CRX" "$OUT"

# ---------- 生成 zip 包 ----------
# 与 crx 内容一致，直接压 dist/chrome；manifest.json 必须在压缩包根目录
# -x 排除 macOS 垃圾文件（.DS_Store 等）和 Finder 压缩残留的 __MACOSX
info "开始生成 zip 包"
rm -f "$ZIP"
if ! ( cd "$SRC_DIR" && zip -qr "$ZIP" . -x ".*" "*/.*" "__MACOSX/*" ); then
  fail "zip 打包失败"
  exit 4
fi
ZIP_OUT="$ROOT_DIR/dist/mbox-${VERSION}.zip"
mv -f "$ZIP" "$ZIP_OUT"

ok "打包完成"
echo "  产物：${OUT}（$(du -h "$OUT" | cut -f1)）"
echo "  产物：${ZIP_OUT}（$(du -h "$ZIP_OUT" | cut -f1)）"
exit 0
