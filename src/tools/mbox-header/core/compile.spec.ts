// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 规则编译器单元测试
 *
 * 覆盖：条件合并（叠加/独立/死规则）、规则 ID、正则校验、
 * 编译产物（域名/排除/路径/资源类型/header 操作）与诊断
 *
 * @module tools/mbox-header/core/compile.spec
 */
import { describe, expect, it } from 'vitest';
import { compileProfile, isSupportedRegex, mergeConditions, ruleIdOf } from './compile';
import type { Profile, RuleCondition } from '../types';

/**
 * 构造条件（空值 = 不限定）
 * @param {string[]} domains - 域名列表
 * @param {string} [pattern] - URL 匹配模式
 * @param {('wildcard' | 'regex')} [patternType] - 模式类型
 * @returns {RuleCondition} 构造的条件
 */
const cond = (domains: string[], pattern = '', patternType: 'wildcard' | 'regex' = 'wildcard'): RuleCondition => ({
  domains,
  excludedDomains: [],
  resourceTypes: [],
  urlPattern: { type: patternType, value: pattern }
});

const baseCondition: RuleCondition = {
  domains: ['api.example.com'],
  excludedDomains: ['static.example.com'],
  resourceTypes: ['xmlhttprequest'],
  urlPattern: { type: 'wildcard', value: '' }
};

describe('mergeConditions', () => {
  it('叠加模式：空组域名继承基础域名（ALL ∩ X = X）', () => {
    const { condition, dead } = mergeConditions(baseCondition, cond([], '/v2/*'), 'inherit');
    expect(dead).toBe(false);
    expect(condition.domains).toEqual(['api.example.com']);
    expect(condition.urlPattern.value).toBe('/v2/*');
  });

  it('叠加模式：域名无交集 → 死规则', () => {
    const { dead } = mergeConditions(baseCondition, cond(['other.com']), 'inherit');
    expect(dead).toBe(true);
  });

  it('叠加模式：资源类型无交集 → 死规则', () => {
    const { dead } = mergeConditions(baseCondition, { ...cond([], ''), resourceTypes: ['script'] }, 'inherit');
    expect(dead).toBe(true);
  });

  it('独立模式：完全使用规则组自身条件', () => {
    const { condition, dead } = mergeConditions(baseCondition, cond(['other.com']), 'standalone');
    expect(dead).toBe(false);
    expect(condition.domains).toEqual(['other.com']);
    expect(condition.excludedDomains).toEqual([]);
  });

  it('排除域名取并集', () => {
    const group = { ...cond([]), excludedDomains: ['cdn.example.com'] };
    const { condition } = mergeConditions(baseCondition, group, 'inherit');
    expect(condition.excludedDomains).toEqual(['static.example.com', 'cdn.example.com']);
  });
});

describe('ruleIdOf', () => {
  it('规则 ID 落在专属区间 [10000, 20000)', () => {
    expect(ruleIdOf('g1')).toBeGreaterThanOrEqual(10000);
    expect(ruleIdOf('g1')).toBeLessThan(20000);
  });

  it('规则 ID 确定性（同一 ID 生成同一规则号）', () => {
    expect(ruleIdOf('same-id')).toBe(ruleIdOf('same-id'));
  });
});

describe('isSupportedRegex', () => {
  it('接受普通正则', () => {
    expect(isSupportedRegex('^/api/v2/.*$')).toBe(true);
  });

  it('拒绝 lookahead / lookbehind（RE2 不支持）', () => {
    expect(isSupportedRegex('(?=/x)')).toBe(false);
    expect(isSupportedRegex('(?<=/x)')).toBe(false);
    expect(isSupportedRegex('(?!/x)')).toBe(false);
  });

  it('拒绝反向引用（RE2 不支持）', () => {
    expect(isSupportedRegex('(a)\\1')).toBe(false);
  });

  it('拒绝语法非法的正则', () => {
    expect(isSupportedRegex('[unclosed')).toBe(false);
  });
});

