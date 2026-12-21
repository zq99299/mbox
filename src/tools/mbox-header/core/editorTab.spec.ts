// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 规则编辑页识别单元测试
 *
 * @module tools/mbox-header/core/editorTab.spec
 */
import { describe, expect, it } from 'vitest';
import { EDITOR_PAGE_PATH, isEditorUrl } from './editorTab';

const EDITOR_URL = `chrome-extension://abcdefghijklmnop/${EDITOR_PAGE_PATH}`;

describe('isEditorUrl', () => {
  it('编辑页 URL 命中', () => {
    expect(isEditorUrl(EDITOR_URL, EDITOR_URL)).toBe(true);
  });

  it('带 query / hash 的编辑页 URL 仍命中', () => {
    expect(isEditorUrl(`${EDITOR_URL}?profileId=1`, EDITOR_URL)).toBe(true);
    expect(isEditorUrl(`${EDITOR_URL}#top`, EDITOR_URL)).toBe(true);
  });

  it('同扩展的其他页面不命中', () => {
    expect(isEditorUrl('chrome-extension://abcdefghijklmnop/popup/index.html', EDITOR_URL)).toBe(false);
    expect(isEditorUrl('chrome-extension://abcdefghijklmnop/sidebar/index.html', EDITOR_URL)).toBe(false);
  });

  it('其他扩展的编辑页路径不命中', () => {
    expect(isEditorUrl(`chrome-extension://otherid/${EDITOR_PAGE_PATH}`, EDITOR_URL)).toBe(false);
  });

  it('普通网页不命中', () => {
    expect(isEditorUrl('https://qa-hibo.example.com/order', EDITOR_URL)).toBe(false);
  });

  it('url 为空或拿不到时不命中', () => {
    expect(isEditorUrl(undefined, EDITOR_URL)).toBe(false);
    expect(isEditorUrl('', EDITOR_URL)).toBe(false);
    expect(isEditorUrl(EDITOR_URL, '')).toBe(false);
  });
});
