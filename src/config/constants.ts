// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 公共常量配置
 *
 * 集中管理项目中的公共常量，如外部链接等
 * 修改时只需更新此文件，无需同步多处
 */

/**
 * 用户指南：仓库内的 Markdown 文档
 *
 * 随代码一起维护，发版即更新；飞书版见 FEISHU_GUIDE_URL
 */
export const USER_GUIDE_URL =
  'https://github.com/zq99299/mbox/blob/main/docs/%E7%94%A8%E6%88%B7%E6%8C%87%E5%8D%97/README.md'

/**
 * 更新日志：GitHub Releases
 *
 * 每次发版由 release-please 自动生成，包含变更说明和 crx 安装包
 */
export const UPDATE_URL = 'https://github.com/zq99299/mbox/releases'

/**
 * 飞书版用户指南
 *
 * 内容更完整、带截图，适合阅读长文档；仓库版为准
 */
export const FEISHU_GUIDE_URL = 'https://my.feishu.cn/wiki/B2ycwmaTnikqp0kp4uOcoawYnId'

export const EXTENSION_VERSION = chrome.runtime.getManifest().version