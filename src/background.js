/**
 * Background Service Worker
 *
 * Chrome 扩展后台脚本
 * 处理扩展生命周期事件和统计追踪
 */

console.log('mbox background script running')

/**
 * 百度统计站点 ID
 */
const BAIDU_SITE_ID = 'aa8e46517a06c700f49eba75e92c103c'

/**
 * 百度统计 hm.gif 打点 URL
 */
const BAIDU_GIF_URL = 'https://hm.baidu.com/hm.gif'

/**
 * 百度统计协议版本
 */
const PROTOCOL_VERSION = '1.2.80'

/**
 * 发送打点请求
 *
 * 在 Service Worker 环境中使用 fetch 发送 hm.gif 请求
 *
 * @param params - 查询参数对象
 */
function sendBeacon(params) {
  const url = new URL(BAIDU_GIF_URL)
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })
  fetch(url.toString(), { mode: 'no-cors' }).catch(() => {})
}

/**
 * 追踪自定义事件
 *
 * @param category - 事件类别
 * @param action - 事件动作
 * @param label - 事件标签（可选）
 * @param value - 事件值（可选）
 */
function trackEvent(category, action, label, value) {
  sendBeacon({
    si: BAIDU_SITE_ID,
    et: '3',
    ep: `${category}*${action}*${label || ''}*${value || ''}`,
    lt: Date.now().toString(),
    v: PROTOCOL_VERSION,
    rnd: Math.floor(Math.random() * 2147483647).toString(),
  })
}

/**
 * 监听扩展安装/更新事件
 *
 * - install: 首次安装扩展
 * - update: 扩展更新，previousVersion 为旧版本号
 */
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    trackEvent('extension', 'install')
  } else if (details.reason === 'update') {
    trackEvent('extension', 'update', details.previousVersion)
  }
})
