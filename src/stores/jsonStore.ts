// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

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
import { createChromeStorageAdapter, createStorageSync } from './adapters/chromeStorageAdapter';
import { getDefaultUiSettings, migrateSettings } from '../tools/mbox-json/utils/settingsConverter';
import type { UiSettings, HistoryRecord, FavoriteRecord } from '../tools/mbox-json/types';
import { HISTORY_CONFIG, generatePreview, generateRecordId, generateContentHash } from '../tools/mbox-json/utils/recordUtils';

export const useJsonStore = defineStore('json', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * JSON 设置
   * 使用 UiSettings 接口，不包含 Infinity 值
   */
  const settings = ref<UiSettings>(getDefaultUiSettings());

  /**
   * 历史记录列表
   * 存储用户最近查看或编辑的JSON数据
   */
  const historyRecords = ref<HistoryRecord[]>([]);

  /**
   * 收藏记录列表
   * 存储用户手动收藏的JSON数据
   */
  const favoriteRecords = ref<FavoriteRecord[]>([]);

  /**
   * 是否已初始化监听器
   * 用于确保只添加一次 chrome.storage 监听器
   */
  let isListenerInitialized = false;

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
  // 历史记录管理方法
  // ====================================

  /**
   * 添加历史记录
   * 如果数据已存在则更新使用时间和次数并移到最前面，否则创建新记录
   * 同时同步更新收藏中相同数据的统计信息
   *
   * 性能特征：
   * - 时间复杂度 O(n)，n 为历史记录数量（最多30条）
   * - 使用 contentHash 进行去重，效率高
   * - 数据量超过 MAX_DATA_SIZE (512KB) 时静默不记录（自动行为，不抛错）
   *
   * 异常数据处理：
   * - 空数据或只有空白字符 → 不记录
   * - 非标准 JSON → 仍然可以保存原始字符串
   * - 包含特殊字符 → 正常存储
   *
   * @param data - JSON数据字符串
   * @param customName
   * @returns 新增或命中的历史记录，数据为空或超过大小上限时返回 null
   */
  const addHistoryRecord = (data: string, customName?: string): HistoryRecord | null => {
    if (!data || !data.trim()) {
      return null;
    }

    if (new Blob([data]).size > HISTORY_CONFIG.MAX_DATA_SIZE) {
      return null;
    }

    const contentHash = generateContentHash(data);
    const existingIndex = historyRecords.value.findIndex(
      (record) => record.contentHash === contentHash
    );

    const now = Date.now();

    if (existingIndex !== -1) {
      const record = historyRecords.value[existingIndex];
      // 节流：自动格式化/多面板挂载会在短时间内重复保存同一数据，
      // 窗口内跳过更新，避免无意义的全量持久化写入与跨页同步风暴
      if (now - record.lastUsedAt < HISTORY_CONFIG.SAVE_THROTTLE_MS) {
        return record;
      }
      record.lastUsedAt = now;
      record.useCount++;

      // 收藏名称优先：如果同数据存在收藏记录，以收藏名称为准
      const favoriteRecord = favoriteRecords.value.find(r => r.contentHash === contentHash);
      if (favoriteRecord && favoriteRecord.name !== record.name) {
        record.name = favoriteRecord.name;
      }

      if (existingIndex !== 0) {
        historyRecords.value.splice(existingIndex, 1);
        historyRecords.value.unshift(record);
      }

      // 同步更新收藏中相同数据的统计
      const favoriteIndex = favoriteRecords.value.findIndex(r => r.contentHash === contentHash);
      if (favoriteIndex !== -1) {
        const favRecord = favoriteRecords.value[favoriteIndex];
        favRecord.lastUsedAt = now;
        favRecord.useCount++;
        if (favoriteIndex !== 0) {
          favoriteRecords.value.splice(favoriteIndex, 1);
          favoriteRecords.value.unshift(favRecord);
        }
      }

      return record;
    } else {
      const favoriteRecord = favoriteRecords.value.find(r => r.contentHash === contentHash);
      
      const newRecord: HistoryRecord = {
        id: generateRecordId(),
        name: customName || favoriteRecord?.name || '未命名记录',
        data,
        preview: generatePreview(data),
        contentHash,
        createdAt: now,
        lastUsedAt: now,
        useCount: 1,
        dataSize: new Blob([data]).size,
      };
      historyRecords.value.unshift(newRecord);

      if (historyRecords.value.length > HISTORY_CONFIG.MAX_HISTORY_RECORDS) {
        historyRecords.value.pop();
      }

      return newRecord;
    }
  };

  /**
   * 删除历史记录
   * @param id - 要删除的记录ID
   */
  const removeHistoryRecord = (id: string): void => {
    const index = historyRecords.value.findIndex((record) => record.id === id);
    if (index !== -1) {
      historyRecords.value.splice(index, 1);
    }
  };

  /**
   * 清空所有历史记录
   */
  const clearHistory = (): void => {
    historyRecords.value = [];
  };

  /**
   * 根据 contentHash 重命名历史记录和收藏记录
   * 同时更新具有相同 contentHash 的历史记录和收藏记录的名称
   * 
   * @param contentHash - 数据内容哈希
   * @param newName - 新名称
   */
  const renameByContentHash = (contentHash: string, newName: string): void => {
    const historyRecord = historyRecords.value.find(r => r.contentHash === contentHash);
    if (historyRecord) {
      historyRecord.name = newName;
    }
    const favoriteRecord = favoriteRecords.value.find(r => r.contentHash === contentHash);
    if (favoriteRecord) {
      favoriteRecord.name = newName;
    }
  };

  // ====================================
  // 收藏记录管理方法
  // ====================================

  /**
   * 添加收藏记录
   * 支持去重检测，如果相同数据已收藏过则返回重复信息
   *
   * @param name - 用户自定义名称
   * @param data - JSON数据字符串
   * @returns 添加结果对象
   *   - success: 是否成功
   *   - isDuplicate: 是否为重复数据
   *   - duplicateName: 重复时的旧名称（仅 isDuplicate=true 时有值）
   */
  const addFavorite = (name: string, data: string): { 
    success: boolean; 
    isDuplicate: boolean; 
    duplicateName?: string 
  } => {
    if (!data || !data.trim()) {
      return { success: false, isDuplicate: false };
    }

    if (!name || !name.trim()) {
      return { success: false, isDuplicate: false };
    }

    if (new Blob([data]).size > HISTORY_CONFIG.MAX_DATA_SIZE) {
      return { success: false, isDuplicate: false };
    }

    if (favoriteRecords.value.length >= HISTORY_CONFIG.MAX_FAVORITE_RECORDS) {
      return { success: false, isDuplicate: false };
    }

    const contentHash = generateContentHash(data);
    
    const existingIndex = favoriteRecords.value.findIndex(
      (record) => record.contentHash === contentHash
    );

    if (existingIndex !== -1) {
      return { 
        success: true, 
        isDuplicate: true, 
        duplicateName: favoriteRecords.value[existingIndex].name 
      };
    }

    const now = Date.now();
    const newRecord: FavoriteRecord = {
      id: generateRecordId(),
      name,
      data,
      preview: generatePreview(data),
      contentHash,
      createdAt: now,
      lastUsedAt: now,
      useCount: 1,
      dataSize: new Blob([data]).size,
    };
    favoriteRecords.value.unshift(newRecord);
    return { success: true, isDuplicate: false };
  };

  /**
   * 更新已存在的收藏记录（用于覆盖重复收藏）
   * 同时同步更新历史记录中相同数据的统计信息
   * @param name - 新的名称
   * @param data - JSON数据字符串
   */
  const updateExistingFavorite = (name: string, data: string): void => {
    const contentHash = generateContentHash(data);
    const now = Date.now();
    
    const existingIndex = favoriteRecords.value.findIndex(
      (record) => record.contentHash === contentHash
    );

    if (existingIndex !== -1) {
      const record = { ...favoriteRecords.value[existingIndex] };
      record.name = name;
      record.lastUsedAt = now;
      record.useCount++;
      favoriteRecords.value.splice(existingIndex, 1);
      favoriteRecords.value.unshift(record);

      // 同步更新历史记录中相同数据的统计
      const historyIndex = historyRecords.value.findIndex(r => r.contentHash === contentHash);
      if (historyIndex !== -1) {
        const histRecord = { ...historyRecords.value[historyIndex] };
        histRecord.lastUsedAt = now;
        histRecord.useCount++;
        historyRecords.value.splice(historyIndex, 1);
        historyRecords.value.unshift(histRecord);
      }
    }
  };

  /**
   * 删除收藏记录
   * @param id - 要删除的记录ID
   */
  const removeFavorite = (id: string): void => {
    const index = favoriteRecords.value.findIndex((record) => record.id === id);
    if (index !== -1) {
      favoriteRecords.value.splice(index, 1);
    }
  };

  /**
   * 重命名收藏记录
   * 同时同步到历史记录中相同 contentHash 的记录（收藏名称是权威来源，应反映到历史流水）
   * @param id - 要重命名的记录ID
   * @param newName - 新名称
   */
  const renameFavorite = (id: string, newName: string): void => {
    const record = favoriteRecords.value.find((record) => record.id === id);
    if (record) {
      record.name = newName;

      // 同步到历史记录中相同 contentHash 的记录
      const historyRecord = historyRecords.value.find(r => r.contentHash === record.contentHash);
      if (historyRecord) {
        historyRecord.name = newName;
      }
    }
  };

  /**
   * 增加使用次数
   * 用于从历史记录或收藏恢复数据时更新使用统计
   * 同时更新历史记录和收藏中具有相同 contentHash 的记录
   * @param id - 记录ID
   * @param type - 记录类型：'history' 或 'favorite'
   */
  const incrementUseCount = (id: string, type: 'history' | 'favorite'): void => {
    const sourceRecords = type === 'history' ? historyRecords.value : favoriteRecords.value;
    const sourceIndex = sourceRecords.findIndex(r => r.id === id);
    
    if (sourceIndex === -1) return;
    
    const sourceRecord = sourceRecords[sourceIndex];
    const contentHash = sourceRecord.contentHash;
    const now = Date.now();

    // 更新历史记录中匹配的记录
    const historyIndex = historyRecords.value.findIndex(r => r.contentHash === contentHash);
    if (historyIndex !== -1) {
      const record = historyRecords.value[historyIndex];
      record.useCount++;
      record.lastUsedAt = now;
      if (historyIndex !== 0) {
        historyRecords.value.splice(historyIndex, 1);
        historyRecords.value.unshift(record);
      }
    }

    // 更新收藏中匹配的记录
    const favoriteIndex = favoriteRecords.value.findIndex(r => r.contentHash === contentHash);
    if (favoriteIndex !== -1) {
      const record = favoriteRecords.value[favoriteIndex];
      record.useCount++;
      record.lastUsedAt = now;
      if (favoriteIndex !== 0) {
        favoriteRecords.value.splice(favoriteIndex, 1);
        favoriteRecords.value.unshift(record);
      }
    }
  };

  // ====================================
  // 跨页面同步监听器
  // ====================================

  /**
   * 初始化存储同步监听器
   * 监听 chrome.storage.local 中 'json' 键的变化
   * 当其他页面修改数据时，自动同步到当前页面
   */
  const initializeListeners = (): void => {
    if (isListenerInitialized) {
      return;
    }

    createStorageSync({
      key: 'json',
      area: 'local',
      onSync: (newValue) => {
        if (newValue && typeof newValue === 'object') {
          // 跨页面同步：同步 settings、historyRecords、favoriteRecords
          // settings 同步后，不同页面的 settings 趋于一致，使 setItem 去重检查更有效
          const data = newValue as { settings?: Partial<UiSettings>; historyRecords?: HistoryRecord[]; favoriteRecords?: FavoriteRecord[] };
          if (data.settings) {
            const currentJson = JSON.stringify(settings.value);
            const newJson = JSON.stringify(data.settings);
            if (currentJson !== newJson) {
              // 经过 migrateSettings 处理，确保数据格式兼容
              settings.value = migrateSettings(data.settings);
            }
          }
          if (data.historyRecords) {
            const currentJson = JSON.stringify(historyRecords.value);
            const newJson = JSON.stringify(data.historyRecords);
            if (currentJson !== newJson) {
              // 原地替换保持数组引用不变，配合列表 v-memo 避免未变化记录的重渲染
              historyRecords.value.splice(0, historyRecords.value.length, ...data.historyRecords);
            }
          }
          if (data.favoriteRecords) {
            const currentJson = JSON.stringify(favoriteRecords.value);
            const newJson = JSON.stringify(data.favoriteRecords);
            if (currentJson !== newJson) {
              favoriteRecords.value.splice(0, favoriteRecords.value.length, ...data.favoriteRecords);
            }
          }
        }
      }
    });

    isListenerInitialized = true;
  };

  initializeListeners();

  // ====================================
  // 返回状态和方法
  // ====================================

  return {
    settings,
    historyRecords,
    favoriteRecords,
    deepDisplay,
    collapsedNodeLengthDisplay,
    resetSettings,
    addHistoryRecord,
    removeHistoryRecord,
    renameByContentHash,
    clearHistory,
    addFavorite,
    updateExistingFavorite,
    removeFavorite,
    renameFavorite,
    incrementUseCount,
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
     * 持久化 settings、historyRecords、favoriteRecords 字段
     */
    pick: ['settings', 'historyRecords', 'favoriteRecords'],
    /**
     * 持久化后钩子
     * ctx 参数是 PiniaPluginContext 对象，包含 pinia、app、store、options
     * 使用 ctx.store 就能获取到 jsonStore.ts 的实例
     * @param ctx
     */
    afterHydrate: (ctx: PiniaPluginContext) => {
      const current = ctx.store.settings as Partial<UiSettings>;
      ctx.store.settings = migrateSettings(current);
    },
  },
});
