/**
 * 请求头工具后台同步模块
 *
 * service worker 常驻：storage 变化 → 防抖重编译 DNR 动态规则；
 * 标签页切换/URL 变化 → 维护按标签页 badge。
 * 单一写入者原则：DNR 规则只由 service worker 修改
 *
 * @module background/headerSync
 */

import { compileProfile } from '../tools/mbox-header/core/compile';
import { computePageStatus } from '../tools/mbox-header/core/match';
import { BADGE_COLOR, HEADER_STORE_KEY, RULE_ID_BASE } from '../tools/mbox-header/constants';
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
 * 设置指定标签页的 badge 文案与颜色
 * @param {number} tabId - 标签页 ID
 * @param {string} text - badge 文案（空串表示清除）
 */
const setBadge = (tabId: number, text: string): void => {
  chrome.action.setBadgeText({ tabId, text });
  if (text) {
    chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLOR });
  }
};

/**
 * 更新单个标签页的 badge（按页面域名命中数展示）
 * @param {number} tabId - 标签页 ID
 */
const updateBadgeForTab = async (tabId: number): Promise<void> => {
  const profile = await getActiveProfile();
  if (!profile) {
    setBadge(tabId, '');
    return;
  }
  let matchedCount = 0;
  try {
    const tab = await chrome.tabs.get(tabId);
    if (tab.url) {
      matchedCount = computePageStatus(new URL(tab.url), profile).matchedCount;
    }
  } catch {
    // 标签页已关闭或 URL 无法解析时清空 badge
  }
  setBadge(tabId, matchedCount > 0 ? String(matchedCount) : '');
};

/** 刷新所有标签页的 badge */
const refreshAllBadges = async (): Promise<void> => {
  const tabs = await chrome.tabs.query({});
  await Promise.all(
    tabs
      .filter((tab) => tab.id !== undefined)
      .map((tab) => updateBadgeForTab(tab.id as number))
  );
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
  await refreshAllBadges();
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
  chrome.tabs.onActivated.addListener(({ tabId }) => {
    updateBadgeForTab(tabId).catch(console.error);
  });
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.url || changeInfo.status === 'complete') {
      updateBadgeForTab(tabId).catch(console.error);
    }
  });
  syncHeaderRules().catch(console.error);
};
