// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Profile → DNR 规则编译器
 *
 * 纯函数模块：不依赖 chrome 命名空间，可独立自测。
 * 每个规则组编译为一条 DNR modifyHeaders 动态规则，并产出诊断信息
 *
 * @module tools/mbox-header/core/compile
 */

import type { CompileDiagnostic, Profile, RuleCondition, RuleGroup } from '../types';
import { ALL_RESOURCE_TYPES, RESTRICTED_HEADERS, RULE_ID_BASE } from '../constants';

/** DNR modifyHeaders 动作的最小类型（core 层不依赖 chrome 类型） */
export interface DnrModifyHeaderOp {
  header: string;
  operation: 'set' | 'remove';
  value?: string;
}

/** DNR 规则条件的最小类型 */
export interface DnrRuleCondition {
  requestDomains?: string[];
  excludedRequestDomains?: string[];
  initiatorDomains?: string[];
  excludedInitiatorDomains?: string[];
  urlFilter?: string;
  regexFilter?: string;
  resourceTypes?: string[];
}

/** DNR 规则的最小类型 */
export interface DnrRule {
  id: number;
  priority: number;
  condition: DnrRuleCondition;
  action: {
    type: 'modifyHeaders';
    requestHeaders: DnrModifyHeaderOp[];
  };
}

/**
 * 严格交集结果
 *
 * 空数组代表"全部"（ALL ∩ X = X）；
 * 双方都非空但无交集时 dead = true（规则永不命中）
 */
interface StrictIntersect {
  value: string[];
  dead: boolean;
}

const intersectStrict = (base: string[], group: string[]): StrictIntersect => {
  if (base.length === 0) return { value: group, dead: false };
  if (group.length === 0) return { value: base, dead: false };
  const value = base.filter((item) => group.includes(item));
  return { value, dead: value.length === 0 };
};

/** 条件合并结果 */
export interface MergedCondition {
  condition: RuleCondition;
  /** 永不命中（叠加模式下域名或资源类型无交集） */
  dead: boolean;
}

/**
 * 合并基础条件与规则组条件
 *
 * standalone 仅用规则组自身条件；inherit 按 AND 语义合并
 * @param {RuleCondition} base - Profile 基础条件
 * @param {RuleCondition} group - 规则组自身条件
 * @param {RuleGroup['mode']} mode - 条件模式
 * @returns {MergedCondition} 合并后的条件与死规则标记
 */
export const mergeConditions = (
  base: RuleCondition,
  group: RuleCondition,
  mode: RuleGroup['mode']
): MergedCondition => {
  if (mode === 'standalone') {
    return { condition: group, dead: false };
  }
  const domains = intersectStrict(base.domains, group.domains);
  const originDomains = intersectStrict(base.originDomains ?? [], group.originDomains ?? []);
  const resourceTypes = intersectStrict(base.resourceTypes, group.resourceTypes);
  return {
    condition: {
      domains: domains.value,
      excludedDomains: [...new Set([...base.excludedDomains, ...group.excludedDomains])],
      originDomains: originDomains.value,
      excludedOriginDomains: [
        ...new Set([...(base.excludedOriginDomains ?? []), ...(group.excludedOriginDomains ?? [])])
      ],
      resourceTypes: resourceTypes.value,
      urlPattern: group.urlPattern
    },
    dead: domains.dead || originDomains.dead || resourceTypes.dead
  };
};

/**
 * 规则组 ID → 稳定 DNR 规则 ID（专属区间 [RULE_ID_BASE, +10000)）
 * @param {string} groupId - 规则组 ID
 * @returns {number} DNR 规则 ID
 */
export const ruleIdOf = (groupId: string): number => {
  let hash = 0;
  for (let i = 0; i < groupId.length; i++) {
    hash = (hash * 31 + groupId.charCodeAt(i)) | 0;
  }
  return RULE_ID_BASE + (Math.abs(hash) % 10000);
};

/**
 * 规则组是否启用
 *
 * 缺省视为启用（兼容没有 enabled 字段的旧数据）
 * @param {RuleGroup} group - 规则组
 * @returns {boolean} true = 启用
 */
export const isGroupEnabled = (group: RuleGroup): boolean => group.enabled !== false;

/**
 * 校验正则是否为 RE2 可用子集（无 lookahead、无反向引用）且语法合法
 * @param {string} value - 正则表达式
 * @returns {boolean} 是否可用
 */
