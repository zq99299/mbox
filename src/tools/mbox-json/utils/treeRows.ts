// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 树形视图行数估算
 * 依赖 vue-json-pretty 的初始折叠规则，库升级时需用 treeRows.spec 重新校准
 *
 * @module tools/mbox-json/utils/treeRows
 */

/**
 * 统计 JSON 树形视图的初始可见行数
 * 与 vue-json-pretty 的初始折叠规则保持一致（deep / collapsedNodeLength）：
 * - 折叠的容器只占 1 行，不递归子节点
 * - 展开的容器占「自身 + 子节点 + 闭合括号」行
 *
 * @param data - 解析后的 JSON 数据
 * @param deep - 折叠深度（Infinity 表示不按深度折叠）
 * @param collapsedNodeLength - 按子节点数折叠的阈值（Infinity 表示不按数量折叠）
 * @returns 初始可见行数
 */
export const countVisibleRows = (
  data: unknown,
  deep: number,
  collapsedNodeLength: number
): number => {
  const walk = (node: unknown, level: number): number => {
    if (node === null || typeof node !== 'object') {
      return 1;
    }

    const children = Array.isArray(node)
      ? (node as unknown[])
      : Object.values(node as Record<string, unknown>);

    const collapsedByDepth = deep !== Infinity && level >= deep;
    const collapsedByLength = collapsedNodeLength !== Infinity && children.length > collapsedNodeLength;

    if (collapsedByDepth || collapsedByLength) {
      return 1;
    }

    return 2 + children.reduce((sum: number, child: unknown) => sum + walk(child, level + 1), 0);
  };

  return walk(data, 0);
};
