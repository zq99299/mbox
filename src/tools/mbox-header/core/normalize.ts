// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 归一化工具
 *
 * 处理用户输入的域名 / header 名，保证存储与匹配口径一致
 *
 * @module tools/mbox-header/core/normalize
 */

/** 合法域名的宽松校验（字母数字与连字符段，点分隔） */
const DOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;

/**
 * 归一化用户输入的域名
 *
 * 去协议 / 路径 / 端口，转小写；`*.example.com` 与 `example.com` 等价
 * （DNR requestDomains 天然含子域）。非法输入返回空串
 * @param {string} input - 用户输入
 * @returns {string} 归一化域名，非法输入返回空串
 */
export const normalizeDomain = (input: string): string => {
  let value = input.trim().toLowerCase();
  value = value.replace(/^[a-z]+:\/\//, '');
  value = value.split('/')[0].split(':')[0];
  value = value.replace(/^\*\./, '').replace(/^\./, '');
  return DOMAIN_RE.test(value) ? value : '';
};

/**
 * 域名是否匹配（精确或子域）
 * @param {string} hostname - 请求主机名
 * @param {string} domain - 条件域名
 * @returns {boolean} 是否匹配
 */
export const isDomainMatch = (hostname: string, domain: string): boolean =>
  hostname === domain || hostname.endsWith(`.${domain}`);

/**
 * header 名归一化（用于比较与去重，展示保留用户输入）
 * @param {string} name - header 名
 * @returns {string} 归一化结果（小写、去首尾空白）
 */
export const normalizeHeaderName = (name: string): string => name.trim().toLowerCase();
