/**
 * 生效状态计算
 *
 * 客户端 URL 匹配（badge / 侧边栏使用），与编译器共用条件合并逻辑保证口径一致。
 * 说明：chrome.declarativeNetRequest.getMatchedRules 仅未打包扩展可用，正式场景不可依赖
 *
 * @module tools/mbox-header/core/match
 */

import type { Profile, RuleCondition, UrlPattern } from '../types';
import { isDomainMatch } from './normalize';
import { isGroupEnabled, mergeConditions } from './compile';

/**
 * 通配符转正则（* = 任意串），其余字符转义；不锚定，与 DNR urlFilter 子串匹配语义一致
 * @param {string} pattern - 通配符模式
 * @returns {RegExp} 等价正则
 */
const wildcardToRegExp = (pattern: string): RegExp =>
  new RegExp(pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'));

/**
 * URL 是否命中通配符/正则模式
 * @param {string} url - 完整 URL
 * @param {UrlPattern} pattern - URL 匹配模式
 * @returns {boolean} 是否命中
 */
const matchesUrlPattern = (url: string, pattern: UrlPattern): boolean => {
  try {
    return pattern.type === 'regex'
      ? new RegExp(pattern.value).test(url)
      : wildcardToRegExp(pattern.value).test(url);
  } catch {
    return false;
  }
};

/**
 * URL 是否完整命中条件（域名 + 排除 + 路径）
 *
 * 忽略资源类型：状态展示的语义是「作用于本页发出的请求」，与请求类型无关
 * @param {URL} url - 页面 URL
 * @param {RuleCondition} condition - 匹配条件
 * @returns {boolean} 是否命中
 */
export const matchesCondition = (url: URL, condition: RuleCondition): boolean => {
  const { hostname } = url;
  if (condition.domains.length > 0 && !condition.domains.some((domain) => isDomainMatch(hostname, domain))) {
    return false;
  }
  if (condition.excludedDomains.some((domain) => isDomainMatch(hostname, domain))) {
    return false;
  }
  if (condition.urlPattern && condition.urlPattern.value.trim() && !matchesUrlPattern(url.href, condition.urlPattern)) {
    return false;
  }
  return true;
};

/**
 * 页面域名是否命中条件（不看路径，用于识别"接口域规则"）
 * @param {URL} url - 页面 URL
 * @param {RuleCondition} condition - 匹配条件
 * @returns {boolean} 域名是否命中
 */
const pageDomainMatches = (url: URL, condition: RuleCondition): boolean =>
  (condition.domains.length === 0 ||
    condition.domains.some((domain) => isDomainMatch(url.hostname, domain))) &&
  !condition.excludedDomains.some((domain) => isDomainMatch(url.hostname, domain));

/** 规则组对当前页的命中类型 */
export type HitType = 'page' | 'api' | 'none';

/** 单个规则组的命中结果 */
export interface RuleGroupHit {
  groupId: string;
  groupName: string;
  hitType: HitType;
}

/** 页面级生效状态 */
export interface PageStatus {
  groups: RuleGroupHit[];
  /** 页面域名命中数（badge 与"本页生效"展示） */
  matchedCount: number;
  /** 接口域规则数（作用于本页发出的 XHR，取决于本页请求） */
  apiCount: number;
}

/**
 * 计算标签页 URL 在指定 Profile 下的生效状态
 *
 * page = 页面域名命中；api = 条件指向其他域名（页面发出的请求若打到该域则携带）；
 * none = 不命中本页
 * @param {URL} url - 标签页 URL
 * @param {Profile} profile - 当前 Profile
 * @returns {PageStatus} 页面级生效状态
 */
export const computePageStatus = (url: URL, profile: Profile): PageStatus => {
  const groups = profile.ruleGroups
    .filter((group) => isGroupEnabled(group) && group.headers.some((header) => header.name.trim()))
    .map((group) => {
      const { condition: merged, dead } = mergeConditions(profile.baseCondition, group.condition, group.mode);
      let hitType: HitType = 'none';
      if (!dead && matchesCondition(url, merged)) {
        hitType = 'page';
      } else if (merged.domains.length > 0 && !pageDomainMatches(url, merged)) {
        hitType = 'api';
      }
      return { groupId: group.id, groupName: group.name, hitType };
    });
  return {
    groups,
    matchedCount: groups.filter((group) => group.hitType === 'page').length,
    apiCount: groups.filter((group) => group.hitType === 'api').length
  };
};
