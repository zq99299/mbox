/**
 * 主题状态管理 Store
 *
 * 管理应用的主题状态（亮色/深色），支持跨设备同步
 * 使用 chrome.storage.sync 持久化，确保主题设置在所有设备上保持一致
 *
 * @module stores/themeStore
 */

import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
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

  /**
   * 是否已初始化监听器
   * 用于确保只添加一次 chrome.storage 监听器
   */
  let isListenerInitialized = false;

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
    console.log('[themeStore] setTheme called:', newTheme);
    theme.value = newTheme;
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
    console.log('[themeStore] toggleTheme called, current:', theme.value, 'new:', newTheme);
    setTheme(newTheme);
  };

  // ====================================
  // 监听器和初始化
  // ====================================

  /**
   * 初始化主题监听器
   * 只在第一次调用时执行
   */
  const initializeListeners = (): void => {
    if (isListenerInitialized) {
      console.log('[themeStore] initializeListeners: already initialized, skipping');
      return;
    }

    console.log('[themeStore] initializeListeners: starting initialization');

    // 监听主题变化，自动更新 UI
    watch(theme, (newTheme, oldTheme) => {
      console.log('[themeStore] watch: theme changed from', oldTheme, 'to', newTheme);
      updateThemeUI();
    });

    // 初始化 UI
    console.log('[themeStore] initializeListeners: calling updateThemeUI with theme:', theme.value);
    updateThemeUI();

    // 监听 chrome.storage 变化，实现跨页面同步
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
        console.log('[themeStore] initializeListeners: adding chrome.storage.onChanged listener');
        const storageListener = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
          console.log('[themeStore] chrome.storage.onChanged triggered:', { changes, areaName });
          if (areaName === 'sync' && changes.theme) {
            const newValue = changes.theme.newValue;
            console.log('[themeStore] chrome.storage.onChanged: newValue:', newValue);
            
            // newValue 可能是对象 {theme: 'dark'} 或字符串 'dark'
            const newTheme = typeof newValue === 'string' ? newValue : (newValue as any)?.theme;
            console.log('[themeStore] chrome.storage.onChanged: extracted theme:', newTheme);
            
            if (newTheme === 'light' || newTheme === 'dark') {
              console.log('[themeStore] chrome.storage.onChanged: updating theme.value to', newTheme);
              theme.value = newTheme;
            } else {
              console.warn('[themeStore] chrome.storage.onChanged: invalid theme value:', newTheme);
            }
          }
        };
        chrome.storage.onChanged.addListener(storageListener);
      } else {
        console.warn('[themeStore] initializeListeners: chrome.storage not available');
      }

    isListenerInitialized = true;
    console.log('[themeStore] initializeListeners: completed');
  };

  // 初始化监听器
  initializeListeners();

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
      console.log('[themeStore] afterHydrate: state loaded from storage:', state);
      
      // state 可能是整个 store 对象或只包含 theme 的对象
      // 尝试从不同位置获取 theme 值
      const themeValue = state?.theme || state?.store?.theme || state?.pinia?.state?.value?.theme;
      console.log('[themeStore] afterHydrate: extracted theme value:', themeValue);
      
      // 更新 UI 主题
      if (themeValue === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
      console.log('[themeStore] afterHydrate: UI updated with theme:', themeValue);
    }
  }
});
