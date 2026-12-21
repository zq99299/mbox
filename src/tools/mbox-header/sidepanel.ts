// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具侧边栏入口
 *
 * @module tools/mbox-header/sidepanel
 */

import '../../styles/reset.scss';
import '../../styles/global.scss';
import { createApp } from 'vue';
import { pinia } from '../../stores';
import { initAppStorage } from '../../stores/utils/storageInitializer';
import { initPageAnalytics } from '../../utils/analytics';
import SidepanelApp from './SidepanelApp.vue';
import { registerSidePanelPing } from './sidepanelBridge';
import './SidepanelApp.scss';
import './MonitorPanel.scss';

/**
 *
 */
async function initApp(): Promise<void> {
  await initAppStorage();
  // 让工具页能探测到「侧边栏已打开」
  registerSidePanelPing();
  await initPageAnalytics('/pv/panel/mbox-header', '请求头工具 · 侧边栏');
  const app = createApp(SidepanelApp);
  app.use(pinia);
  app.mount('#app');
}

initApp().catch((error) => {
  console.error('Failed to initialize mbox-header sidepanel:', error);
});
