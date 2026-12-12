#!/bin/bash
# ====================================
# MBOX 扩展打包脚本
# ====================================
# 作用：
#   1. 用指定私钥把 dist/chrome 打包成 crx（CRX3）
#   2. 校验产物 ID 是否与 manifest 中的公钥一致
#   3. 校验产物里的公钥是否与本地私钥配对
#
# 用法：
#   bash scripts/pack.sh                     # 默认读 ~/.mbox/mbox.pem
#   MBOX_PEM=/path/to/other.pem bash scripts/pack.sh
#   bash scripts/pack.sh --keep              # 保留上一次的 crx 输出（默认直接覆盖）
#
# 退出码：
#   0 = 打包且校验通过
#   1 = 前置检查失败（缺私钥 / 缺构建产物 / 环境缺工具）
#   2 = 打包失败
#   3 = 校验失败（ID 不一致，说明用错了私钥）
# ====================================

set -u

# ---------- 路径解析 ----------
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
ROOT_DIR=$(cd "$SCRIPT_DIR/.." && pwd)

SRC_DIR="$ROOT_DIR/dist/chrome"
MANIFEST="$SRC_DIR/manifest.json"
CHROME_BIN="${CHROME_BIN:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PEM="${MBOX_PEM:-$HOME/.mbox/mbox.pem}"

# ---------- 输出辅助 ----------
info() { printf '\033[34m[info]\033[0m %s\n' "$1"; }
ok()   { printf '\033[32m[ ok ]\033[0m %s\n' "$1"; }
warn() { printf '\033[33m[warn]\033[0m %s\n' "$1"; }
fail() { printf '\033[31m[fail]\033[0m %s\n' "$1"; }

# ---------- 参数解析 ----------
# --build : 打包前先执行 npm run build:chrome
# --keep  : 保留上一次生成的 crx（默认直接覆盖）
KEEP=0
DO_BUILD=0
for arg in "$@"; do
  case "$arg" in
    --build) DO_BUILD=1 ;;
    --keep)  KEEP=1 ;;
    -h|--help)
      sed -n '2,20p' "$0"
      exit 0
      ;;
    *)
      echo "未知参数：$arg（可用：--build / --keep）"
      exit 1
      ;;
  esac
done

# ---------- 前置检查 ----------
[ -x "$CHROME_BIN" ] || { fail "找不到 Chrome：$CHROME_BIN"; exit 1; }
[ -f "$PEM" ] || { fail "找不到私钥：$PEM
        可用 MBOX_PEM=/path/to/key.pem 指定其它私钥"; exit 1; }
command -v python3 >/dev/null 2>&1 || { fail "缺少 python3（用于校验 crx 头）"; exit 1; }

# ---------- 可选：先构建 ----------
if [ "$DO_BUILD" -eq 1 ]; then
  info "先构建：npm run build:chrome"
  ( cd "$ROOT_DIR" && npm run build:chrome ) || { fail "构建失败"; exit 4; }
fi

# ---------- 构建产物检查 ----------
[ -f "$MANIFEST" ] || { fail "找不到构建产物：$MANIFEST
        请先执行 npm run build:chrome，或用 npm run release 一步到位"; exit 1; }

# 产物是否过期：src 里有文件比 dist 的 manifest 新，说明可能忘了重新构建
if [ -n "$(find "$ROOT_DIR/src" -newer "$MANIFEST" -type f -print -quit 2>/dev/null)" ]; then
  warn "src 中有文件比构建产物新，dist 可能已过期（建议 npm run release）"
fi

# 私钥权限提醒：不放宽也能跑，但权限过松说明有泄露风险
PERM=$(stat -f '%Lp' "$PEM" 2>/dev/null)
if [ -n "$PERM" ] && [ "$PERM" != "600" ]; then
  warn "私钥权限是 ${PERM}，建议改为 600：chmod 600 \"$PEM\""
fi

info "构建产物：$SRC_DIR"
info "签名私钥：$PEM"

# ---------- 清理旧产物 ----------
if [ "$KEEP" -eq 0 ]; then
  rm -f "$SRC_DIR.crx"
fi

# ---------- 打包 ----------
info "开始打包（CRX3）..."
if ! "$CHROME_BIN" --pack-extension="$SRC_DIR" --pack-extension-key="$PEM" --no-message-box; then
  fail "Chrome 打包失败"
  exit 2
fi

CRX="$SRC_DIR.crx"
[ -f "$CRX" ] || { fail "未生成 crx：$CRX"; exit 2; }
ok "已生成：${CRX}（$(du -h "$CRX" | cut -f1)）"

# ---------- 校验 ----------
info "校验产物公钥与 ID..."
python3 - "$CRX" "$PEM" "$MANIFEST" <<'PY'
import base64, hashlib, io, json, struct, subprocess, sys

crx_path, pem_path, manifest_path = sys.argv[1], sys.argv[2], sys.argv[3]

# 从私钥导出对应的公钥（DER），作为比对基准
try:
    pub_der = subprocess.check_output(
        ['openssl', 'rsa', '-in', pem_path, '-pubout', '-outform', 'DER'],
        stderr=subprocess.DEVNULL
    )
except Exception:
    print('\033[31m[fail]\033[0m 无法从私钥导出公钥，私钥可能损坏')
    sys.exit(3)

def to_id(der: bytes) -> str:
    """把公钥 DER 换算成 Chrome 扩展 ID（sha256 前 16 字节映射到 a-p）"""
    h = hashlib.sha256(der).hexdigest()
    return ''.join(chr(ord('a') + int(c, 16)) for c in h[:32])

# 读 manifest 里的 key（解压加载时用的 ID 基准）
manifest = json.load(io.open(manifest_path, encoding='utf-8'))
manifest_key = manifest.get('key', '')
manifest_der = base64.b64decode(manifest_key) if manifest_key else b''
manifest_id = to_id(manifest_der) if manifest_der else '(无 key)'

# 拆 crx 头
crx = io.open(crx_path, 'rb').read()
if crx[:4] != b'Cr24':
    print('\033[31m[fail]\033[0m 不是合法的 crx 文件（魔数不符）')
    sys.exit(3)
version = struct.unpack('<I', crx[4:8])[0]
header_len = struct.unpack('<I', crx[8:12])[0]
header = crx[12:12 + header_len]

# 公钥是否被写入 crx 头
if pub_der not in header:
    print('\033[31m[fail]\033[0m crx 头中未找到与私钥配对的公钥（可能被其它密钥签了）')
    sys.exit(3)
crx_pub_der = pub_der
crx_id = to_id(crx_pub_der)

print('  crx 版本      : %d' % version)
print('  头部长度      : %d 字节' % header_len)
print('  公钥 DER      : %d 字节' % len(pub_der))
print('  crx 实际 ID   : %s' % crx_id)
print('  manifest ID   : %s' % manifest_id)

if not manifest_der:
    print('\033[33m[warn]\033[0m manifest 未设置 key，解压加载的 ID 会随路径变化')
elif manifest_id != crx_id:
    print('\033[31m[fail]\033[0m manifest.key 与签名私钥不同源：解压加载与 crx 安装会得到不同 ID')
    sys.exit(3)

print('\033[32m[ ok ]\033[0m 公钥一致、ID 一致')
PY

STATUS=$?
if [ $STATUS -ne 0 ]; then
  fail "校验未通过（退出码 ${STATUS}），产物已保留供排查：$CRX"
  exit 3
fi

echo
ok "打包完成"
echo "  产物：$CRX"
echo "  提示：把这个文件连同发布说明一起分发；用户侧可用 chrome://extensions 核对 ID"
exit 0