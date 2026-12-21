// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 百度统计 hm.gif 打点模块
 *
 * 适用于 Chrome 扩展环境，无需加载 hm.js 脚本
 * 通过 Image beacon / fetch 直接向 hm.baidu.com/hm.gif 发送打点请求
 * 绕过 Manifest V3 的 CSP 限制
 *
 * @module utils/analytics
 */

import {
  BAIDU_SITE_ID,
  BAIDU_BASE_URL,
  BAIDU_GIF_URL,
  PROTOCOL_VERSION,
} from '../config/analytics'

/**
 * 扩展版本号
 * 通过 chrome.runtime.getManifest().version 动态读取，无需手动维护
 */
const EXTENSION_VERSION = chrome.runtime.getManifest().version

/**
 * 访客 ID
 * 用于识别 UV（独立访客）
 */
let visitorId = ''

/**
 * 是否已初始化
 */
let isInitialized = false

/**
 * 生成 UUID v4
 *
 * 使用 crypto.getRandomValues 生成随机 UUID
 * 符合 RFC 4122 规范
 *
 * @returns UUID 字符串
 */
function generateUUID(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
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
    const result = await chrome.storage.local.get('analytics_visitor_id')
    if (result.analytics_visitor_id) {
      return result.analytics_visitor_id as string
    }
  } catch {
    // ignore
  }

  const id = generateUUID()
  try {
    await chrome.storage.local.set({ analytics_visitor_id: id })
  } catch {
    // ignore
  }
  return id
}

/**
 * 生成随机数
 *
 * 用于防止请求缓存
 *
 * @returns 随机数字符串
 */
function getRandom(): string {
  return Math.floor(Math.random() * 2147483647).toString()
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
  const url = new URL(BAIDU_GIF_URL)
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })

  if (typeof Image !== 'undefined') {
    new Image().src = url.toString()
  } else {
    fetch(url.toString(), { mode: 'no-cors' }).catch(() => {})
  }
}

/**
 * 获取屏幕信息
 *
 * 获取屏幕分辨率和颜色深度、窗口尺寸、可视区域高度
 * 在 Service Worker 环境中返回空值
 *
 * @returns 包含 ds（分辨率）、cl（颜色深度）、ww（窗口宽度）、vl（可视区域高度）的对象
 */
function getScreenInfo(): { ds: string; cl: string; ww: string; vl: string } {
  try {
    if (typeof screen !== 'undefined' && typeof window !== 'undefined') {
      return {
        ds: `${screen.width}x${screen.height}`,
        cl: `${screen.colorDepth}-bit`,
        ww: `${window.innerWidth}`,
        vl: `${window.innerHeight}`,
      }
    }
  } catch {
    // ignore
  }
  return { ds: '', cl: '', ww: '', vl: '' }
}

/**
 * 获取浏览器信息
 *
 * 获取语言、Cookie 启用状态、Java 支持状态
 * 在 Service Worker 环境中返回空值
 *
 * @returns 包含 ln（语言）、ck（Cookie 启用状态）、ja（Java 支持）的对象
 */
function getNavigatorInfo(): { ln: string; ck: string; ja: string } {
  try {
    if (typeof navigator !== 'undefined') {
      return {
        ln: navigator.language.toLowerCase(),
        ck: navigator.cookieEnabled ? '1' : '0',
        ja: navigator.javaEnabled() ? '1' : '0',
      }
    }
  } catch {
    // ignore
  }
  return { ln: '', ck: '', ja: '' }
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
  if (isInitialized) return
  visitorId = await getOrCreateVisitorId()
  isInitialized = true
}

/**
 * 发送一次页面浏览打点
 *
 * 内部会自动拼接 BAIDU_BASE_URL 前缀和版本号路径
 * 版本信息用于在百度统计后台查看版本分布（免费版仅支持页面维度）
 *
 * @param pagePath - 页面路径或动作路径，如 '/pv/popup'、'/ev/mbox-json/mode'
 * @param pageTitle - 页面标题
 *
 * @example
 * ```typescript
 * // 实际发送的 URL 会包含版本号：
 * // https://mbox.mrcode.cn/v1.7.1/pv/popup
 * sendPv('/pv/popup', 'mbox 工具箱');
 * ```
 */
