// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 规则组排序
 *
 * 与 Vue 组件解耦，便于单测。
 *
 * @module tools/mbox-header/core/ruleGroups
 */
import type { RuleGroup } from '../types';

/**
 * 上移 / 下移一个规则组
 *
 * 顺序只影响 UI 展示：DNR 规则 ID 由 groupId 哈希生成、优先级恒为 1，
 * 均与数组顺序无关。越界时原样返回，调用方无需先判边界。
 * @param {RuleGroup[]} groups - 规则组数组
 * @param {number} index - 当前下标
 * @param {-1 | 1} direction - -1 上移 / 1 下移
 * @returns {RuleGroup[]} 移动后的新数组；越界时返回原数组
 */
export const moveRuleGroup = (
  groups: RuleGroup[],
  index: number,
  direction: -1 | 1
): RuleGroup[] => {
  const target = index + direction;
  if (target < 0 || target >= groups.length) {
    return groups;
  }
  const next = [...groups];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
};
