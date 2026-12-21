// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具 Store
 *
 * 管理 Profile / 总开关 / header 历史，持久化到 chrome.storage.local，
 * 通过 createStorageSync 实现跨页面（工具页 / 侧边栏）同步
 *
 * @module tools/mbox-header/stores/headerToolStore
 */

import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import {
  createChromeStorageAdapter,
  createStorageSync
} from '../../../stores/adapters/chromeStorageAdapter';
import { DEFAULT_RESOURCE_TYPES, HEADER_STORE_KEY, HISTORY_LIMIT } from '../constants';
import { isGroupEnabled } from '../core/compile';
import { trackAction } from '../../../utils/analytics';
import { backfillLabels } from '../core/history';
import type { HeaderHistoryItem, Profile, RuleGroup } from '../types';

/**
 * 创建默认规则组
 * @param {number} index - 规则组序号（用于默认命名）
 * @returns {RuleGroup} 默认规则组
 */
const createRuleGroup = (index: number): RuleGroup => ({
  id: crypto.randomUUID(),
  name: `规则组 ${index}`,
  enabled: true,
  mode: 'inherit',
  condition: {
    domains: [],
    excludedDomains: [],
    originDomains: [],
    excludedOriginDomains: [],
    resourceTypes: [...DEFAULT_RESOURCE_TYPES],
    urlPattern: { type: 'wildcard', value: '' }
  },
  headers: []
});

/**
 * 创建默认 Profile
 * @param {string} name - Profile 名称
 * @returns {Profile} 默认 Profile
 */
const createDefaultProfile = (name: string): Profile => ({
  id: crypto.randomUUID(),
  name,
  enabled: true,
  scope: 'global',
  baseCondition: {
    domains: [],
    excludedDomains: [],
    originDomains: [],
    excludedOriginDomains: [],
    resourceTypes: [...DEFAULT_RESOURCE_TYPES],
    urlPattern: { type: 'wildcard', value: '' }
  },
  ruleGroups: [createRuleGroup(1)]
});

/** storage 同步回放的原始状态形状 */
interface PersistedState {
  profiles?: Profile[];
  activeProfileId?: string | null;
  enabled?: boolean;
  autoStartMonitor?: boolean;
  aggregateMonitor?: boolean;
  headerHistory?: HeaderHistoryItem[];
}

