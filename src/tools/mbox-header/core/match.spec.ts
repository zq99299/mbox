/**
 * 生效状态计算单元测试
 *
 * 回归重点：通配符子串语义（曾错加 ^$ 锚点导致永不命中）、
 * 死规则不参与命中、page/api/none 三层分类
 *
 * @module tools/mbox-header/core/match.spec
 */
import { describe, expect, it } from 'vitest';
import { computePageStatus, matchesCondition } from './match';
import { mergeConditions } from './compile';
import type { Profile } from '../types';

const baseCondition = {
  domains: ['api.example.com'],
  excludedDomains: [],
  resourceTypes: ['xmlhttprequest'],
  urlPattern: { type: 'wildcard' as const, value: '' }
};

/**
 * 与 compile.spec 同构的完整场景 Profile
 * @returns {Profile} 测试用 Profile
 */
const buildProfile = (): Profile => ({
  id: 'p1',
  name: '灰度A',
  enabled: true,
  scope: 'global',
  baseCondition,
  ruleGroups: [
    {
      id: 'g1',
      name: '组1',
      mode: 'inherit' as const,
      condition: { ...baseCondition, domains: [], urlPattern: { type: 'wildcard', value: '/v2/*' } },
      headers: [{ name: 'X-Gray', value: '1', op: 'set' as const }]
    },
    {
      id: 'g2',
      name: '死规则组',
      mode: 'inherit' as const,
      condition: { ...baseCondition, domains: ['other.com'] },
      headers: [{ name: 'X-Dead', value: '1', op: 'set' as const }]
    },
    {
      id: 'g4',
      name: '全域名组',
      mode: 'standalone' as const,
      condition: { domains: [], excludedDomains: [], resourceTypes: [], urlPattern: { type: 'wildcard', value: '' } },
      headers: [{ name: 'X-All', value: '1', op: 'set' as const }]
    }
  ]
});

describe('matchesCondition', () => {
  it('域名 + 路径命中', () => {
    const { condition } = mergeConditions(baseCondition, {
      domains: [],
      excludedDomains: [],
      resourceTypes: [],
      urlPattern: { type: 'wildcard', value: '/v2/*' }
    }, 'inherit');
    expect(matchesCondition(new URL('https://api.example.com/v2/list'), condition)).toBe(true);
  });

  it('通配符是子串匹配（回归：曾错加 ^$ 锚点）', () => {
    const { condition } = mergeConditions(baseCondition, {
      domains: [],
      excludedDomains: [],
      resourceTypes: [],
      urlPattern: { type: 'wildcard', value: '/v2/*' }
    }, 'inherit');
    // 若错误锚定 ^/v2/.*$，完整 URL 永不命中
    expect(matchesCondition(new URL('https://api.example.com/v2/list'), condition)).toBe(true);
  });

  it('路径不匹配不命中', () => {
    const { condition } = mergeConditions(baseCondition, {
      domains: [],
      excludedDomains: [],
      resourceTypes: [],
      urlPattern: { type: 'wildcard', value: '/v2/*' }
    }, 'inherit');
    expect(matchesCondition(new URL('https://api.example.com/v1/list'), condition)).toBe(false);
  });

  it('域名不在列表不命中', () => {
    expect(matchesCondition(new URL('https://other.example.com/v2/x'), baseCondition)).toBe(false);
  });

  it('排除域名命中则不命中', () => {
    const condition = { ...baseCondition, excludedDomains: ['api.example.com'] };
    expect(matchesCondition(new URL('https://api.example.com/v2/x'), condition)).toBe(false);
  });
});

describe('computePageStatus', () => {
  it('页面命中：page 分类（含子域匹配）', () => {
    const status = computePageStatus(new URL('https://api.example.com/v2/list'), buildProfile());
    expect(status.matchedCount).toBe(2);
    expect(status.groups.find((group) => group.groupId === 'g1')?.hitType).toBe('page');
    expect(status.groups.find((group) => group.groupId === 'g4')?.hitType).toBe('page');
  });

  it('接口域规则：api 分类（条件指向其他域名）', () => {
    const status = computePageStatus(new URL('https://www.jd.com/home'), buildProfile());
    expect(status.groups.find((group) => group.groupId === 'g1')?.hitType).toBe('api');
    expect(status.apiCount).toBe(1);
  });

  it('独立全域名组：任何页面都是 page', () => {
    const status = computePageStatus(new URL('https://www.jd.com/home'), buildProfile());
    expect(status.groups.find((group) => group.groupId === 'g4')?.hitType).toBe('page');
    expect(status.matchedCount).toBe(1);
  });

  it('死规则组：none 分类，不参与命中统计', () => {
    const status = computePageStatus(new URL('https://api.example.com/v2/list'), buildProfile());
    expect(status.groups.find((group) => group.groupId === 'g2')?.hitType).toBe('none');
    expect(status.matchedCount).toBe(2);
    expect(status.apiCount).toBe(0);
  });
});
