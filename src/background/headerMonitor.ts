// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具 · 命中监测（service worker 侧）
 *
 * 数据源：chrome.declarativeNetRequest.onRuleMatchedDebug —— 浏览器主动回执
 * 「哪条规则命中了哪个请求」，需要 declarativeNetRequestFeedback 权限 + 开发者模式安装
 * （本项目通过 Releases 的 crx 手动安装，实测可用）。
 *
 * 生命周期：侧边栏建立 port 连接 = 监测会话开始；port 全部断开 = 会话结束（清数据）。
 * 保活：会话期间每 20s 调一次扩展 API，避免 service worker 空闲 30s 被回收后事件断流。
 *
 * @module background/headerMonitor
 */

import { HEADER_STORE_KEY, MONITOR_PORT_NAME, RULE_ID_BASE } from '../tools/mbox-header/constants';
import { ruleIdOf } from '../tools/mbox-header/core/compile';
import type { MonitorEntry, Profile } from '../tools/mbox-header/types';

/** 每个 tab 保留的命中条数 */
const MAX_ENTRIES = 300;
/** 保活间隔（必须小于 service worker 的 30s 空闲回收阈值） */
const KEEPALIVE_MS = 20000;
/** 推送节流间隔，避免高频命中把 port 打爆 */
const PUSH_THROTTLE_MS = 150;

/** 侧边栏 → service worker 的指令 */
interface MonitorCommand {
  type: 'start' | 'tab' | 'clear' | 'pause';
  tabId?: number | null;
}

const ports = new Set<chrome.runtime.Port>();
/** tabId → 命中记录（时间正序，超出上限丢最旧的） */
const buffers = new Map<number, MonitorEntry[]>();
/** ruleId → 规则组名 */
let groupNames = new Map<number, string>();
/** 当前统计的 tabId，null = 未指定（不记录） */
let currentTabId: number | null = null;
/** 是否暂停记录（切到规则编辑页时暂停，保留已有数据） */
let paused = false;
/** 命中记录自增序号（列表 key 用，避免 index 变化导致整表重建） */
let entrySeq = 0;
let keepaliveTimer: ReturnType<typeof setInterval> | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

/** 读取生效 Profile，建立 ruleId → 规则组名 映射 */
const refreshGroupNames = async (): Promise<void> => {
  try {
    const result = await chrome.storage.local.get(HEADER_STORE_KEY);
    const state = (result[HEADER_STORE_KEY] ?? {}) as {
      profiles?: Profile[];
      activeProfileId?: string | null;
    };
    const profile = state.profiles?.find((item) => item.id === state.activeProfileId);
    groupNames = new Map(
      (profile?.ruleGroups ?? []).map((group) => [ruleIdOf(group.id), group.name])
    );
  } catch (error) {
    console.error('[mbox-header] 监测读取 Profile 失败', error);
  }
};

/** 把当前 tab 的快照推给所有侧边栏 */
const pushSnapshot = (): void => {
  pushTimer = null;
  const entries = currentTabId === null ? [] : buffers.get(currentTabId) ?? [];
  const message = { type: 'snapshot', tabId: currentTabId, paused, entries };
  ports.forEach((port) => {
    try {
      port.postMessage(message);
    } catch {
      // 端口已断开，交给 onDisconnect 清理
    }
  });
};

/** 节流推送 */
const schedulePush = (): void => {
  if (pushTimer) {
    return;
  }
  pushTimer = setTimeout(pushSnapshot, PUSH_THROTTLE_MS);
};

/**
 * 命中回调：只记录「当前统计 tab」且属于本工具的规则
 * @param {chrome.declarativeNetRequest.MatchedRuleInfoDebug} info - 命中详情
 */