export const isSupportedRegex = (value: string): boolean => {
  if (/\(\?[<=!]|\\[1-9]/.test(value)) {
    return false;
  }
  try {
    new RegExp(value);
    return true;
  } catch {
    return false;
  }
};

/**
 * 编译 Profile
 *
 * @param {Profile} profile - 待编译的 Profile
 * @returns {{ rules: DnrRule[]; diagnostics: CompileDiagnostic[] }} DNR 规则与诊断信息
 */
export const compileProfile = (profile: Profile): { rules: DnrRule[]; diagnostics: CompileDiagnostic[] } => {
  const rules: DnrRule[] = [];
  const diagnostics: CompileDiagnostic[] = [];
  /** header 名（小写）→ 覆盖检测记录，name 保留原始大小写用于展示 */
  const headerOwners = new Map<string, { name: string; groups: string[] }>();

  for (const group of profile.ruleGroups) {
    // 停用的组不产出规则，也不参与 header 覆盖检测
    if (!isGroupEnabled(group)) {
      continue;
    }
    const ops: DnrModifyHeaderOp[] = group.headers
      // 停用的 header 不参与编译（缺省视为启用，兼容旧数据）
      .filter((header) => header.enabled !== false && header.name.trim())
      // remove 操作不能带 value（DNR 会判定规则非法），切换类型后残留的值必须丢掉
      .map((header) =>
        header.op === 'remove'
          ? { header: header.name.trim(), operation: 'remove' }
          : { header: header.name.trim(), operation: 'set', value: header.value }
      );
    if (ops.length === 0) {
      continue;
    }

    const { condition: merged, dead } = mergeConditions(profile.baseCondition, group.condition, group.mode);

    // 死规则：叠加模式下域名 / origin 域名 / 资源类型无交集，永不命中，直接跳过
    // 空交集绝不能当作「全部」编译，否则规则会污染所有网站
    if (dead) {
      diagnostics.push({
        level: 'warning',
        groupId: group.id,
        message: `规则组「${group.name}」与基础条件的域名 / origin 域名 / 资源类型无交集，永不命中（已跳过）`
      });
      continue;
    }

    const condition: DnrRuleCondition = {};
    if (merged.domains.length > 0) {
      condition.requestDomains = merged.domains;
    }
    if (merged.excludedDomains.length > 0) {
      condition.excludedRequestDomains = merged.excludedDomains;
    }
    if (merged.originDomains && merged.originDomains.length > 0) {
      condition.initiatorDomains = merged.originDomains;
    }
    if (merged.excludedOriginDomains && merged.excludedOriginDomains.length > 0) {
      condition.excludedInitiatorDomains = merged.excludedOriginDomains;
    }
    // DNR 省略 resourceTypes 时默认不含 main_frame，为空需显式传全量以表达「全部」
    condition.resourceTypes =
      merged.resourceTypes.length > 0 ? merged.resourceTypes : [...ALL_RESOURCE_TYPES];

    if (merged.urlPattern && merged.urlPattern.value.trim()) {
      if (merged.urlPattern.type === 'regex') {
        if (!isSupportedRegex(merged.urlPattern.value)) {
          diagnostics.push({
            level: 'error',
            groupId: group.id,
            message: `规则组「${group.name}」正则不合法或含 RE2 不支持的语法（lookahead/反向引用），该组已跳过`
          });
          continue;
        }
        condition.regexFilter = merged.urlPattern.value;
      } else {
        condition.urlFilter = merged.urlPattern.value;
      }
    }

    for (const header of group.headers) {
      // 停用的 header 不产出规则，也不参与覆盖检测
      if (header.enabled === false) {
        continue;
      }
      const key = header.name.trim().toLowerCase();
      if (!key) {
        continue;
      }
      if (RESTRICTED_HEADERS.includes(key)) {
        diagnostics.push({
          level: 'warning',
          groupId: group.id,
          message: `header「${header.name}」受浏览器管控，修改可能被忽略`
        });
      }
      const record = headerOwners.get(key) ?? { name: header.name.trim(), groups: [] };
      record.groups.push(group.name);
      headerOwners.set(key, record);
    }

    rules.push({
      id: ruleIdOf(group.id),
      priority: 1,
      condition,
      action: { type: 'modifyHeaders', requestHeaders: ops }
    });
  }

  for (const [, record] of headerOwners) {
    if (record.groups.length > 1) {
      diagnostics.push({
        level: 'warning',
        message: `多个规则组（${record.groups.join('、')}）同时设置「${record.name}」，同一 header 仅一条规则生效`
      });
    }
  }

  return { rules, diagnostics };
};
