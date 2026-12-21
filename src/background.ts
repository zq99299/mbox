// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

import { initAnalytics, trackExtensionLifecycle } from './utils/analytics'
import { initHeaderSync } from './background/headerSync'
import { initHeaderMonitor } from './background/headerMonitor'

console.log('mbox background script running')

// 请求头工具：DNR 规则同步（service worker 为 DNR 唯一写入方）
initHeaderSync()

// 请求头工具：命中监测（onRuleMatchedDebug 回执 + 会话保活）
initHeaderMonitor()

initAnalytics().then(() => {
  trackExtensionLifecycle()
})
