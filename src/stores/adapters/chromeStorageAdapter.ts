/**
 * Chrome Storage 适配器
 *
 * 为 Pinia 持久化插件提供 Chrome Storage API 的自定义存储适配器
 * 解决 chrome.storage API 异步特性与 Pinia 持久化插件的同步要求的兼容性问题
 *
 * @module stores/adapters/chromeStorageAdapter
 */



/**
 * Chrome 存储区域类型
 * 支持 local、sync、session 三种存储区域
 */
type ChromeStorageArea = 'local' | 'sync' | 'session';

/**
 * 存储适配器接口
 * 符合 pinia-plugin-persistedstate 的 Storage 接口要求
 */
interface StorageAdapter {
  /**
   * 获取存储项
   * @param key - 存储键名
   * @returns 存储值的 JSON 字符串，如果不存在则返回 null
   */
  getItem: (key: string) => string | null;

  /**
   * 设置存储项
   * @param key - 存储键名
   * @param value - 存储值的 JSON 字符串
   */
  setItem: (key: string, value: string) => void;

  /**
   * 移除存储项
   * @param key - 存储键名
   */
  removeItem: (key: string) => void;
}

/**
 * 存储缓存映射
 * 用于存储区域名称到缓存数据的映射
 */
interface StorageCacheMap {
  [key: string]: Record<string, unknown>;
}

/**
 * 全局存储缓存
 * 使用内存缓存作为同步存储层，解决 chrome.storage API 的异步问题
 */
const storageCache: StorageCacheMap = {};

/**
 * 获取存储区域对应的缓存对象
 * @param area - 存储区域名称
 * @returns 缓存对象
 */
const getCache = (area: ChromeStorageArea): Record<string, unknown> => {
  if (!storageCache[area]) {
    storageCache[area] = {};
  }
  return storageCache[area];
};

/**
 * 设置存储区域对应的缓存对象
 * @param area - 存储区域名称
 * @param data - 要设置的缓存数据
 */
const setCache = (area: ChromeStorageArea, data: Record<string, unknown>): void => {
  storageCache[area] = data;
};

/**
 * 创建 Chrome Storage 适配器
 *
 * 该适配器使用内存缓存作为同步存储层，异步持久化到 chrome.storage
 * 解决了 chrome.storage API 的异步特性与 Pinia 持久化插件的同步要求之间的冲突
 *
 * 工作原理：
 * 1. 读取操作：从内存缓存中同步读取数据
 * 2. 写入操作：同步写入内存缓存，异步持久化到 chrome.storage
 * 3. 初始化：应用启动时从 chrome.storage 加载数据到内存缓存
 *
 * @param area - Chrome 存储区域（local、sync、session）
 * @returns 符合 pinia-plugin-persistedstate 要求的存储适配器
 *
 * @example
 * ```typescript
 * // 创建 local 存储适配器
 * const localAdapter = createChromeStorageAdapter('local');
 *
 * // 在 Pinia Store 中使用
 * export const useMyStore = defineStore('my', {
 *   state: () => ({ data: 'value' }),
 *   persist: {
 *     key: 'my-store',
 *     storage: localAdapter
 *   }
 * });
 * ```
 *
 * @example
 * ```typescript
 * // 创建 sync 存储适配器（跨设备同步）
 * const syncAdapter = createChromeStorageAdapter('sync');
 *
 * export const useThemeStore = defineStore('theme', {
 *   state: () => ({ theme: 'light' }),
 *   persist: {
 *     key: 'theme',
 *     storage: syncAdapter
 *   }
 * });
 * ```
 */
export const createChromeStorageAdapter = (area: ChromeStorageArea): StorageAdapter => {
  /**
   * 获取 Chrome Storage 实例
   */
  const storage = chrome.storage[area];

  /**
   * 获取存储项
   * 从内存缓存中同步读取数据
   *
   * @param key - 存储键名
   * @returns 存储值的 JSON 字符串，如果不存在则返回 null
   */
  const getItem = (key: string): string | null => {
    const cache = getCache(area);
    const value = cache[key];
    return value !== undefined ? JSON.stringify(value) : null;
  };

  /**
   * 设置存储项
   * 同步写入内存缓存，异步持久化到 chrome.storage
   *
   * @param key - 存储键名
   * @param value - 存储值的 JSON 字符串
   */
  const setItem = (key: string, value: string): void => {
    try {
      // 解析 JSON 字符串
      const data = JSON.parse(value);

      // 同步写入内存缓存
      const cache = getCache(area);
      cache[key] = data;

      // 异步持久化到 chrome.storage
      storage.set({ [key]: data }, () => {
        if (chrome.runtime.lastError) {
          console.error(`[chromeStorageAdapter] Failed to save to ${area} storage:`, chrome.runtime.lastError);
        }
      });
    } catch (error) {
    console.error(`[chromeStorageAdapter] Failed to parse value for ${area} storage:`, error);
  }
  };

  /**
   * 移除存储项
   * 同步从内存缓存中删除，异步从 chrome.storage 中删除
   *
   * @param key - 存储键名
   */
  const removeItem = (key: string): void => {
    // 同步从内存缓存中删除
    const cache = getCache(area);
    delete cache[key];

    // 异步从 chrome.storage 中删除
    storage.remove(key, () => {
      if (chrome.runtime.lastError) {
        console.error(`[chromeStorageAdapter] Failed to remove from ${area} storage:`, chrome.runtime.lastError);
      }
    });
  };

  return {
    getItem,
    setItem,
    removeItem
  };
};

