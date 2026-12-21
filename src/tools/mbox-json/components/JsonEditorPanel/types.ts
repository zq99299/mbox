// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * JsonEditorPanel 组件类型定义
 * 定义 JSON 编辑器面板组件的 Props、Emits 和 Expose 接口
 */

/**
 * JSON 编辑器面板 Props 接口
 */
export interface JsonEditorPanelProps {
  /**
   * JSON 输入内容（v-model）
   * 外部设置此值会触发组件内部重新解析和渲染
   * 用于：初始数据加载、历史记录恢复、智能模式 JSON 传入
   */
  modelValue: string;

  /**
   * 记录名称
   * 显示在状态栏的 EditableLabel 中
   * 标准模式：默认"未命名记录"，用户可编辑
   * 智能模式：从日志键名提取（如"请求"、"用户上下文"），用户也可编辑
   */
  name: string;

  /**
   * 面板唯一标识
   * 标准模式：不传或传 'standard'
   * 智能模式：传序号索引，用于生成动态 DOM ID 避免冲突
   */
  panelId?: string;

  /**
   * 是否显示左侧输入面板
   * 标准模式：true（默认），显示完整的输入+输出分割视图
   * 智能模式：true，同样显示完整视图（用户可能需要编辑提取出的 JSON）
   */
  showInputPanel?: boolean;

  /**
   * 是否自动格式化
   * 标准模式：true（默认），输入后自动格式化
   * 智能模式：true，从日志提取的 JSON 自动格式化展示
   */
  autoFormat?: boolean;

  /**
   * 是否自动去转义
   * 从 jsonStore.settings.autoUnescape 读取
   * 也可由外部覆盖（如智能模式下提取的 JSON 已经是去转义后的）
   */
  autoUnescape?: boolean;

  /**
   * 紧凑模式
   * 用于嵌入场景（如智能模式），去掉内部 padding，降低最小高度
   * 标准模式：不传或 false（默认）
   * 智能模式：true
   */
  compact?: boolean;
}

/**
 * JSON 编辑器面板 Emits 接口
 */
export interface JsonEditorPanelEmits {
  /**
   * JSON 输入内容变更
   * 用户编辑、格式化、压缩等操作后触发
   */
  (e: 'update:modelValue', value: string): void;

  /**
   * 记录名称变更
   * 用户在状态栏编辑名称后触发
   */
  (e: 'update:name', value: string): void;
}

/**
 * JSON 编辑器面板 Expose 接口
 * 暴露给父组件的方法
 */
export interface JsonEditorPanelExposed {
  /**
   * 从历史记录恢复数据
   * 父组件的 HistoryPanel 触发恢复时调用此方法
   * 同时设置 contentHash 和 name 以保持历史记录联动
   *
   * @param data - 恢复的 JSON 数据
   * @param contentHash - 数据的内容哈希（用于历史记录关联）
   * @param name - 记录名称
   */
  restoreFromHistory: (data: string, contentHash: string, name: string) => void;

  /**
   * 获取当前内容哈希
   * 用于父组件判断当前面板关联的历史记录
   */
  getContentHash: () => string | null;

  /**
   * 清空数据
   * 重置 jsonInput、parsedData、名称等
   */
  clearData: () => void;
}
