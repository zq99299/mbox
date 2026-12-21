// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 工具版本状态管理 Store
 *
 * 管理各工具的版本号，用于检测版本更新
 * 使用 chrome.storage.local 持久化版本信息
 *
 * @module stores/versionStore
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { createChromeStorageAdapter } from './adapters/chromeStorageAdapter';

/**
 * 工具版本记录
 * 记录每个工具上次访问时的版本号
 */
interface VersionRecord {
  [toolId: string]: string;
}

/**
 * 版本 Store
 *
 * 管理各工具的版本号，用于检测版本更新
 * 数据持久化到 chrome.storage.local
 *
 * @example
 * ```typescript
 * import { useVersionStore } from '@/stores/versionStore';
 *
 * const versionStore = useVersionStore();
 *
 * // 获取工具版本
 * const version = versionStore.getVersion('mbox-json');
 *
 * // 设置工具版本
 * versionStore.setVersion('mbox-json', '1.0.1');
 *
 * // 检查是否为新版本
 * if (versionStore.isNewVersion('mbox-json', '1.0.2')) {
 *   // 显示更新日志
 * }
 * ```
 */
export const useVersionStore = defineStore('version', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * 各工具的版本记录
   * key: 工具 ID
   * value: 版本号
   */
  const versions = ref<VersionRecord>({});

  // ====================================
  // 操作方法
  // ====================================

  /**
   * 获取工具版本号
   *
   * @param toolId - 工具唯一标识
   * @returns 版本号，如果不存在则返回 null
   */
  const getVersion = (toolId: string): string | null => {
    return versions.value[toolId] || null;
  };

  /**
   * 设置工具版本号
   *
   * @param toolId - 工具唯一标识
   * @param version - 版本号
   */
  const setVersion = (toolId: string, version: string): void => {
    versions.value[toolId] = version;
  };

  /**
   * 检查是否为新版本
   *
   * 对比当前版本与存储的版本，判断是否为新版本
   *
   * @param toolId - 工具唯一标识
   * @param currentVersion - 当前版本号
   * @returns 如果是新版本返回 true，否则返回 false
   */
  const isNewVersion = (toolId: string, currentVersion: string): boolean => {
    const storedVersion = getVersion(toolId);
    return storedVersion !== null && storedVersion !== currentVersion;
  };

  /**
   * 检查是否为首次使用
   *
   * 判断该工具是否首次被使用（没有版本记录）
   *
   * @param toolId - 工具唯一标识
   * @returns 如果是首次使用返回 true，否则返回 false
   */
  const isFirstUse = (toolId: string): boolean => {
    return getVersion(toolId) === null;
  };

  return {
    versions,
    getVersion,
    setVersion,
    isNewVersion,
    isFirstUse
  };
}, {
  persist: {
    key: 'tool-versions',
    storage: createChromeStorageAdapter('local')
  }
});
