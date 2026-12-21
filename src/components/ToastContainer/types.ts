// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Toast 类型枚举
 * 定义 Toast 的两种类型
 */
export type ToastType = 'success' | 'error';

/**
 * Toast 配置接口
 * 定义 Toast 的数据结构
 */
export interface ToastConfig {
  /**
   * Toast 唯一标识
   */
  id: number;
  /**
   * Toast 消息内容
   */
  message: string;
  /**
   * Toast 类型
   */
  type: ToastType;
  /**
   * 自动关闭时间（毫秒）
   */
  duration: number;
  /**
   * 是否暂停
   * @description 鼠标悬停时为 true，进度条动画暂停
   */
  paused: boolean;
}