function sendPv(pagePath: string, pageTitle?: string): void {
  const { ds, cl, ww, vl } = getScreenInfo()
  const { ln, ck, ja } = getNavigatorInfo()
  const now = Date.now().toString()
  const rnd = getRandom()

  // 将版本号编码到 URL 路径中：/v{version}{pagePath}
  // 这样在百度统计"页面分析"中可以看到各版本的 PV 分布
  const versionedUrl = `${BAIDU_BASE_URL}/v${EXTENSION_VERSION}${pagePath}`

  sendBeacon({
    si: BAIDU_SITE_ID,              // siteId: 百度统计站点ID
    et: '0',                        // eventType: 0=页面浏览(PV)
    cc: '1',                        // clientConfig: 客户端配置标识，固定值1
    ck,                             // cookieEnabled: 是否启用Cookie (1/0)
    cl,                             // colorDepth: 颜色深度，如 "32-bit"
    ds,                             // displaySize: 屏幕分辨率，如 "1920x1080"
    ja,                             // javaEnabled: 是否支持Java (1/0)
    ln,                             // language: 浏览器语言，如 "zh-cn"
    lo: '0',                        // location: 地理位置（扩展场景无法获取，固定0）
    vl,                             // viewportHeight: 可视区域高度（像素）
    lv: '1',                        // loadVersion: 加载版本标识，固定值1
    rnd,                            // random: 随机数，防止请求缓存
    su: 'https://tongji.baidu.com/', // sourceUrl: 来源页面URL（扩展场景固定值）
    u: versionedUrl,                // url: 当前页面完整URL（包含版本号路径）
    tt: pageTitle || `MBOX v${EXTENSION_VERSION}`, // title: 页面标题（包含版本号）
    v: PROTOCOL_VERSION,            // version: 协议版本号，当前为 "1.3.2"
    lt: now,                        // loadTime: 页面加载时间戳（毫秒）
    r: '0',                         // referral: 推荐来源标识（扩展场景固定0）
    sn: Math.floor(Math.random() * 100000).toString(), // sessionNumber: 会话编号
    ww,                             // windowWidth: 窗口宽度（像素）
  })
}

/**
 * 上报访客 ID 自定义变量
 *
 * 仅由页面级 PV 调用，避免动作打点重复上报同一变量
 */
function sendVisitorVar(): void {
  sendBeacon({
    si: BAIDU_SITE_ID,              // siteId: 百度统计站点ID
    et: '2',                        // eventType: 2=自定义变量
    ep: `1*visitor_id*${visitorId}*1`, // eventParams: 自定义变量
                                    //   格式: 索引*变量名*变量值*结束标记
                                    //   visitor_id 用于精确UV统计，基于chrome.storage持久化
    lt: Date.now().toString(),      // loadTime: 事件触发时间戳（毫秒）
    v: PROTOCOL_VERSION,            // version: 协议版本号
    rnd: getRandom(),               // random: 随机数，防止请求缓存
  })
}

/**
 * 追踪页面浏览（PV）
 *
 * 发送 PV 打点和访客 ID 自定义变量
 *
 * @param pagePath - 页面路径，如 '/pv/popup'
 * @param pageTitle - 页面标题，如 'mbox 工具箱'
 *
 * @example
 * ```typescript
 * // 实际发送的 URL 会包含版本号：
 * // https://mbox.mrcode.cn/v1.7.1/pv/popup
 * trackPageView('/pv/popup', 'mbox 工具箱');
 * ```
 */
export function trackPageView(pagePath: string, pageTitle?: string): void {
  if (!isInitialized) return

  sendPv(pagePath, pageTitle)
  sendVisitorVar()
}

/**
 * 追踪功能动作（以虚拟 PV 形式上报）
 *
 * 免费版百度统计已下线事件分析报表，只能靠页面维度区分，
 * 因此动作统一收敛到 /ev/ 前缀下，与真实页面（/pv/ 前缀）隔离
 *
 * @param name - 动作路径，如 'mbox-header/profile-switch'
 * @param label - 枚举值标签，如 'on'、'from-popup'
 *
 * @example
 * ```typescript
 * // 实际发送：https://mbox.mrcode.cn/v1.7.1/ev/mbox-header/toggle-enabled/on
 * trackAction('mbox-header/toggle-enabled', 'on');
 * ```
 */
export function trackAction(name: string, label?: string): void {
  if (!isInitialized) return

  sendPv(`/ev/${name}${label ? `/${label}` : ''}`)
}

/**
 * 页面入口埋点
 *
 * 初始化统计后，依次上报版本探针与当前页面 PV
 *
 * @param pagePath - 页面路径，如 '/pv/popup'
 * @param pageTitle - 页面标题
 */
export async function initPageAnalytics(pagePath: string, pageTitle?: string): Promise<void> {
  await initAnalytics()
  trackAction('version')
  trackPageView(pagePath, pageTitle)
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
  if (!isInitialized) return

  sendBeacon({
    si: BAIDU_SITE_ID,
    et: '3',
    ep: `${category}*${action}*${label || ''}*${value || ''}`,
    lt: Date.now().toString(),
    v: PROTOCOL_VERSION,
    rnd: getRandom(),
  })
}

/**
 * 追踪扩展生命周期事件
 *
 * 监听扩展安装和更新事件，自动发送对应的打点
 * 应在 background 脚本中调用
 *
 * 注意：免费版百度统计无事件分析报表，故以虚拟 PV 形式上报
 *
 * @example
 * ```typescript
 * initAnalytics().then(() => {
 *   trackExtensionLifecycle();
 * });
 * ```
 */
export function trackExtensionLifecycle(): void {
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      trackAction('extension/install')
    } else if (details.reason === 'update') {
      trackAction('extension/update', details.previousVersion)
    }
  })
}
