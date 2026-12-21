// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 存储初始化工具
 *
 * 提供存储初始化功能，从 chrome.storage 加载数据到内存缓存
 * 包含错误处理和降级逻辑，确保应用在非扩展环境中也能正常工作
 *
 * @module stores/utils/storageInitializer
 */

import { initAllStorageCaches, initStorageCache } from '../adapters/chromeStorageAdapter';

/**
 * Chrome 存储区域类型
 */
type ChromeStorageArea = 'local' | 'sync' | 'session';

/**
 * 初始化结果接口
 */
interface InitResult {
  /**
   * 是否成功
   */
  success: boolean;
  /**
   * 错误信息（如果失败）
   */
  error?: string;
  /**
   * 初始化的存储区域
   */
  area: ChromeStorageArea;
}

/**
 * 检查是否在浏览器扩展环境中
 *
 * @returns 如果在浏览器扩展环境中返回 true，否则返回 false
 */
const isExtensionEnvironment = (): boolean => {
  return typeof chrome !== 'undefined' && chrome.storage !== undefined;
};

/**
 * 初始化单个存储区域
 *
 * 从 chrome.storage 加载数据到内存缓存
 * 包含错误处理和降级逻辑
 *
 * @param area - Chrome 存储区域（local、sync、session）
 * @returns Promise<InitResult> 初始化结果
 *
 * @example
 * ```typescript
 * const result = await initStorageArea('local');
 * if (result.success) {
 *   console.log('Local storage initialized successfully');
 * } else {
 *   console.error('Failed to initialize local storage:', result.error);
 * }
 * ```
 */
export const initStorageArea = async (area: ChromeStorageArea): Promise<InitResult> => {
  try {
    // 检查是否在浏览器扩展环境中
    if (!isExtensionEnvironment()) {
      console.warn(`Not in extension environment, skipping ${area} storage initialization`);
      return {
        success: false,
        error: 'Not in extension environment',
        area
      };
    }

    // 初始化存储缓存
    await initStorageCache(area);

    return {
      success: true,
      area
    };
  } catch (error) {
    console.error(`Failed to initialize ${area} storage:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      area
    };
  }
};

/**
 * 初始化所有存储区域
 *
 * 批量初始化 local、sync、session 三个存储区域
 * 包含错误处理和降级逻辑
 *
 * @param areas - 要初始化的存储区域数组，默认为 ['local', 'sync', 'session']
 * @returns Promise<InitResult[]> 初始化结果数组
 *
 * @example
 * ```typescript
 * // 初始化所有存储区域
 * const results = await initAllStorageAreas();
 * results.forEach(result => {
 *   if (result.success) {
 *     console.log(`${result.area} storage initialized successfully`);
 *   } else {
 *     console.error(`Failed to initialize ${result.area} storage:`, result.error);
 *   }
 * });
 * ```
 */
export const initAllStorageAreas = async (
  areas: ChromeStorageArea[] = ['local', 'sync', 'session']
): Promise<InitResult[]> => {
  try {
    // 检查是否在浏览器扩展环境中
    if (!isExtensionEnvironment()) {
      console.warn('Not in extension environment, skipping storage initialization');
      return areas.map(area => ({
        success: false,
        error: 'Not in extension environment',
        area
      }));
    }

    // 批量初始化所有存储区域
    await initAllStorageCaches(areas);

    return areas.map(area => ({
      success: true,
      area
    }));
  } catch (error) {
    console.error('Failed to initialize storage areas:', error);
    return areas.map(area => ({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      area
    }));
  }
};

/**
 * 初始化应用存储
 *
 * 应用启动时调用，初始化所有必要的存储区域
 * 包含错误处理和降级逻辑，确保应用在非扩展环境中也能正常工作
 *
 * @param options - 初始化选项
 * @param options.areas - 要初始化的存储区域数组，默认为 ['local', 'sync', 'session']
 * @param options.silent - 是否静默模式（不输出日志），默认为 false
 * @returns Promise<InitResult[]> 初始化结果数组
 *
 * @example
 * ```typescript
 * // 在应用启动时初始化存储
 * const results = await initAppStorage();
 *
 * // 只初始化 local 和 sync
 * const results = await initAppStorage({
 *   areas: ['local', 'sync']
 * });
 *
 * // 静默模式（不输出日志）
 * const results = await initAppStorage({
 *   silent: true
 * });
 * ```
 */
export const initAppStorage = async (options?: {
  /**
   * 要初始化的存储区域数组
   * @default ['local', 'sync', 'session']
   */
  areas?: ChromeStorageArea[];
  /**
   * 是否静默模式（不输出日志）
   * @default false
   */
  silent?: boolean;
}): Promise<InitResult[]> => {
  const { areas = ['local', 'sync', 'session'], silent = false } = options || {};

  if (!silent) {
    console.log('Initializing app storage...');
  }

  const results = await initAllStorageAreas(areas);

  if (!silent) {
    const successCount = results.filter(r => r.success).length;
    const failCount = results.length - successCount;

    if (failCount === 0) {
      console.log('✅ All storage areas initialized successfully');
    } else {
      console.warn(`⚠️ ${successCount}/${results.length} storage areas initialized successfully`);
      results.forEach(result => {
        if (!result.success) {
          console.warn(`  - ${result.area}: ${result.error}`);
        }
      });
    }
  }

  return results;
};

/**
 * 检查存储初始化状态
 *
 * 检查指定的存储区域是否已成功初始化
 *
 * @param area - Chrome 存储区域（local、sync、session）
 * @returns Promise<boolean> 如果已初始化返回 true，否则返回 false
 *
 * @example
 * ```typescript
 * const isInitialized = await checkStorageInitialized('local');
 * if (isInitialized) {
 *   console.log('Local storage is initialized');
 * } else {
 *   console.log('Local storage is not initialized');
 * }
 * ```
 */
export const checkStorageInitialized = async (area: ChromeStorageArea): Promise<boolean> => {
  try {
    if (!isExtensionEnvironment()) {
      return false;
    }

    const result = await initStorageArea(area);
    return result.success;
  } catch (error) {
    console.error(`Failed to check ${area} storage initialization:`, error);
    return false;
  }
};
