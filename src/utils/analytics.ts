/**
 * 百度统计 hm.gif 打点模块
 *
 * 适用于 Chrome 扩展环境，无需加载 hm.js 脚本
 * 通过 Image beacon / fetch 直接向 hm.baidu.com/hm.gif 发送打点请求
 * 绕过 Manifest V3 的 CSP 限制
 *
 * @module utils/analytics
 */

/**
 * 百度统计站点 ID
 * 从百度统计后台获取
 */
const BAIDU_SITE_ID = 'aa8e46517a06c700f49eba75e92c103c';

/**
 * 百度统计注册域名
 * cu 参数必须匹配此域名，否则数据会被丢弃
 * 仅用于构造 cu 参数，不发起实际网络请求
 */
const BAIDU_BASE_URL = 'https://mrcode.mbox.cn';

/**
 * 百度统计 hm.gif 打点 URL
 */
const BAIDU_GIF_URL = 'https://hm.baidu.com/hm.gif';

/**
 * 百度统计协议版本
 */
const PROTOCOL_VERSION = '1.2.80';

/**
 * 访客 ID
 * 用于识别 UV（独立访客）
 */
let visitorId = '';

/**
 * 是否已初始化
 */
let isInitialized = false;

/**
 * 生成 UUID v4
 *
 * 使用 crypto.getRandomValues 生成随机 UUID
 * 符合 RFC 4122 规范
 *
 * @returns UUID 字符串
 */
function generateUUID(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * 获取或创建访客 ID
 *
 * 从 chrome.storage.local 中获取已存在的访客 ID
 * 如果不存在则创建新的 UUID 并存储
 *
 * @returns 访客 ID
 */
async function getOrCreateVisitorId(): Promise<string> {
  try {
    const result = await chrome.storage.local.get('analytics_visitor_id');
    if (result.analytics_visitor_id) {
      return result.analytics_visitor_id as string;
    }
  } catch {
    // ignore
  }

  const id = generateUUID();
  try {
    await chrome.storage.local.set({ analytics_visitor_id: id });
  } catch {
    // ignore
  }
  return id;
}

/**
 * 生成随机数
 *
 * 用于防止请求缓存
 *
 * @returns 随机数字符串
 */
function getRandom(): string {
  return Math.floor(Math.random() * 2147483647).toString();
}

/**
 * 发送打点请求
 *
 * 通过 Image beacon 或 fetch 发送 hm.gif 请求
 * 在普通页面环境使用 Image，在 Service Worker 环境使用 fetch
 *
 * @param params - 查询参数对象
 */
function sendBeacon(params: Record<string, string>): void {
  const url = new URL(BAIDU_GIF_URL);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  if (typeof Image !== 'undefined') {
    new Image().src = url.toString();
  } else {
    fetch(url.toString(), { mode: 'no-cors' }).catch(() => {});
  }
}

/**
 * 获取屏幕信息
 *
 * 获取屏幕分辨率和颜色深度
 * 在 Service Worker 环境中返回空值
 *
 * @returns 包含 ds（分辨率）和 cl（颜色深度）的对象
 */
function getScreenInfo(): { ds: string; cl: string } {
  try {
    if (typeof screen !== 'undefined') {
      return {
        ds: `${screen.width}x${screen.height}`,
        cl: `${screen.colorDepth}-bit`,
      };
    }
  } catch {
    // ignore
  }
  return { ds: '', cl: '' };
}

/**
 * 获取浏览器信息
 *
 * 获取语言和 Cookie 启用状态
 * 在 Service Worker 环境中返回空值
 *
 * @returns 包含 ln（语言）和 ck（Cookie 启用状态）的对象
 */
function getNavigatorInfo(): { ln: string; ck: string } {
  try {
    if (typeof navigator !== 'undefined') {
      return {
        ln: navigator.language.toLowerCase(),
        ck: navigator.cookieEnabled ? '1' : '0',
      };
    }
  } catch {
    // ignore
  }
  return { ln: '', ck: '' };
}

/**
 * 初始化统计模块
 *
 * 获取或创建访客 ID，用于 UV 识别
 * 应在应用启动时调用
 *
 * @example
 * ```typescript
 * await initAnalytics();
 * ```
 */
export async function initAnalytics(): Promise<void> {
  if (isInitialized) return;
  visitorId = await getOrCreateVisitorId();
  isInitialized = true;
}

/**
 * 追踪页面浏览（PV）
 *
 * 发送 PV 打点和访客 ID 自定义变量
 * 内部会自动拼接 BAIDU_BASE_URL 前缀
 *
 * @param pagePath - 页面路径，如 '/popup'
 *
 * @example
 * ```typescript
 * trackPageView('/json-format');
 * ```
 */
export function trackPageView(pagePath: string): void {
  if (!isInitialized) return;

  const { ds, cl } = getScreenInfo();
  const { ln, ck } = getNavigatorInfo();
  const now = Date.now().toString();
  const rnd = getRandom();

  sendBeacon({
    si: BAIDU_SITE_ID,
    et: '0',
    cu: encodeURIComponent(BAIDU_BASE_URL + pagePath),
    ds,
    cl,
    ln,
    ck,
    lt: now,
    v: PROTOCOL_VERSION,
    rnd,
  });

  sendBeacon({
    si: BAIDU_SITE_ID,
    et: '2',
    ep: `1*visitor_id*${visitorId}*1`,
    lt: now,
    v: PROTOCOL_VERSION,
    rnd: getRandom(),
  });
}

/**
 * 追踪自定义事件
 *
 * 发送自定义事件打点
 *
 * @param category - 事件类别，如 'tool'、'extension'
 * @param action - 事件动作，如 'open'、'install'
 * @param label - 事件标签（可选），如工具 ID
 * @param value - 事件值（可选）
 *
 * @example
 * ```typescript
 * trackEvent('tool', 'open', 'mbox-json');
 * trackEvent('extension', 'update', '1.0.8');
 * ```
 */
export function trackEvent(category: string, action: string, label?: string, value?: string): void {
  if (!isInitialized) return;

  sendBeacon({
    si: BAIDU_SITE_ID,
    et: '3',
    ep: `${category}*${action}*${label || ''}*${value || ''}`,
    lt: Date.now().toString(),
    v: PROTOCOL_VERSION,
    rnd: getRandom(),
  });
}
