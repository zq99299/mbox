// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 请求头工具数据模型
 *
 * 定义 Profile / 规则组 / 条件 / header 等核心类型
 *
 * @module tools/mbox-header/types
 */

/** header 操作类型：set = 设置/覆盖，remove = 删除 */
export type HeaderOp = 'set' | 'remove';

/** URL 匹配模式：wildcard（* 任意串）或 regex（RE2 子集） */
export interface UrlPattern {
  type: 'wildcard' | 'regex';
  value: string;
}

/** 匹配条件（Profile 基础条件与规则组条件同构） */
export interface RuleCondition {
  /** 请求域名（含子域），`*.example.com` 存储时归一化为 `example.com`；空数组 = 全部域名 */
  domains: string[];
  /** 排除域名（含子域） */
  excludedDomains: string[];
  /**
   * origin 域名（请求发起方 origin 的 host 部分，含子域）；空/缺省 = 不限发起方
   *
   * 编译为 DNR `initiatorDomains`：只取 host，不含协议与端口；
   * 没有发起方的请求（如地址栏直接打开的导航）不会命中
   */
  originDomains?: string[];
  /** 排除 origin 域名（含子域） */
  excludedOriginDomains?: string[];
  /** 资源类型，空数组视为全部 */
  resourceTypes: string[];
  /** URL 匹配，value 为空表示不启用（基础条件不设路径） */
  urlPattern: UrlPattern;
}

/** 单个 header 配置 */
export interface HeaderEntry {
  name: string;
  value: string;
  op: HeaderOp;
  /** 中文备注，仅 UI 展示，不参与发送 */
  label?: string;
  /** 是否启用，缺省视为启用（兼容旧数据）；停用的 header 不编译进 DNR 规则 */
  enabled?: boolean;
}

/** 规则组 = 一批 header + 自身条件 */
export interface RuleGroup {
  id: string;
  name: string;
  /** 是否启用，缺省视为启用（兼容旧数据）；停用的组不编译成 DNR 规则 */
  enabled?: boolean;
  /** inherit: 与基础条件叠加（AND）；standalone: 仅用自身条件 */
  mode: 'inherit' | 'standalone';
  condition: RuleCondition;
  headers: HeaderEntry[];
}

/** Profile = 基础条件 + 规则组集合 */
export interface Profile {
  id: string;
  name: string;
  enabled: boolean;
  /** v1 恒为 'global'，为 T2「仅当前标签页生效」预留（届时走会话规则 + tabIds） */
  scope: 'global' | 'tab';
  baseCondition: RuleCondition;
  ruleGroups: RuleGroup[];
}

/** header 历史条目 */
export interface HeaderHistoryItem {
  name: string;
  value: string;
  label?: string;
  updatedAt: number;
}

/** 编译诊断（用于 UI 提示死规则、header 覆盖等） */
export interface CompileDiagnostic {
  level: 'warning' | 'error';
  message: string;
  /** 关联的规则组 ID（Profile 级诊断无此字段） */
  groupId?: string;
}

/**
 * 监测到的一条命中记录
 *
 * 来源：chrome.declarativeNetRequest.onRuleMatchedDebug（需开发者模式安装），
 * 是浏览器主动回执，不是客户端复算
 */
export interface MonitorEntry {
  /** 会话内自增序号，仅用于列表 key（避免用 index 导致整表重建） */
  id: number;
  /** 浏览器分配的请求 ID：同一请求命中多个规则组时回执多次、requestId 相同 */
  requestId: string;
  /** 命中时间戳（ms） */
  ts: number;
  /** 命中的 DNR 规则 ID */
  ruleId: number;
  /** 命中的规则组名（service worker 按 ruleId 反查） */
  groupName: string;
  /** 请求方法 */
  method: string;
  /** 完整请求 URL */
  url: string;
  /** 资源类型（xmlhttprequest / image / ...） */
  type: string;
  /** 请求发起方 origin */
  initiator?: string;
}
