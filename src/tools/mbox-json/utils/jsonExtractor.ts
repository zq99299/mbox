// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * JSON 提取器
 * 从日志文本中智能识别和提取一段或多段 JSON 字符串
 * 同时尝试从 JSON 前方提取关联的名称标识
 */

import type { ExtractedJson } from '../types';

/**
 * 从日志文本中提取所有 JSON 段
 * @param text - 日志文本
 * @returns 提取结果数组
 */
export const extractJsonFromLog = (text: string): ExtractedJson[] => {
  const results: ExtractedJson[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (ch !== '{' && ch !== '[') {
      i++;
      continue;
    }

    const extracted = tryExtractJson(text, i);
    if (extracted) {
      const key = extractKey(text, extracted.startIndex);
      results.push({
        json: extracted.json,
        key,
        startIndex: extracted.startIndex,
        endIndex: extracted.endIndex,
      });
      i = extracted.endIndex;
    } else {
      i++;
    }
  }

  return results;
};

/**
 * 尝试从指定位置提取 JSON
 * 通过括号匹配和 JSON.parse 验证
 * 当 depth 归零但 JSON.parse 失败时，继续扫描而不是放弃
 * @param text - 原始文本
 * @param startIndex - 起始位置
 * @returns 提取结果或 null
 */
const tryExtractJson = (
  text: string,
  startIndex: number
): { json: string; endIndex: number; startIndex: number } | null => {
  let depth = 0;
  let inString = false;
  let escape = false;
  let i = startIndex;

  while (i < text.length) {
    const ch = text[i];

    if (escape) {
      escape = false;
      i++;
      continue;
    }

    if (ch === '\\' && inString) {
      escape = true;
      i++;
      continue;
    }

    if (ch === '"') {
      inString = !inString;
      i++;
      continue;
    }

    if (!inString) {
      if (ch === '{' || ch === '[') depth++;
      if (ch === '}' || ch === ']') depth--;
    }

    if (depth === 0) {
      const candidate = text.substring(startIndex, i + 1);
      try {
        JSON.parse(candidate);
        return { json: candidate, endIndex: i + 1, startIndex };
      } catch {
        // 括号匹配但不是合法 JSON，继续向后找下一个匹配的闭合括号
      }
    }

    i++;
  }

  return null;
};

/**
 * 向前回溯提取 JSON 前方的名称标识
 * 
 * 支持的日志格式：
 * - request:{"name":"test"}     → "request"  （冒号分隔）
 * - request={"name":"test"}     → "request"  （等号分隔）
 * - request : {"name":"test"}   → "request"  （分隔符前后有空格）
 * - request {"name":"test"}     → "request"  （空格分隔）
 * - {"name":"test"}             → undefined  （前方无名称）
 * - |request|{"name":"test"}    → "request"  （管道分隔）
 * 
 * 策略：不依赖特定分隔符，而是提取 JSON 前方最近的"看起来像名称"的字符串
 * 
 * @param text - 原始文本
 * @param jsonStartIndex - JSON 起始位置
 * @returns 键名或 undefined
 */
const extractKey = (text: string, jsonStartIndex: number): string | undefined => {
  let i = jsonStartIndex - 1;

  // 第一步：跳过 JSON 前方的空白
  while (i >= 0 && /\s/.test(text[i])) i--;
  if (i < 0) return undefined;

  // 第二步：如果遇到分隔符（= 或 :），跳过它和前方的空白
  if (text[i] === '=' || text[i] === ':') {
    i--;
    while (i >= 0 && /\s/.test(text[i])) i--;
  }

  if (i < 0) return undefined;

  // 第三步：回溯收集名称字符
  // 名称字符：中英文、数字、下划线、点号、连字符
  const nameCharRegex = /[\w\u4e00-\u9fff_.-]/;
  if (!nameCharRegex.test(text[i])) return undefined;

  const keyEnd = i + 1;
  while (i >= 0 && nameCharRegex.test(text[i])) i--;
  const keyStart = i + 1;

  const key = text.substring(keyStart, keyEnd);

  // 过滤：名称太长可能是误匹配（如类名路径 com.jd.xxx）
  if (key.length > 50) return undefined;

  // 过滤：纯数字不是有效名称（如时间戳 "2024"）
  if (/^\d+$/.test(key)) return undefined;

  return key;
};
