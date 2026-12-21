// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 历史记录/收藏记录域的纯函数与配置
 * 消费方：jsonStore（记录的生成、去重、容量控制）
 *
 * @module tools/mbox-json/utils/recordUtils
 */

/**
 * 历史记录配置常量
 * 定义历史记录和收藏功能的可调参数
 */
export const HISTORY_CONFIG = {
  /**
   * 最大历史记录数
   */
  MAX_HISTORY_RECORDS: 30,
  /**
   * 最大收藏记录数
   */
  MAX_FAVORITE_RECORDS: 50,
  /**
   * 最大数据大小（512KB）
   */
  MAX_DATA_SIZE: 512 * 1024,
  /**
   * 同一数据重复保存的节流窗口（毫秒）
   * 窗口内重复格式化同一份数据不再触发状态变更与存储写入
   */
  SAVE_THROTTLE_MS: 2000,
} as const;

/**
 * 标准化JSON字符串
 * 用于去除空白字符以实现去重
 * @param jsonStr - 原始JSON字符串
 * @returns 标准化后的JSON字符串
 */
export const normalizeJson = (jsonStr: string): string => {
  try {
    const parsed = JSON.parse(jsonStr);
    return JSON.stringify(parsed);
  } catch {
    return jsonStr.trim();
  }
};

/**
 * 生成预览文本
 * 截取指定长度的字符串作为预览
 * @param data - 原始数据字符串
 * @param maxLength - 最大长度，默认为100
 * @returns 预览文本
 */
export const generatePreview = (data: string, maxLength: number = 100): string => {
  if (data.length <= maxLength) return data;
  return data.substring(0, maxLength) + '...';
};

/**
 * 生成唯一记录ID
 * 基于时间戳和随机数生成唯一标识符
 * @returns 唯一ID字符串
 */
export const generateRecordId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

/**
 * 深度排序对象（递归处理嵌套结构）
 * 仅用于生成哈希，不影响原始数据存储
 * @param obj - 要排序的对象
 * @returns 排序后的对象
 */
export const deepSort = (obj: unknown): unknown => {
  if (Array.isArray(obj)) {
    return obj.map(deepSort).sort((a, b) => {
      const strA = JSON.stringify(a);
      const strB = JSON.stringify(b);
      return strA.localeCompare(strB);
    });
  }
  if (obj !== null && typeof obj === 'object') {
    const sorted: Record<string, unknown> = {};
    Object.keys(obj as object)
      .sort()
      .forEach(key => {
        sorted[key] = deepSort((obj as Record<string, unknown>)[key]);
      });
    return sorted;
  }
  return obj;
};

/**
 * 生成内容哈希
 * 用于唯一标识和去重判断
 * @param data - JSON数据字符串
 * @returns 内容哈希字符串
 */
export const generateContentHash = (data: string): string => {
  try {
    const parsed = JSON.parse(data);
    const sorted = deepSort(parsed);
    const normalized = JSON.stringify(sorted);
    let hash = 0;
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  } catch {
    return `raw_${data.length}_${data.substring(0, 50).length}`;
  }
};