describe('compileProfile', () => {
  /**
   * 完整场景：正常组 + 死规则组 + 非法正则组 + 独立全域名 remove 组
   * @returns {Profile} 测试用 Profile
   */
  const buildProfile = (): Profile => ({
    id: 'p1',
    name: '灰度A',
    enabled: true,
    scope: 'global',
    baseCondition,
    ruleGroups: [
      {
        id: 'g1',
        name: '组1',
        mode: 'inherit',
        condition: cond([], '/v2/*'),
        headers: [{ name: 'X-Gray', value: '1', op: 'set' }]
      },
      {
        id: 'g2',
        name: '组2',
        mode: 'inherit',
        condition: cond(['other.com']),
        headers: [{ name: 'X-Gray', value: '2', op: 'set' }]
      },
      {
        id: 'g3',
        name: '组3',
        mode: 'standalone',
        condition: cond([], '(?=/x)', 'regex'),
        headers: [{ name: 'X-Bad', value: '1', op: 'set' }]
      },
      {
        id: 'g4',
        name: '组4',
        mode: 'standalone',
        condition: cond([]),
        headers: [
          { name: 'X-Gray', value: '', op: 'remove' },
          { name: 'Cookie', value: '', op: 'remove' }
        ]
      },
      {
        id: 'g5',
        name: '空header组',
        mode: 'inherit',
        condition: cond([]),
        headers: []
      }
    ]
  });

  it('死规则与非法正则组被跳过，正常组编译为 DNR 规则', () => {
    const { rules } = compileProfile(buildProfile());
    expect(rules).toHaveLength(2);
    expect(rules[0].id).toBe(ruleIdOf('g1'));
    expect(rules[1].id).toBe(ruleIdOf('g4'));
  });

  it('继承基础条件：域名 / 排除域名 / 资源类型交集 / 通配符路径', () => {
    const [rule] = compileProfile(buildProfile()).rules;
    expect(rule.condition.requestDomains).toEqual(['api.example.com']);
    expect(rule.condition.excludedRequestDomains).toEqual(['static.example.com']);
    expect(rule.condition.resourceTypes).toEqual(['xmlhttprequest']);
    expect(rule.condition.urlFilter).toBe('/v2/*');
    expect(rule.action.type).toBe('modifyHeaders');
    expect(rule.action.requestHeaders).toEqual([{ header: 'X-Gray', operation: 'set', value: '1' }]);
  });

  it('独立模式空资源类型 → 显式全量 15 种（DNR 缺省不含 main_frame）', () => {
    const [, rule] = compileProfile(buildProfile()).rules;
    expect(rule.condition.resourceTypes).toHaveLength(15);
    expect(rule.condition.resourceTypes).toContain('main_frame');
    expect(rule.condition.requestDomains).toBeUndefined();
  });

  it('remove 操作正常编译', () => {
    const [, rule] = compileProfile(buildProfile()).rules;
    const removeOp = rule.action.requestHeaders.find((op) => op.header === 'X-Gray');
    expect(removeOp?.operation).toBe('remove');
  });

  it('remove 操作不带 value（切换类型后残留的值必须丢掉，否则 DNR 判规则非法）', () => {
    const profile = buildProfile();
    profile.ruleGroups = profile.ruleGroups.map((group) =>
      group.id === 'g4'
        ? { ...group, headers: [{ name: 'X-Gray', value: '残留值', op: 'remove' }] }
        : group
    );
    const [, rule] = compileProfile(profile).rules;
    expect(rule.action.requestHeaders).toEqual([{ header: 'X-Gray', operation: 'remove' }]);
  });

  it('死规则诊断（含「已跳过」）', () => {
    const { diagnostics } = compileProfile(buildProfile());
    const dead = diagnostics.find((item) => item.groupId === 'g2');
    expect(dead?.level).toBe('warning');
    expect(dead?.message).toContain('无交集');
  });

  it('非法正则诊断（error 级别）', () => {
    const { diagnostics } = compileProfile(buildProfile());
    expect(diagnostics.some((item) => item.groupId === 'g3' && item.level === 'error')).toBe(true);
  });

  it('跨组同 header 覆盖诊断（保留原始大小写展示）', () => {
    const { diagnostics } = compileProfile(buildProfile());
    const duplicate = diagnostics.find((item) => !item.groupId && item.message.includes('X-Gray'));
    expect(duplicate?.message).toContain('组1');
    expect(duplicate?.message).toContain('组4');
  });

  it('受限 header 诊断', () => {
    const { diagnostics } = compileProfile(buildProfile());
    expect(diagnostics.some((item) => item.message.includes('Cookie') && item.message.includes('管控'))).toBe(true);
  });

  it('停用的规则组不编译成规则，也不参与覆盖诊断', () => {
    const profile = buildProfile();
    profile.ruleGroups = profile.ruleGroups.map((group) =>
      group.id === 'g4' ? { ...group, enabled: false } : group
    );
    const { rules, diagnostics } = compileProfile(profile);
    expect(rules.map((rule) => rule.id)).toEqual([ruleIdOf('g1')]);
    // 组4 停用后不再与组1 争抢 X-Gray
    expect(diagnostics.some((item) => !item.groupId && item.message.includes('X-Gray'))).toBe(false);
  });

  it('enabled 缺省视为启用（兼容旧数据）', () => {
    const profile = buildProfile();
    expect(compileProfile(profile).rules).toHaveLength(2);
  });

  it('停用的 header 不编译进规则，也不参与覆盖诊断', () => {
    const profile = buildProfile();
    // 组1 唯一的 header 停用 → 该组没有可用 header，整组不产出规则
    profile.ruleGroups = profile.ruleGroups.map((group) =>
      group.id === 'g1'
        ? { ...group, headers: [{ name: 'X-Gray', value: '1', op: 'set', enabled: false }] }
        : group
    );
    const { rules, diagnostics } = compileProfile(profile);
    expect(rules.map((rule) => rule.id)).toEqual([ruleIdOf('g4')]);
    // 组1 的 X-Gray 停用后不再与组4 争抢同名 header
    expect(diagnostics.some((item) => !item.groupId && item.message.includes('X-Gray'))).toBe(false);
  });

  it('header 的 enabled 缺省视为启用（兼容旧数据）', () => {
    const [rule] = compileProfile(buildProfile()).rules;
    expect(rule.action.requestHeaders).toEqual([{ header: 'X-Gray', operation: 'set', value: '1' }]);
  });
});

