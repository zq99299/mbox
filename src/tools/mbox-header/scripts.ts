/**
 * 请求头工具页入口
 *
 * @module tools/mbox-header/scripts
 */

import '../../styles/reset.scss';
import '../../styles/global.scss';
import { createApp } from 'vue';
import { pinia } from '../../stores';
import { initAppStorage } from '../../stores/utils/storageInitializer';
import { initAnalytics, trackPageView } from '../../utils/analytics';
import HeaderApp from './HeaderApp.vue';
import './HeaderApp.scss';

/**
 *
 */
async function initApp(): Promise<void> {
  await initAppStorage();
  await initAnalytics();
  trackPageView('/tools/mbox-header');
  const app = createApp(HeaderApp);
  app.use(pinia);
  app.mount('#app');
}

initApp().catch((error) => {
  console.error('Failed to initialize mbox-header app:', error);
});
