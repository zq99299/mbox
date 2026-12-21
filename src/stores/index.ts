// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Pinia 状态管理入口
 *
 * 创建并导出 Pinia 实例，注册持久化插件
 * 提供统一的状态管理入口
 *
 * @module stores/index
 */

import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';

/**
 * Pinia 实例
 *
 * 创建 Pinia 实例并注册持久化插件
 * 用于管理应用的全局状态
 *
 * @example
 * ```typescript
 * import { createApp } from 'vue';
 * import { pinia } from '@/stores';
 * import App from './App.vue';
 *
 * const app = createApp(App);
 * app.use(pinia);
 * app.mount('#app');
 * ```
 */
export const pinia = createPinia();

/**
 * 注册持久化插件
 *
 * 启用 pinia-plugin-persistedstate 插件
 * 支持 Store 的数据持久化功能
 *
 * 插件配置：
 * - 支持自定义存储适配器（如 chrome.storage）
 * - 支持选择性持久化（pick/omit）
 * - 支持序列化/反序列化
 * - 支持持久化前后的钩子（beforeHydrate/afterHydrate）
 *
 * @see {@link https://prazdevs.github.io/pinia-plugin-persistedstate/zh/guide/ | 官方文档}
 */
pinia.use(piniaPluginPersistedstate);

/**
 * 导出 Pinia 实例
 *
 * 供应用入口文件导入和使用
 *
 * @example
 * ```typescript
 * import { pinia } from '@/stores';
 * app.use(pinia);
 * ```
 */
export default pinia;