describe('mergeConditions · origin 域名', () => {
  const baseWithOrigin: RuleCondition = {
    ...baseCondition,
    originDomains: ['qa.example.com', 'dev.example.com'],
    excludedOriginDomains: ['admin.example.com']
  };

  it('叠加模式：origin 域名取交集', () => {
    const group: RuleCondition = { ...cond([]), originDomains: ['qa.example.com'] };
    const { condition, dead } = mergeConditions(baseWithOrigin, group, 'inherit');
    expect(dead).toBe(false);
    expect(condition.originDomains).toEqual(['qa.example.com']);
  });

  it('叠加模式：origin 域名无交集 → 死规则', () => {
    const group: RuleCondition = { ...cond([]), originDomains: ['other.com'] };
    const { dead } = mergeConditions(baseWithOrigin, group, 'inherit');
    expect(dead).toBe(true);
  });

  it('叠加模式：组不填 origin 域名则继承基础条件（ALL ∩ X = X）', () => {
    const { condition } = mergeConditions(baseWithOrigin, cond([]), 'inherit');
    expect(condition.originDomains).toEqual(['qa.example.com', 'dev.example.com']);
  });

  it('排除 origin 域名取并集', () => {
    const group: RuleCondition = { ...cond([]), excludedOriginDomains: ['cdn.example.com'] };
    const { condition } = mergeConditions(baseWithOrigin, group, 'inherit');
    expect(condition.excludedOriginDomains).toEqual(['admin.example.com', 'cdn.example.com']);
  });

  it('独立模式：只用自身 origin 域名，基础条件不参与', () => {
    const { condition } = mergeConditions(baseWithOrigin, cond([]), 'standalone');
    expect(condition.originDomains ?? []).toEqual([]);
  });
});

describe('compileProfile · origin 域名', () => {
  /**
   * 构造带 origin 域名的 Profile
   * @param {Partial<RuleCondition>} base - 基础条件覆盖项
   * @param {Partial<RuleCondition>} group - 规则组条件覆盖项
   * @returns {Profile} 测试用 Profile
   */
  const buildOriginProfile = (
    base: Partial<RuleCondition> = {},
    group: Partial<RuleCondition> = {}
  ): Profile => ({
    id: 'p-origin',
    name: 'origin',
    enabled: true,
    scope: 'global',
    baseCondition: { ...baseCondition, ...base },
    ruleGroups: [
      {
        id: 'g-origin',
        name: '组',
        mode: 'inherit',
        condition: { ...cond([]), ...group },
        headers: [{ name: 'X-Gray', value: '1', op: 'set' }]
      }
    ]
  });

  it('编译为 initiatorDomains / excludedInitiatorDomains', () => {
    const [rule] = compileProfile(
      buildOriginProfile({
        originDomains: ['qa.example.com'],
        excludedOriginDomains: ['admin.example.com']
      })
    ).rules;
    expect(rule.condition.initiatorDomains).toEqual(['qa.example.com']);
    expect(rule.condition.excludedInitiatorDomains).toEqual(['admin.example.com']);
  });

  it('不填 origin 域名时不产出 initiatorDomains（= 不限发起方）', () => {
    const [rule] = compileProfile(buildOriginProfile()).rules;
    expect(rule.condition.initiatorDomains).toBeUndefined();
    expect(rule.condition.excludedInitiatorDomains).toBeUndefined();
  });

  it('origin 域名与请求域名同时存在时两者都写入（DNR 天然 AND）', () => {
    const [rule] = compileProfile(buildOriginProfile({ originDomains: ['qa.example.com'] })).rules;
    expect(rule.condition.requestDomains).toEqual(['api.example.com']);
    expect(rule.condition.initiatorDomains).toEqual(['qa.example.com']);
  });

  it('origin 域名无交集时产出死规则诊断并跳过', () => {
    const { rules, diagnostics } = compileProfile(
      buildOriginProfile({ originDomains: ['qa.example.com'] }, { originDomains: ['other.com'] })
    );
    expect(rules).toHaveLength(0);
    expect(diagnostics.some((item) => item.groupId === 'g-origin' && item.message.includes('无交集'))).toBe(true);
  });
});
