// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Tooltip 组件类型定义
 */

/**
 * 提示方向
 */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * Tooltip 组件 Props 接口
 */
export interface TooltipProps {
  /**
   * 提示内容（纯文本，可被 #content slot 覆盖）
   */
  content?: string;
  /**
   * 提示方向，默认 top
   */
  placement?: TooltipPlacement;
  /**
   * 延迟显示时间（ms），默认 200
   */
  delay?: number;
  /**
   * 触发图标，传入字符串则渲染为图标触发器（如 "ℹ️"、"❓"）
   * 不传则使用包裹模式。也可通过 #icon slot 自定义
   */
  icon?: string;
  /**
   * 提示框自定义 class
   */
  contentClass?: string;
  /**
   * 提示框自定义 style
   */
  contentStyle?: Record<string, string>;
}
