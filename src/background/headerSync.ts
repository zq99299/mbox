// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具后台同步模块
 *
 * service worker 常驻：storage 变化 → 防抖重编译 DNR 动态规则。
 * 单一写入者原则：DNR 规则只由 service worker 修改
 *
 * @module background/headerSync
 */

import { compileProfile } from '../tools/mbox-header/core/compile';
import { HEADER_STORE_KEY, RULE_ID_BASE } from '../tools/mbox-header/constants';
import type { Profile } from '../tools/mbox-header/types';

/** storage 变化后的同步防抖间隔，避免连续输入触发频繁重建 */
const SYNC_DEBOUNCE_MS = 300;

/** storage 中的持久化状态形状 */
interface PersistedState {
  profiles?: Profile[];
  activeProfileId?: string | null;
  enabled?: boolean;
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 读取工具持久化状态
 * @returns {Promise<PersistedState>} 持久化状态
 */
const readState = async (): Promise<PersistedState> => {
  const result = await chrome.storage.local.get(HEADER_STORE_KEY);
  return (result[HEADER_STORE_KEY] ?? {}) as PersistedState;
};

/**
 * 取当前属于本工具的全部 DNR 动态规则 ID（专属区间）
 * @returns {Promise<number[]>} 规则 ID 列表
 */
const ownRuleIds = async (): Promise<number[]> => {
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  return rules
    .map((rule) => rule.id)
    .filter((id) => id >= RULE_ID_BASE && id < RULE_ID_BASE + 10000);
};

/**
 * 当前应生效的 Profile（总开关关闭时为 null）
 * @returns {Promise<Profile | null>} 应生效的 Profile
 */
const getActiveProfile = async (): Promise<Profile | null> => {
  const state = await readState();
  if (!state.enabled) {
    return null;
  }
  return state.profiles?.find((profile) => profile.id === state.activeProfileId) ?? null;
};

/**
 * 全量重建 DNR 动态规则
 *
 * 先移除本工具全部旧规则再添加新规则：幂等、简单可靠；
 * updateDynamicRules resolve 后的下一个请求即走新规则（免刷新语义）
 */
export const syncHeaderRules = async (): Promise<void> => {
  const removeRuleIds = await ownRuleIds();
  const profile = await getActiveProfile();
  const addRules = profile ? compileProfile(profile).rules : [];
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules: addRules as unknown as chrome.declarativeNetRequest.Rule[]
  });
};

/** 防抖触发同步 */
const scheduleSync = (): void => {
  if (syncTimer) {
    clearTimeout(syncTimer);
  }
  syncTimer = setTimeout(() => {
    syncTimer = null;
    syncHeaderRules().catch(console.error);
  }, SYNC_DEBOUNCE_MS);
};

/**
 * 初始化后台同步
 *
 * service worker 每次唤醒都会执行；启动即同步一次用于自愈（规则与 storage 保持一致）
 */
export const initHeaderSync = (): void => {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[HEADER_STORE_KEY]) {
      scheduleSync();
    }
  });
  syncHeaderRules().catch(console.error);
};