export const useHeaderToolStore = defineStore('headerTool', () => {
  /** Profile 列表 */
  const profiles = ref<Profile[]>([]);
  /** 当前激活的 Profile ID，null = 未激活 */
  const activeProfileId = ref<string | null>(null);
  /** 总开关，false = 一键暂停（service worker 会清空 DNR 规则） */
  const enabled = ref(true);
  /** 打开侧边栏时是否自动开始命中监测（纯 UI 偏好，不影响 DNR） */
  const autoStartMonitor = ref(true);
  /** 监测列表是否按请求聚合展示（同一请求命中多个规则组合并为一行） */
  const aggregateMonitor = ref(true);
  /** header 历史（最新在前） */
  const headerHistory = ref<HeaderHistoryItem[]>([]);

  let isListenerInitialized = false;

  /** 当前激活的 Profile */
  const activeProfile = computed(
    () => profiles.value.find((profile) => profile.id === activeProfileId.value) ?? null
  );

  /** 实际生效的规则组数（含 header 的组才算） */
  const effectiveRuleCount = computed(
    () =>
      activeProfile.value?.ruleGroups.filter((group) =>
        isGroupEnabled(group) &&
        group.headers.some((header) => header.enabled !== false && header.name.trim())
      ).length ?? 0
  );

  /**
   * 切换激活 Profile
   * @param {string} id - Profile ID，null 表示不激活
   */
  const setActiveProfile = (id: string | null): void => {
    activeProfileId.value = id;
    trackAction('mbox-header/profile-switch', id ? 'select' : 'clear');
  };

  /**
   * 设置总开关
   * @param {boolean} value - 是否开启
   */
  const setEnabled = (value: boolean): void => {
    enabled.value = value;
    trackAction('mbox-header/toggle-enabled', value ? 'on' : 'off');
  };

  /**
   * 设置「打开侧边栏时自动开始监测」
   * @param {boolean} value - 是否自动开始
   */
  const setAutoStartMonitor = (value: boolean): void => {
    autoStartMonitor.value = value;
  };

  /**
   * 设置「监测列表按请求聚合展示」
   * @param {boolean} value - 是否聚合
   */
  const setAggregateMonitor = (value: boolean): void => {
    aggregateMonitor.value = value;
  };

  /**
   * 新建 Profile（不自动生效，由调用方决定是否启用）
   * @returns {Profile} 新建的 Profile
   */
  const createProfile = (): Profile => {
    trackAction('mbox-header/profile-create');
    const profile = createDefaultProfile(`方案 ${profiles.value.length + 1}`);
    profiles.value.push(profile);
    return profile;
  };

  /**
   * 删除 Profile（若为当前激活则清空激活）
   * @param {string} id - Profile ID
   */
  const deleteProfile = (id: string): void => {
    profiles.value = profiles.value.filter((profile) => profile.id !== id);
    if (activeProfileId.value === id) {
      activeProfileId.value = null;
    }
  };

  /**
   * 写入 header 历史
   *
   * 按 header 名（不区分大小写）去重、最新置顶、上限 HISTORY_LIMIT
   * @param {string} name - header 名
   * @param {string} value - header 值
   * @param {string} [label] - 中文备注（可选）
   */
  const addHistory = (name: string, value: string, label?: string): void => {
    const key = name.trim().toLowerCase();
    if (!key) {
      return;
    }
    headerHistory.value = [
      { name: name.trim(), value, label: label?.trim() || undefined, updatedAt: Date.now() },
      ...headerHistory.value.filter((item) => item.name.toLowerCase() !== key)
    ].slice(0, HISTORY_LIMIT);
  };

  /**
   * 补齐历史条目缺失的备注（只补空值，不覆盖、不改变顺序）
   *
   * 早期版本只在编辑 header 名/值时写历史，备注没被记录；这里用当前
   * Profile 里同名 header 的备注做一次性自愈
   * @param {Map<string, string>} labels - 小写 header 名 → 备注
   */
  const backfillHistoryLabels = (labels: Map<string, string>): void => {
    headerHistory.value = backfillLabels(headerHistory.value, labels);
  };

  /**
   * 跨页面同步回放：以 storage 为准整体覆盖本地状态
   * @param {unknown} newValue - storage 中的新状态
   */
  const applySync = (newValue: unknown): void => {
    const state = (newValue ?? {}) as PersistedState;
    if (Array.isArray(state.profiles)) {
      profiles.value = state.profiles;
    }
    activeProfileId.value = state.activeProfileId ?? null;
    enabled.value = state.enabled !== false;
    autoStartMonitor.value = state.autoStartMonitor !== false;
    aggregateMonitor.value = state.aggregateMonitor !== false;
    if (Array.isArray(state.headerHistory)) {
      headerHistory.value = state.headerHistory;
    }
  };

  /** 初始化跨页面同步监听（幂等） */
  const initializeListeners = (): void => {
    if (isListenerInitialized) {
      return;
    }
    createStorageSync({
      key: HEADER_STORE_KEY,
      area: 'local',
      onSync: applySync
    });
    isListenerInitialized = true;
  };

  initializeListeners();

  return {
    profiles,
    activeProfileId,
    enabled,
    autoStartMonitor,
    aggregateMonitor,
    headerHistory,
    activeProfile,
    effectiveRuleCount,
    setActiveProfile,
    setEnabled,
    setAutoStartMonitor,
    setAggregateMonitor,
    createProfile,
    deleteProfile,
    addHistory,
    backfillHistoryLabels
  };
}, {
  persist: {
    key: HEADER_STORE_KEY,
    storage: createChromeStorageAdapter('local'),
    pick: ['profiles', 'activeProfileId', 'enabled', 'autoStartMonitor', 'aggregateMonitor', 'headerHistory']
  }
});