const handleRuleMatched = (info: chrome.declarativeNetRequest.MatchedRuleInfoDebug): void => {
  const { request, rule } = info;
  // 暂停期间（切到规则编辑页）不记录，但已有数据保留
  if (paused || currentTabId === null || request.tabId !== currentTabId) {
    return;
  }
  // 只认本工具的规则 ID 区间，避免误记其他来源
  if (rule.ruleId < RULE_ID_BASE || rule.ruleId >= RULE_ID_BASE + 10000) {
    return;
  }
  const list = buffers.get(request.tabId) ?? [];
  list.push({
    id: ++entrySeq,
    requestId: request.requestId,
    ts: Date.now(),
    ruleId: rule.ruleId,
    groupName: groupNames.get(rule.ruleId) ?? `规则组 #${rule.ruleId}`,
    method: request.method,
    url: request.url,
    type: request.type,
    initiator: request.initiator
  });
  if (list.length > MAX_ENTRIES) {
    list.splice(0, list.length - MAX_ENTRIES);
  }
  buffers.set(request.tabId, list);
  schedulePush();
};

/** 开始监听 + 保活 */
const startSession = (): void => {
  if (!listening) {
    chrome.declarativeNetRequest.onRuleMatchedDebug.addListener(handleRuleMatched);
    listening = true;
  }
  if (!keepaliveTimer) {
    keepaliveTimer = setInterval(() => {
      void chrome.runtime.getPlatformInfo().catch(() => undefined);
    }, KEEPALIVE_MS);
  }
  void refreshGroupNames();
};

/** 结束监听 + 停保活 + 清数据 */
const endSession = (): void => {
  if (listening) {
    chrome.declarativeNetRequest.onRuleMatchedDebug.removeListener(handleRuleMatched);
    listening = false;
  }
  if (keepaliveTimer) {
    clearInterval(keepaliveTimer);
    keepaliveTimer = null;
  }
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
  buffers.clear();
  currentTabId = null;
  paused = false;
};

/**
 * 处理侧边栏指令
 * @param {MonitorCommand} command - 指令
 */
const handleCommand = (command: MonitorCommand): void => {
  if (command.type === 'start' || command.type === 'tab') {
    currentTabId = typeof command.tabId === 'number' ? command.tabId : null;
    paused = false;
    void refreshGroupNames();
    schedulePush();
    return;
  }
  if (command.type === 'pause') {
    // 保留 currentTabId 与 buffer：暂停只是不再接收新命中，面板继续展示已有数据
    paused = true;
    schedulePush();
    return;
  }
  if (command.type === 'clear') {
    if (currentTabId !== null) {
      buffers.delete(currentTabId);
    }
    schedulePush();
  }
};

/** 初始化监测（service worker 每次启动调用一次） */
export const initHeaderMonitor = (): void => {
  const available = Boolean(chrome.declarativeNetRequest.onRuleMatchedDebug);
  if (!available) {
    console.warn(
      '[mbox-header] onRuleMatchedDebug 不可用：需要 declarativeNetRequestFeedback 权限 + 开发者模式安装，' +
        '改过权限后请重新加载扩展'
    );
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[HEADER_STORE_KEY] && listening) {
      void refreshGroupNames();
    }
  });

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== MONITOR_PORT_NAME) {
      return;
    }
    // 不可用时也要应答，让侧边栏能显示「监测不可用」而不是一直等命中
    if (!available) {
      try {
        port.postMessage({ type: 'unavailable' });
      } catch {
        // 端口瞬间断开，忽略
      }
      return;
    }
    ports.add(port);
    startSession();
    // 握手：SW 侧监听就绪后主动要一次 start，避免侧边栏首条指令早于监听注册而丢失
    try {
      port.postMessage({ type: 'hello' });
    } catch {
      // 端口瞬间断开，交给 onDisconnect 清理
    }
    port.onMessage.addListener((command: MonitorCommand) => handleCommand(command));
    port.onDisconnect.addListener(() => {
      ports.delete(port);
      if (ports.size === 0) {
        endSession();
      }
    });
  });
};
