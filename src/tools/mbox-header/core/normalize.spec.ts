// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 归一化工具单元测试
 *
 * @module tools/mbox-header/core/normalize.spec
 */
import { describe, expect, it } from 'vitest';
import { isDomainMatch, normalizeDomain, normalizeHeaderName } from './normalize';

describe('normalizeDomain', () => {
  it('通配符前缀归一化（*.example.com → example.com）', () => {
    expect(normalizeDomain('*.example.com')).toBe('example.com');
  });

  it('去除协议与路径', () => {
    expect(normalizeDomain('https://a.b.example.com/path')).toBe('a.b.example.com');
  });

  it('去除端口', () => {
    expect(normalizeDomain('a.example.com:8080/x')).toBe('a.example.com');
  });

  it('转小写', () => {
    expect(normalizeDomain('API.Example.COM')).toBe('api.example.com');
  });

  it('非法输入返回空串', () => {
    expect(normalizeDomain('bad_domain!')).toBe('');
    expect(normalizeDomain('')).toBe('');
  });
});

describe('isDomainMatch', () => {
  it('精确匹配与子域匹配', () => {
    expect(isDomainMatch('example.com', 'example.com')).toBe(true);
    expect(isDomainMatch('sub.example.com', 'example.com')).toBe(true);
    expect(isDomainMatch('a.sub.example.com', 'example.com')).toBe(true);
  });

  it('非子域不匹配（后缀相似也不行）', () => {
    expect(isDomainMatch('notexample.com', 'example.com')).toBe(false);
    expect(isDomainMatch('example.com.evil.com', 'example.com')).toBe(false);
  });
});

describe('normalizeHeaderName', () => {
  it('去空白并转小写', () => {
    expect(normalizeHeaderName('  X-Gray ')).toBe('x-gray');
  });
});
