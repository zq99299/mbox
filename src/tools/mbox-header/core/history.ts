// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * header 历史应用逻辑
 *
 * 从历史下拉框选中一条后：同名 header 覆盖值，否则在末尾追加一行
 *
 * @module tools/mbox-header/core/history
 */
import type { HeaderHistoryItem, RuleGroup } from '../types';

/**
 * 把历史条目应用到规则组
 * @param {RuleGroup} group - 目标规则组（原地修改）
 * @param {HeaderHistoryItem} item - 历史条目
 * @returns {boolean} true = 新增了一行，false = 覆盖了已有同名行
 */
export const applyHistoryEntry = (group: RuleGroup, item: HeaderHistoryItem): boolean => {
  const existing = group.headers.find(
    (header) => header.name.trim().toLowerCase() === item.name.toLowerCase()
  );
  if (existing) {
    existing.value = item.value;
    existing.label = item.label ?? existing.label;
    return false;
  }
  group.headers.push({ name: item.name, value: item.value, op: 'set', label: item.label ?? '' });
  return true;
};

/**
 * 补齐历史条目缺失的备注（只补空值，不覆盖、不改变顺序）
 *
 * 早期版本只在编辑 header 名/值时写历史，备注没被记录，用当前 Profile 里
 * 同名 header 的备注做一次性自愈
 * @param {HeaderHistoryItem[]} history - 历史列表
 * @param {Map<string, string>} labels - 小写 header 名 → 备注
 * @returns {HeaderHistoryItem[]} 补齐后的新数组（无变化时返回原数组）
 */
export const backfillLabels = (
  history: HeaderHistoryItem[],
  labels: Map<string, string>
): HeaderHistoryItem[] => {
  if (labels.size === 0) {
    return history;
  }
  let changed = false;
  const next = history.map((item) => {
    const label = labels.get(item.name.toLowerCase());
    if (!item.label && label) {
      changed = true;
      return { ...item, label };
    }
    return item;
  });
  return changed ? next : history;
};
