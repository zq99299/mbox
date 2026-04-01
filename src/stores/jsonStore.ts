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
import type { UiSettings, HistoryRecord, FavoriteRecord } from '../tools/mbox-json/types';
import { HISTORY_CONFIG, normalizeJson, generatePreview, generateRecordId } from '../tools/mbox-json/types';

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
   * 如果数据已存在则更新时间戳并移到最前面，否则创建新记录
   *
   * 性能特征：
   * - 时间复杂度 O(n)，n 为历史记录数量（最多30条）
   * - 使用 normalizeJson 后字符串比较进行去重，效率高
   * - 数据量超过 MAX_DATA_SIZE (512KB) 时静默不记录（自动行为，不抛错）
   *
   * 异常数据处理：
   * - 空数据或只有空白字符 → 不记录
   * - 非标准 JSON → 仍然可以保存原始字符串
   * - 包含特殊字符 → 正常存储
   *
   * @param data - JSON数据字符串
   */
  const addHistoryRecord = (data: string): void => {
    if (!data || !data.trim()) {
      return;
    }

    if (new Blob([data]).size > HISTORY_CONFIG.MAX_DATA_SIZE) {
      return;
    }

    const normalizedData = normalizeJson(data);
    const existingIndex = historyRecords.value.findIndex(
      (record) => normalizeJson(record.data) === normalizedData
    );

    if (existingIndex !== -1) {
      const [existingRecord] = historyRecords.value.splice(existingIndex, 1);
      existingRecord.timestamp = Date.now();
      historyRecords.value.unshift(existingRecord);
    } else {
      const newRecord: HistoryRecord = {
        id: generateRecordId(),
        data,
        preview: generatePreview(data),
        timestamp: Date.now(),
        dataSize: new Blob([data]).size,
      };
      historyRecords.value.unshift(newRecord);

      if (historyRecords.value.length > HISTORY_CONFIG.MAX_HISTORY_RECORDS) {
        historyRecords.value.pop();
      }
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
   * 重命名历史记录
   * @param id - 要重命名的记录ID
   * @param newName - 新的名称
   */
  const renameHistoryRecord = (id: string, newName: string): void => {
    const index = historyRecords.value.findIndex((record) => record.id === id);
    if (index !== -1) {
      historyRecords.value[index].name = newName;
      historyRecords.value[index].timestamp = Date.now();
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

    const normalizedData = normalizeJson(data);
    
    const existingIndex = favoriteRecords.value.findIndex(
      (record) => normalizeJson(record.data) === normalizedData
    );

    if (existingIndex !== -1) {
      return { 
        success: true, 
        isDuplicate: true, 
        duplicateName: favoriteRecords.value[existingIndex].name 
      };
    }

    const newRecord: FavoriteRecord = {
      id: generateRecordId(),
      name,
      data,
      preview: generatePreview(data),
      timestamp: Date.now(),
      dataSize: new Blob([data]).size,
    };
    favoriteRecords.value.unshift(newRecord);
    return { success: true, isDuplicate: false };
  };

  /**
   * 更新已存在的收藏记录（用于覆盖重复收藏）
   * @param name - 新的名称
   * @param data - JSON数据字符串
   */
  const updateExistingFavorite = (name: string, data: string): void => {
    const normalizedData = normalizeJson(data);
    
    const existingIndex = favoriteRecords.value.findIndex(
      (record) => normalizeJson(record.data) === normalizedData
    );

    if (existingIndex !== -1) {
      favoriteRecords.value[existingIndex].name = name;
      favoriteRecords.value[existingIndex].timestamp = Date.now();
      const record = favoriteRecords.value.splice(existingIndex, 1)[0];
      favoriteRecords.value.unshift(record);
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
   * @param id - 要重命名的记录ID
   * @param newName - 新名称
   */
  const renameFavorite = (id: string, newName: string): void => {
    const record = favoriteRecords.value.find((record) => record.id === id);
    if (record) {
      record.name = newName;
    }
  };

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
    renameHistoryRecord,
    clearHistory,
    addFavorite,
    updateExistingFavorite,
    removeFavorite,
    renameFavorite,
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
     */
    afterHydrate: (ctx: PiniaPluginContext) => {
      console.log('[jsonStore] afterHydrate: state loaded from storage:', ctx.store?.settings);
    },
  },
});
