// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 监测数据展示用的纯函数
 *
 * 与 chrome API 解耦，便于单测
 *
 * @module tools/mbox-header/core/monitor
 */

import type { MonitorEntry } from '../types';

/** 监测统计结果 */
export interface MonitorSummary {
  /** 命中次数（规则 × 请求，一个请求命中两条规则算 2 次） */
  hits: number;
  /** 涉及的不同规则组数 */
  groupCount: number;
  /** 涉及的不同请求数（同 URL 同方法算一个） */
  requestCount: number;
}

/** 聚合后的监测行：一行 = 一个请求（可能命中多个规则组） */
export interface AggregatedMonitorRow {
  /** 首条命中记录的 id（作列表 key） */
  id: number;
  requestId: string;
  /** 首次命中时间戳（ms） */
  ts: number;
  method: string;
  url: string;
  type: string;
  /** 命中的规则组名（按回执顺序，已去重） */
  groupNames: string[];
}

/**
 * 取 URL 的路径部分（含 query），解析失败时原样返回
 * @param {string} url - 完整 URL
 * @returns {string} 路径 + query
 */
export const pathOf = (url: string): string => {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
};

/**
 * 取 URL 的 host（含端口）作为标签页显示名
 *
 * 只认 http(s)：编辑页、chrome:// 等内部页面返回空串，由调用方兜底文案
 * @param {string | undefined} url - 完整 URL
 * @returns {string} host，如 qa-hibo.example.com；解析失败或非 http(s) 返回空串
 */
export const hostOf = (url: string | undefined): string => {
  if (!url) {
    return '';
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.host;
  } catch {
    return '';
  }
};

/**
 * 时间戳格式化为 HH:MM:SS
 * @param {number} ts - 毫秒时间戳
 * @returns {string} 形如 09:01:05
 */
export const formatTime = (ts: number): string => {
  const date = new Date(ts);
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

/**
 * 汇总监测记录
 * @param {MonitorEntry[]} entries - 命中记录
 * @returns {MonitorSummary} 统计结果
 */
export const summarize = (entries: MonitorEntry[]): MonitorSummary => ({
  hits: entries.length,
  groupCount: new Set(entries.map((entry) => entry.groupName)).size,
  // requestId 精确到「一次请求」；同 URL 重复调用不会被骗成一个
  requestCount: new Set(entries.map((entry) => entry.requestId || `${entry.method} ${entry.url}`)).size
});

/**
 * 按 requestId 聚合监测记录：同一请求命中多个规则组合并为一行
 *
 * requestId 缺失时按单条记录独立成行（防御旧数据 / 异常回执）。
 * @param {MonitorEntry[]} entries - 命中记录（时间正序）
 * @returns {AggregatedMonitorRow[]} 聚合行（保持首次命中的顺序）
 */
export const aggregateMonitorEntries = (entries: MonitorEntry[]): AggregatedMonitorRow[] => {
  const rows = new Map<string, AggregatedMonitorRow>();
  for (const entry of entries) {
    const key = entry.requestId || `__entry-${entry.id}`;
    const row = rows.get(key);
    if (row) {
      if (!row.groupNames.includes(entry.groupName)) {
        row.groupNames.push(entry.groupName);
      }
      continue;
    }
    rows.set(key, {
      id: entry.id,
      requestId: entry.requestId,
      ts: entry.ts,
      method: entry.method,
      url: entry.url,
      type: entry.type,
      groupNames: [entry.groupName]
    });
  }
  return [...rows.values()];
};