/**
 * 初始化存储缓存
 * 从 chrome.storage 加载数据到内存缓存
 *
 * 该函数应该在应用启动时调用，用于初始化内存缓存
 * 确保 Pinia Store 的持久化插件能够正常工作
 *
 * @param area - Chrome 存储区域（local、sync、session）
 * @returns Promise<void>
 *
 * @example
 * ```typescript
 * // 在应用启动时初始化所有存储区域
 * await initStorageCache('local');
 * await initStorageCache('sync');
 * await initStorageCache('session');
 * ```
 */
export const initStorageCache = async (area: ChromeStorageArea): Promise<void> => {
  try {
    const storage = chrome.storage[area];
    const data = await storage.get(null);
    setCache(area, data);
  } catch (error) {
    console.error(`[chromeStorageAdapter] Failed to initialize ${area} storage cache:`, error);
    // 初始化失败时使用空缓存
    setCache(area, {});
  }
};

/**
 * 批量初始化所有存储区域
 *
 * @param areas - 要初始化的存储区域数组
 * @returns Promise<void>
 *
 * @example
 * ```typescript
 * // 初始化所有存储区域
 * await initAllStorageCaches(['local', 'sync', 'session']);
 * ```
 */
export const initAllStorageCaches = async (areas: ChromeStorageArea[] = ['local', 'sync', 'session']): Promise<void> => {
  await Promise.all(areas.map(area => initStorageCache(area)));
};

/**
 * 获取存储缓存的副本
 * 用于调试和测试
 *
 * @param area - Chrome 存储区域（local、sync、session）
 * @returns 存储缓存的副本
 */
export const getStorageCache = (area: ChromeStorageArea): Record<string, unknown> => {
  return { ...getCache(area) };
};

/**
 * 清空存储缓存
 * 用于调试和测试
 *
 * @param area - Chrome 存储区域（local、sync、session）
 */
export const clearStorageCache = (area: ChromeStorageArea): void => {
  setCache(area, {});
};

/**
 * 存储同步配置接口
 * 用于配置 chrome.storage.onChanged 监听器
 */
export interface StorageSyncConfig {
  /**
   * 存储键名
   */
  key: string;
  /**
   * 存储区域
   */
  area: ChromeStorageArea;
  /**
   * 同步回调函数
   * 当存储值变化时调用
   * @param newValue - 新值
   * @param oldValue - 旧值
   */
  onSync?: (newValue: unknown, oldValue: unknown) => void;
}

/**
 * 创建存储同步监听器
 *
 * 为指定的存储键创建 chrome.storage.onChanged 监听器
 * 当存储值变化时，调用 onSync 回调函数
 *
 * @param config - 同步配置
 * @returns 取消监听的函数
 *
 * @example
 * ```typescript
 * // 在 themeStore 中使用
 * const unsubscribe = createStorageSync({
 *   key: 'theme',
 *   area: 'sync',
 *   onSync: (newValue, oldValue) => {
 *     const newTheme = typeof newValue === 'string' ? newValue : newValue?.theme;
 *     theme.value = newTheme;
 *   }
 * });
 *
 * // 在组件卸载时取消监听
 * onUnmounted(() => {
 *   unsubscribe();
 * });
 * ```
 */
export const createStorageSync = (config: StorageSyncConfig): (() => void) => {
  const { key, area, onSync } = config;

  /**
   * chrome.storage.onChanged 监听器
   * @param areaName
   */
  const listener = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
    if (areaName === area && changes[key]) {
      const { newValue, oldValue } = changes[key];
      console.log(`[createStorageSync] ${area}.${key} changed:`, { newValue, oldValue });
      onSync?.(newValue, oldValue);
    }
  };

  // 添加监听器
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener(listener);
    console.log(`[createStorageSync] Listener added for ${area}.${key}`);
  } else {
    console.warn(`[createStorageSync] chrome.storage not available, skipping listener for ${area}.${key}`);
  }

  // 返回取消监听的函数
  return () => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.removeListener(listener);
      console.log(`[createStorageSync] Listener removed for ${area}.${key}`);
    }
  };
};
