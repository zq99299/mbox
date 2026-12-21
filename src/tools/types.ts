// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 工具元数据类型定义
 * 所有工具共用的类型接口
 */

/**
 * 更新日志项
 * 定义单个版本的更新内容
 */
export interface ChangelogItem {
  /**
   * 版本号
   */
  version: string;
  /**
   * 发布日期
   */
  date: string;
  /**
   * 新增功能列表
   */
  features: string[];
  /**
   * 问题修复列表
   */
  fixes: string[];
  /**
   * 改进优化列表
   * @description 性能优化、UI 改进、代码重构等
   */
  improvements?: string[];
  /**
   * 变更列表
   * @description 可能影响向后兼容性的变更
   */
  changes?: string[];
  /**
   * 弃用功能列表
   * @description 即将移除的功能
   */
  deprecations?: string[];
  /**
   * 移除功能列表
   * @description 已移除的功能
   */
  removals?: string[];
  /**
   * 安全更新列表
   * @description 安全相关的修复和改进
   */
  security?: string[];
}

/**
 * 工具元数据
 * 定义工具的完整信息
 */
export interface ToolMetadata {
  /**
   * 工具唯一标识
   */
  id: string;
  /**
   * 工具名称
   */
  name: string;
  /**
   * 工具图标
   */
  icon: string;
  /**
   * 工具页面路径
   */
  path: string;
  /**
   * 工具描述
   */
  description: string;
  /**
   * 当前版本号
   */
  version: string;
  /**
   * 更新日志列表
   */
  changelogs: ChangelogItem[];
}
