// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 规则组排序单元测试
 *
 * @module tools/mbox-header/core/ruleGroups.spec
 */
import { describe, expect, it } from 'vitest';
import { moveRuleGroup } from './ruleGroups';
import type { RuleGroup } from '../types';

const groupOf = (id: string): RuleGroup => ({
  id,
  name: id,
  mode: 'inherit',
  condition: {
    domains: [],
    excludedDomains: [],
    resourceTypes: [],
    urlPattern: { type: 'wildcard', value: '' }
  },
  headers: []
});

describe('moveRuleGroup', () => {
  it('上移：与前一个交换位置', () => {
    const groups = [groupOf('a'), groupOf('b'), groupOf('c')];
    expect(moveRuleGroup(groups, 1, -1).map((group) => group.id)).toEqual(['b', 'a', 'c']);
  });

  it('下移：与后一个交换位置', () => {
    const groups = [groupOf('a'), groupOf('b'), groupOf('c')];
    expect(moveRuleGroup(groups, 1, 1).map((group) => group.id)).toEqual(['a', 'c', 'b']);
  });

  it('首组上移 / 尾组下移：越界原样返回（同一引用）', () => {
    const groups = [groupOf('a'), groupOf('b')];
    expect(moveRuleGroup(groups, 0, -1)).toBe(groups);
    expect(moveRuleGroup(groups, 1, 1)).toBe(groups);
  });

  it('单元素数组两个方向都原样返回', () => {
    const groups = [groupOf('a')];
    expect(moveRuleGroup(groups, 0, -1)).toBe(groups);
    expect(moveRuleGroup(groups, 0, 1)).toBe(groups);
  });

  it('不修改原数组（直接赋值回 store 也不会污染旧快照）', () => {
    const groups = [groupOf('a'), groupOf('b')];
    moveRuleGroup(groups, 0, 1);
    expect(groups.map((group) => group.id)).toEqual(['a', 'b']);
  });
});
