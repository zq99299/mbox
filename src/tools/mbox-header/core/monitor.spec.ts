/**
 * 监测展示纯函数单元测试
 *
 * @module tools/mbox-header/core/monitor.spec
 */
import { describe, expect, it } from 'vitest';
import { formatTime, hostOf, pathOf, summarize } from './monitor';
import type { MonitorEntry } from '../types';

const buildEntry = (overrides: Partial<MonitorEntry> = {}): MonitorEntry => ({
  id: 1,
  ts: 0,
  ruleId: 10160,
  groupName: '规则组 1',
  method: 'GET',
  url: 'https://api.example.com/v2/order?id=1',
  type: 'xmlhttprequest',
  ...overrides
});

describe('pathOf', () => {
  it('取路径与 query，丢掉协议域名', () => {
    expect(pathOf('https://api.example.com/v2/order?id=1')).toBe('/v2/order?id=1');
  });

  it('URL 非法时原样返回', () => {
    expect(pathOf('not a url')).toBe('not a url');
  });
});

describe('formatTime', () => {
  it('补零到 HH:MM:SS', () => {
    const ts = new Date(2026, 0, 2, 9, 1, 5).getTime();
    expect(formatTime(ts)).toBe('09:01:05');
  });
});

describe('hostOf', () => {
  it('取 http(s) 的 host（含端口）', () => {
    expect(hostOf('https://qa-hibo.example.com/order?id=1')).toBe('qa-hibo.example.com');
    expect(hostOf('http://127.0.0.1:8080/api')).toBe('127.0.0.1:8080');
  });

  it('扩展页 / chrome 内部页返回空串', () => {
    expect(hostOf('chrome-extension://abcdefghijklmnop/pages/tools/mbox-header.html')).toBe('');
    expect(hostOf('chrome://extensions')).toBe('');
  });

  it('空值或非法 URL 返回空串', () => {
    expect(hostOf(undefined)).toBe('');
    expect(hostOf('')).toBe('');
    expect(hostOf('not a url')).toBe('');
  });
});

describe('summarize', () => {
  it('空列表返回全 0', () => {
    expect(summarize([])).toEqual({ hits: 0, groupCount: 0, requestCount: 0 });
  });

  it('同一请求命中两个规则组算 2 次命中、1 个请求', () => {
    const entries = [
      buildEntry({ ruleId: 1, groupName: '规则组 1' }),
      buildEntry({ ruleId: 2, groupName: '规则组 2' })
    ];
    expect(summarize(entries)).toEqual({ hits: 2, groupCount: 2, requestCount: 1 });
  });

  it('不同 URL 分别计入请求数', () => {
    const entries = [
      buildEntry({ url: 'https://a.com/1' }),
      buildEntry({ url: 'https://a.com/2' })
    ];
    expect(summarize(entries).requestCount).toBe(2);
  });
});
