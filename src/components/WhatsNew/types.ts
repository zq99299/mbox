// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * WhatsNew 组件类型定义
 * 定义更新日志弹窗组件的 Props 类型
 */

import type { ToolMetadata } from '../../tools/types';

/**
 * WhatsNew 组件 Props
 */
export interface WhatsNewProps {
  /**
   * 工具完整元数据
   */
  toolMetadata: ToolMetadata;
}
