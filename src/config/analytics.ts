// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 百度统计配置
 *
 * 集中管理百度统计相关的配置常量
 * 修改时只需更新此文件，无需同步多处
 */

/**
 * 百度统计站点 ID
 * 从百度统计后台获取
 */
export const BAIDU_SITE_ID = '0a8fd1408bdefb7fdc42fca2a85fdb56'

/**
 * 百度统计注册域名
 * u 参数必须匹配此域名，否则数据会被丢弃
 * 仅用于构造 u 参数，不发起实际网络请求
 */
export const BAIDU_BASE_URL = 'https://mbox.mrcode.cn'

/**
 * 百度统计 hm.gif 打点 URL
 */
export const BAIDU_GIF_URL = 'https://hm.baidu.com/hm.gif'

/**
 * 百度统计协议版本
 */
export const PROTOCOL_VERSION = '1.3.2'
