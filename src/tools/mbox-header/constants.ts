// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具常量
 *
 * @module tools/mbox-header/constants
 */

/** Pinia 持久化键，service worker 直接读取该键同步 DNR */
export const HEADER_STORE_KEY = 'mbox-header';

/** DNR 动态规则 ID 区间起点（专属区间 [10000, 20000)，便于识别与清理） */
export const RULE_ID_BASE = 10000;

/** header 历史上限 */
export const HISTORY_LIMIT = 50;

/** 侧边栏 ↔ service worker 的监测长连接名 */
export const MONITOR_PORT_NAME = 'mbox-header-monitor';

/** 新建条件的默认资源类型：接口请求 */
export const DEFAULT_RESOURCE_TYPES = ['xmlhttprequest'];

/** 资源类型可选项（UI 展示用） */
export const RESOURCE_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'main_frame', label: '主文档' },
  { value: 'xmlhttprequest', label: '接口请求' },
  { value: 'script', label: '脚本' },
  { value: 'stylesheet', label: '样式' },
  { value: 'image', label: '图片' },
  { value: 'font', label: '字体' },
  { value: 'websocket', label: 'WebSocket' },
  { value: 'other', label: '其他' }
];

/**
 * 全量资源类型
 * DNR 省略 resourceTypes 时默认匹配除 main_frame 外的所有类型，
 * 与本工具「空 = 全部」语义不符，因此为空时显式传全量
 */
export const ALL_RESOURCE_TYPES = [
  'main_frame',
  'sub_frame',
  'stylesheet',
  'script',
  'image',
  'font',
  'object',
  'xmlhttprequest',
  'ping',
  'csp_report',
  'media',
  'websocket',
  'webtransport',
  'webbundle',
  'other'
];

/** 浏览器管控/敏感 header（小写比较），修改可能被浏览器忽略 */
export const RESTRICTED_HEADERS = [
  'cookie',
  'authorization',
  'origin',
  'referer',
  'host',
  'connection',
  'content-length',
  'accept-encoding',
  'user-agent'
];
