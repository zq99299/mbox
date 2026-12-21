// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

import { createApp } from 'vue';
import PopupApp from './PopupApp.vue';
import '../styles/reset.scss'
import '../styles/global.scss'
import pinia from '../stores/index';
import { initAppStorage } from '../stores/utils/storageInitializer';
import { initAnalytics, trackPageView } from '../utils/analytics';

/**
 * 初始化应用
 *
 * 创建 Vue 应用实例，初始化 Pinia 状态管理和存储缓存
 */
const initApp = async (): Promise<void> => {
  // 初始化存储缓存
  await initAppStorage();
  await initAnalytics();
  trackPageView('/popup');

  // 创建 Vue 应用实例
  const app = createApp(PopupApp);

  // 挂载 Pinia
  app.use(pinia);

  // 挂载应用
  app.mount('#app');
};

// 启动应用
initApp().catch(error => {
  console.error('Failed to initialize app:', error);
});
