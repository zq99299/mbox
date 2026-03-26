/**
 * 主题状态管理 Store
 *
 * 管理应用的主题状态（亮色/深色），支持跨设备同步
 * 使用 chrome.storage.sync 持久化，确保主题设置在所有设备上保持一致
 *
 * @module stores/themeStore
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { createChromeStorageAdapter } from './adapters/chromeStorageAdapter';

/**
 * 主题类型
 */
export type ThemeType = 'light' | 'dark';

/**
 * 主题 Store
 *
 * 管理应用的主题状态，提供主题切换功能
 * 数据持久化到 chrome.storage.sync，支持跨设备同步
 *
 * @example
 * ```typescript
 * import { useThemeStore } from '@/stores/themeStore';
 *
 * const themeStore = useThemeStore();
 *
 * // 获取当前主题
 * console.log(themeStore.theme); // 'light' | 'dark'
 *
 * // 切换主题
 * themeStore.toggleTheme();
 *
 * // 设置主题
 * themeStore.setTheme('dark');
 *
 * // 检查是否为深色主题
 * if (themeStore.isDark) {
 *   console.log('当前是深色主题');
 * }
 * ```
 */
export const useThemeStore = defineStore('theme', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * 当前主题
   * @default 'light'
   */
  const theme = ref<ThemeType>('light');

  // ====================================
  // 计算属性
  // ====================================

  /**
   * 是否为深色主题
   * @returns 如果当前主题为深色返回 true，否则返回 false
   */
  const isDark = computed(() => theme.value === 'dark');

  /**
   * 是否为亮色主题
   * @returns 如果当前主题为亮色返回 true，否则返回 false
   */
  const isLight = computed(() => theme.value === 'light');

  // ====================================
  // 操作方法
  // ====================================

  /**
   * 更新主题 UI
   *
   * 根据当前主题更新 document.body 的 class
   * 深色主题添加 'dark' class，亮色主题移除 'dark' class
   */
  const updateThemeUI = (): void => {
    if (theme.value === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };

  /**
   * 设置主题
   *
   * @param newTheme - 新的主题（'light' | 'dark'）
   *
   * @example
   * ```typescript
   * const themeStore = useThemeStore();
   * themeStore.setTheme('dark');
   * ```
   */
  const setTheme = (newTheme: ThemeType): void => {
    theme.value = newTheme;
    updateThemeUI();
  };

  /**
   * 切换主题
   *
   * 在亮色和深色主题之间切换
   *
   * @example
   * ```typescript
   * const themeStore = useThemeStore();
   * themeStore.toggleTheme();
   * ```
   */
  const toggleTheme = (): void => {
    const newTheme: ThemeType = theme.value === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  // ====================================
  // 返回状态和方法
  // ====================================

  return {
    theme,
    isDark,
    isLight,
    setTheme,
    toggleTheme
  };
}, {
  /**
   * 持久化配置
   */
  persist: {
    /**
     * 存储键名
     */
    key: 'theme',

    /**
     * 存储适配器
     * 使用 chrome.storage.sync 实现跨设备同步
     */
    storage: createChromeStorageAdapter('sync'),

    /**
     * 选择性持久化
     * 只持久化 theme 字段
     */
    pick: ['theme'],

    /**
     * 持久化后钩子
     * 在数据从存储中恢复后调用
     */
    afterHydrate: (state: any) => {
      // 更新 UI 主题
      if (state.theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
  }
});
