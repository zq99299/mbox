// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

import '../../styles/reset.scss';
import '../../styles/global.scss';
import { createApp } from 'vue';
import { pinia } from '../../stores';
import { initAppStorage } from '../../stores/utils/storageInitializer';
import { initPageAnalytics } from '../../utils/analytics';
import JsonFormatApp from './JsonFormatApp.vue';

/**
 *
 */
async function initApp() {
  await initAppStorage();
  await initPageAnalytics('/pv/tool/mbox-json', 'JSON 格式化');
  const app = createApp(JsonFormatApp);
  app.use(pinia);
  app.mount('#app');
}

initApp().catch(error => {
  console.error('Failed to initialize mbox-json app:', error);
});
