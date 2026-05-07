import '../../styles/reset.scss';
import '../../styles/global.scss';
import { createApp } from 'vue';
import { pinia } from '../../stores';
import { initAppStorage } from '../../stores/utils/storageInitializer';
import JsonFormatApp from './JsonFormatApp.vue';

/**
 *
 */
async function initApp() {
  await initAppStorage();  
  const app = createApp(JsonFormatApp);
  app.use(pinia);
  app.mount('#app');
}

initApp().catch(error => {
  console.error('Failed to initialize mbox-json app:', error);
});
