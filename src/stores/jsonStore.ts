/**
 * JSON 工具状态管理 Store
 *
 * 管理 JSON 格式化工具的用户偏好设置
 * 只在当前页面内持久化，不需要跨页面共享
 *
 * @module stores/jsonStore
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { PiniaPluginContext } from 'pinia';
import { createChromeStorageAdapter } from './adapters/chromeStorageAdapter';
import { getDefaultUiSettings } from '../tools/mbox-json/utils/settingsConverter';
import type { UiSettings } from '../tools/mbox-json/types';

export const useJsonStore = defineStore('json', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * JSON 设置
   * 使用 UiSettings 接口，不包含 Infinity 值
   */
  const settings = ref<UiSettings>(getDefaultUiSettings());

  // ====================================
  // 计算属性
  // ====================================

  /**
   * 展开深度显示值
   * @returns 如果无限深度返回 '∞'，否则返回数值
   */
  const deepDisplay = computed<string>(() => {
    return settings.value.deepInfinity ? '∞' : String(settings.value.deep);
  });

  /**
   * 折叠阈值显示值
   * @returns 如果无限阈值返回 '∞'，否则返回数值
   */
  const collapsedNodeLengthDisplay = computed<string>(() => {
    return settings.value.collapsedNodeLengthInfinity ? '∞' : String(settings.value.collapsedNodeLength);
  });

  // ====================================
  // 方法
  // ====================================

  /**
   * 重置设置为默认值
   */
  const resetSettings = (): void => {
    settings.value = getDefaultUiSettings();
  };

  // ====================================
  // 返回状态和方法
  // ====================================

  return {
    settings,
    deepDisplay,
    collapsedNodeLengthDisplay,
    resetSettings,
  };
}, {
  persist: {
    /**
     * 存储键名
     */
    key: 'json',

    /**
     * 存储适配器
     * 使用 chrome.storage.local 存储本地设置
     */
    storage: createChromeStorageAdapter('local'),

    /**
     * 选择性持久化
     * 只持久化 settings 字段
     */
    pick: ['settings'],
    /**
     * 持久化后钩子
     * ctx 参数是 PiniaPluginContext 对象，包含 pinia、app、store、options
     * 使用 ctx.store 就能获取到 jsonStore.ts 的实例
     */
    afterHydrate: (ctx: PiniaPluginContext) => {
      console.log('[jsonStore] afterHydrate: state loaded from storage:', ctx.store?.settings);
    },
  },
});
