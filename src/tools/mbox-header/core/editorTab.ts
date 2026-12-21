// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 规则编辑页识别
 *
 * 侧边栏的统计目标跟随激活标签页；切到本工具的规则编辑页时只暂停记录、
 * 保留已有命中数据（编辑页自身不会产生命中）。
 *
 * 与 chrome API 解耦，便于单测。
 *
 * @module tools/mbox-header/core/editorTab
 */

/** 规则编辑页在扩展内的相对路径（对应 pages/tools/mbox-header.html） */
export const EDITOR_PAGE_PATH = 'pages/tools/mbox-header.html';

/**
 * 判断标签页 URL 是否规则编辑页
 * @param {string | undefined} url - 标签页 URL（拿不到 url 时为空）
 * @param {string} editorUrl - 编辑页完整 URL（chrome.runtime.getURL 的结果）
 * @returns {boolean} true = 规则编辑页
 */
export const isEditorUrl = (url: string | undefined, editorUrl: string): boolean => {
  if (!url || !editorUrl) {
    return false;
  }
  return url.startsWith(editorUrl);
};
