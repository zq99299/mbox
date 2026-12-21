// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 按钮配置接口
 * 定义按钮的数据结构
 */
export interface ButtonConfig {
  /**
   * 按钮唯一标识（可选）
   */
  id?: string;
  /**
   * 按钮图标（可选）
   */
  icon?: string;
  /**
   * 按钮标签文本（可选）
   */
  label?: string;
  /**
   * 按钮标题（用于 tooltip）
   */
  title?: string;
  /**
   * 按钮自定义类名（可选）
   */
  className?: string;
  /**
   * 按钮点击回调函数（可选）
   */
  action?: () => void;
}
