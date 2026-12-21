// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 树形视图行数统计校准测试
 * 用真实 vue-json-pretty 渲染出的 DOM 行数校准估算逻辑，
 * 保证与库的初始折叠规则一致
 *
 * @module tools/mbox-json/utils/treeRows.spec
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VueJsonPretty from '@zhuqiang/vue-json-pretty';
import { countVisibleRows } from './treeRows';

type TestData = Record<string, unknown> | unknown[];

const renderRows = async (data: TestData, deep: number, collapsedNodeLength: number): Promise<number> => {
  const wrapper = mount(VueJsonPretty, {
    props: {
      data,
      deep,
      collapsedNodeLength,
      virtual: false,
      itemHeight: 20,
    },
  });
  await wrapper.vm.$nextTick();
  return wrapper.findAll('.vjs-tree-node').length;
};

describe('countVisibleRows 与真实渲染行数校准', () => {
  const nested = {
    a: 1,
    b: { c: 2, d: 3 },
    e: [1, 2],
  };

  it('不折叠（deep/collapsedNodeLength 均为 Infinity）', async () => {
    const dom = await renderRows(nested, Infinity, Infinity);
    expect(countVisibleRows(nested, Infinity, Infinity)).toBe(dom);
  });

  it('deep=3 折叠四层嵌套', async () => {
    const data = { a: { b: { c: { d: 1, e: 2 } } } };
    const dom = await renderRows(data, 3, Infinity);
    expect(countVisibleRows(data, 3, Infinity)).toBe(dom);
  });

  it('deep=2 折叠三层嵌套', async () => {
    const data = { a: { b: { c: 1 } }, x: 2 };
    const dom = await renderRows(data, 2, Infinity);
    expect(countVisibleRows(data, 2, Infinity)).toBe(dom);
  });

  it('collapsedNodeLength 按子节点数折叠', async () => {
    const data = { a: 1, b: 2, c: 3, d: { e: 1, f: 2 } };
    const dom = await renderRows(data, Infinity, 2);
    expect(countVisibleRows(data, Infinity, 2)).toBe(dom);
  });

  it('数组顶层同样受规则约束', async () => {
    const data = [{ a: 1 }, { b: 2 }, [3, 4]];
    const dom = await renderRows(data, 2, Infinity);
    expect(countVisibleRows(data, 2, Infinity)).toBe(dom);
  });
});
