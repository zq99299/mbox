// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * CodeErrorPanel 类型定义
 *
 * 定义代码错误面板组件的类型接口
 *
 * @module components/CodeErrorPanel/types
 */

/**
 * CodeErrorPanel 操作按钮配置
 */
export interface CodeErrorAction {
  /**
   * 按钮显示文本
   */
  label: string;
  /**
   * 点击回调函数
   */
  onClick: () => void;
}

/**
 * CodeErrorPanel 配置接口
 * @description 定义代码错误面板的完整数据结构
 */
export interface CodeErrorConfig {
  /**
   * 错误标题
   * @description 如 "格式化失败"、"语法错误"
   */
  title: string;
  /**
   * 错误信息
   * @description 简短的错误描述，如："语法错误"、"意外的符号"、"缺少必要的元素"
   */
  message: string;
  /**
   * 错误行号（可选）
   * @description 错误在代码中的行号（从 1 开始）
   */
  errorLine?: number;
  /**
   * 错误列号（可选）
   * @description 错误在代码中的列号（从 1 开始）
   */
  errorColumn?: number;
  /**
   * 代码定位示意图（可选）
   * @description 已经格式化好的代码片段，包含行号、错误标记等
   */
  codeSnippet?: string;
  /**
   * 修复建议（可选）
   * @description 针对当前错误的具体修复建议
   */
  suggestion?: string;
  /**
   * 原始错误信息（可选）
   * @description 格式化工具返回的原始错误信息，可能包含大量细节
   */
  rawError?: string;
  /**
   * 操作按钮（可选）
   * @description 如 "跳转到错误位置"
   */
  action?: CodeErrorAction;
}

/**
 * 面板位置接口
 */
export interface PanelPosition {
  /**
   * X 坐标（像素）
   */
  x: number;
  /**
   * Y 坐标（像素）
   */
  y: number;
}

/**
 * 面板位置预设
 * @description 预定义的面板初始位置
 */
export type PanelPositionPreset =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center';

/**
 * 面板初始位置配置
 * @description 支持预设位置或精确坐标
 */
export type PanelInitialPosition = PanelPositionPreset | PanelPosition;
