import { initAnalytics, trackExtensionLifecycle } from './utils/analytics'
import { initHeaderSync } from './background/headerSync'

console.log('mbox background script running')

// 请求头工具：DNR 规则同步 + badge 维护（service worker 为 DNR 唯一写入方）
initHeaderSync()

initAnalytics().then(() => {
  trackExtensionLifecycle()
})
