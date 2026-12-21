// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 监测客户端（侧边栏侧）
 *
 * 与 service worker 建立长连接：连接存在 = 监测会话存在。
 * service worker 被回收时端口会断开，这里自动重连（缓冲数据会重置，属预期）。
 *
 * @module tools/mbox-header/core/monitorClient
 */

import { MONITOR_PORT_NAME } from '../constants';
import type { MonitorEntry } from '../types';

/** service worker 推来的快照 */
export interface MonitorSnapshot {
  tabId: number | null;
  /** 是否暂停记录（切到规则编辑页时暂停，数据保留） */
  paused?: boolean;
  entries: MonitorEntry[];
}

/** 监测客户端 */
export interface MonitorClient {
  /** 开始监测指定 tab */
  start: (tabId: number | null) => void;
  /** 切换统计的 tab */
  setTab: (tabId: number | null) => void;
  /** 暂停记录（保留已有数据，切到规则编辑页时用） */
  pause: () => void;
  /** 清空当前 tab 的记录 */
  clear: () => void;
  /** 停止监测并断开连接 */
  stop: () => void;
  /** 注册快照回调 */
  onSnapshot: (handler: (snapshot: MonitorSnapshot) => void) => void;
  /** 注册「监测不可用」回调（打包后的扩展没有 onRuleMatchedDebug） */
  onUnavailable: (handler: () => void) => void;
}

/** 重连延迟：service worker 被回收后重新拉起需要一点时间 */
const RECONNECT_DELAY_MS = 300;

/**
 * 创建监测客户端
 * @returns {MonitorClient} 客户端实例
 */
export const createMonitorClient = (): MonitorClient => {
  let port: chrome.runtime.Port | null = null;
  let handler: ((snapshot: MonitorSnapshot) => void) | null = null;
  let unavailableHandler: (() => void) | null = null;
  let tabId: number | null = null;
  let stopped = true;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  /**
   * 发送指令（端口断开时静默失败，等重连）
   * @param {unknown} message - 指令体
   */
  const post = (message: unknown): void => {
    try {
      port?.postMessage(message);
    } catch {
      // 端口已断开，等待 onDisconnect 重连
    }
  };

  /** 建立连接（幂等） */
  const connect = (): void => {
    if (port) {
      return;
    }
    port = chrome.runtime.connect({ name: MONITOR_PORT_NAME });
    port.onMessage.addListener((message: { type: string } & Partial<MonitorSnapshot>) => {
      if (message.type === 'snapshot') {
        handler?.({
          tabId: message.tabId ?? null,
          paused: message.paused === true,
          entries: message.entries ?? []
        });
        return;
      }
      // 握手：SW 侧监听已就绪，此时补发一次 start 保证会话参数一定送达
      if (message.type === 'hello') {
        post({ type: 'start', tabId });
        return;
      }
      if (message.type === 'unavailable') {
        unavailableHandler?.();
      }
    });
    port.onDisconnect.addListener(() => {
      port = null;
      if (stopped || reconnectTimer) {
        return;
      }
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        if (stopped) {
          return;
        }
        connect();
        post({ type: 'start', tabId });
      }, RECONNECT_DELAY_MS);
    });
  };

  return {
    start(nextTabId: number | null): void {
      stopped = false;
      tabId = nextTabId;
      connect();
      post({ type: 'start', tabId });
    },
    setTab(nextTabId: number | null): void {
      tabId = nextTabId;
      if (!stopped) {
        post({ type: 'tab', tabId });
      }
    },
    pause(): void {
      if (!stopped) {
        post({ type: 'pause' });
      }
    },
    clear(): void {
      if (!stopped) {
        post({ type: 'clear' });
      }
    },
    stop(): void {
      stopped = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      port?.disconnect();
      port = null;
    },
    onSnapshot(next: (snapshot: MonitorSnapshot) => void): void {
      handler = next;
    },
    onUnavailable(next: () => void): void {
      unavailableHandler = next;
    }
  };
};

