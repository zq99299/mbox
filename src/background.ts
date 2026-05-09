import { initAnalytics, trackExtensionLifecycle } from './utils/analytics'

console.log('mbox background script running')

initAnalytics().then(() => {
  trackExtensionLifecycle()
})
