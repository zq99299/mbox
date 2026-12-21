// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * header 历史应用逻辑单元测试
 *
 * @module tools/mbox-header/core/history.spec
 */
import { describe, expect, it } from 'vitest';
import { applyHistoryEntry, backfillLabels } from './history';
import type { HeaderHistoryItem, RuleGroup } from '../types';

const buildGroup = (): RuleGroup => ({
  id: 'g1',
  name: '规则组 1',
  mode: 'inherit',
  condition: { domains: [], excludedDomains: [], resourceTypes: [], urlPattern: { type: 'wildcard', value: '' } },
  headers: []
});

const buildItem = (overrides: Partial<HeaderHistoryItem> = {}): HeaderHistoryItem => ({
  name: 'X-Gray',
  value: 'v1',
  label: '灰度',
  updatedAt: 1,
  ...overrides
});

describe('applyHistoryEntry', () => {
  it('历史条目不存在时追加一行，返回 true', () => {
    const group = buildGroup();
    expect(applyHistoryEntry(group, buildItem())).toBe(true);
    expect(group.headers).toEqual([{ name: 'X-Gray', value: 'v1', op: 'set', label: '灰度' }]);
  });

  it('已有同名 header 时覆盖值，不新增行，返回 false', () => {
    const group = buildGroup();
    group.headers.push({ name: 'x-gray', value: 'old', op: 'set', label: '旧备注' });
    expect(applyHistoryEntry(group, buildItem({ value: 'v2' }))).toBe(false);
    expect(group.headers).toHaveLength(1);
    expect(group.headers[0]).toMatchObject({ name: 'x-gray', value: 'v2', label: '灰度' });
  });

  it('历史条目无备注时保留已有备注', () => {
    const group = buildGroup();
    group.headers.push({ name: 'X-Gray', value: 'old', op: 'set', label: '旧备注' });
    applyHistoryEntry(group, buildItem({ value: 'v2', label: undefined }));
    expect(group.headers[0].label).toBe('旧备注');
  });

  it('同名判断忽略大小写与首尾空格', () => {
    const group = buildGroup();
    group.headers.push({ name: '  X-GRAY  ', value: 'old', op: 'set' });
    expect(applyHistoryEntry(group, buildItem({ name: 'x-gray' }))).toBe(false);
    expect(group.headers).toHaveLength(1);
  });
});

describe('backfillLabels', () => {
  const history: HeaderHistoryItem[] = [
    { name: 'X-Gray', value: 'v1', updatedAt: 2 },
    { name: 'X-Trace', value: 'v2', label: '链路', updatedAt: 1 }
  ];

  it('补齐缺失备注并保持顺序', () => {
    const next = backfillLabels(history, new Map([['x-gray', '灰度']]));
    expect(next.map((item) => item.name)).toEqual(['X-Gray', 'X-Trace']);
    expect(next[0].label).toBe('灰度');
  });

  it('不覆盖已有备注', () => {
    const next = backfillLabels(history, new Map([['x-trace', '别的备注']]));
    expect(next[1].label).toBe('链路');
  });

  it('没有可补的备注时返回原数组引用', () => {
    expect(backfillLabels(history, new Map())).toBe(history);
    expect(backfillLabels(history, new Map([['x-none', '无关']]))).toBe(history);
  });
});
