// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * JSON 工具类型定义
 * 定义 JSON 格式化工具相关的 TypeScript 接口
 */

/**
 * UI 设置接口
 * 定义 UI 设置的数据结构
 */
export interface UiSettings {
  /**
   * 缩进大小
   */
  indent: number;
  /**
   * 是否显示标识线
   */
  showLine: boolean;
  /**
   * 是否显示行号
   */
  showLineNumber: boolean;
  /**
   * 是否显示图标
   */
  showIcon: boolean;
  /**
   * 是否显示双引号
   */
  showDoubleQuotes: boolean;
  /**
   * 折叠时显示长度
   */
  showLength: boolean;
  /**
   * 是否可点击链接
   */
  clickableLinks: boolean;
  /**
   * 默认展开深度
   */
  deep: number;
  /**
   * 是否无限深度
   */
  deepInfinity: boolean;
  /**
   * 自动折叠阈值
   */
  collapsedNodeLength: number;
  /**
   * 是否无限折叠阈值
   */
  collapsedNodeLengthInfinity: boolean;
  /**
   * 点击括号折叠
   */
  collapsedOnClickBrackets: boolean;
  /**
   * 是否启用虚拟滚动
   */
  virtual: boolean;
  /**
   * 容器高度
   */
  height: number;
  /**
   * 节点高度
   */
  itemHeight: number;
  /**
   * 是否动态高度
   */
  dynamicHeight: boolean;
  /**
   * 智能模式面板高度
   */
  smartHeight: number;
  /**
   * 主题色
   */
  theme: 'light' | 'dark';
  /**
   * 是否自动去掉转义
   */
  autoUnescape: boolean;
  /**
   * 是否支持可编辑
   */
  editable: boolean;
  /**
   * 触发编辑时机
   */
  editableTrigger: 'click' | 'dblclick' | 'custom';
  /**
   * 默认模式
   */
  defaultMode: JsonToolMode;
  /**
   * 设置数据结构版本号，用于自动迁移
   */
  _schemaVersion: number;
}

/**
 * 模型值接口
 * 定义模型值的数据结构（用于 vue-json-pretty 组件）
 */
export interface ModelValue {
  /**
   * 缩进大小
   */
  indent: number;
  /**
   * 是否显示标识线
   */
  showLine: boolean;
  /**
   * 是否显示行号
   */
  showLineNumber: boolean;
  /**
   * 是否显示图标
   */
  showIcon: boolean;
  /**
   * 是否显示双引号
   */
  showDoubleQuotes: boolean;
  /**
   * 折叠时显示长度
   */
  showLength: boolean;
  /**
   * 是否可点击链接
   */
  clickableLinks: boolean;
  /**
   * 默认展开深度（Infinity 表示无限）
   */
  deep: number;
  /**
   * 自动折叠阈值（Infinity 表示无限）
   */
  collapsedNodeLength: number;
  /**
   * 点击括号折叠
   */
  collapsedOnClickBrackets: boolean;
  /**
   * 是否启用虚拟滚动
   */
  virtual: boolean;
  /**
   * 容器高度
   */
  height: number;
  /**
   * 节点高度
   */
  itemHeight: number;
  /**
   * 是否动态高度
   */
  dynamicHeight: boolean;
  /**
   * 智能模式面板高度
   */
  smartHeight: number;
  /**
   * 主题色
   */
  theme: 'light' | 'dark';
  /**
   * 是否自动去掉转义
   */
  autoUnescape: boolean;
  /**
   * 是否支持可编辑
   */
  editable: boolean;
  /**
   * 触发编辑时机
   */
  editableTrigger: 'click' | 'dblclick' | 'custom';
  /**
   * 默认模式
   */
  defaultMode: JsonToolMode;
}

/**
 * 排序方式类型
 */
export type SortOrder = 'default' | 'asc' | 'desc';

/**
 * JSON 工具模式类型
 */
export type JsonToolMode = 'standard' | 'smart';

/**
 * 从日志中提取的 JSON 结果接口
 */
export interface ExtractedJson {
  /**
   * 提取的 JSON 字符串
   */
  json: string;
  /**
   * 关联的键名（从 xxx=JSON 模式中提取，如"请求"、"用户上下文"）
   */
  key?: string;
  /**
   * JSON 在原文中的起始位置
   */
  startIndex: number;
  /**
   * JSON 在原文中的结束位置
   */
  endIndex: number;
}

/**
 * JSON 节点数据接口
 */
export interface JsonNode {
  /**
   * 节点路径
   */
  path: string;
  /**
   * 节点键名
   */
  key?: string;
  /**
   * 节点内容
   */
  content: unknown;
  /**
   * 节点类型
   */
  type?: string;
}

/**
 * 历史记录接口
 * 定义历史记录的数据结构
 */
export interface HistoryRecord {
  /**
   * 唯一ID（时间戳+随机数）
   */
  id: string;
  /**
   * 用户自定义名称（可选，用于重命名功能）
   */
  name?: string;
  /**
   * 完整JSON数据（保持原始数据）
   */
  data: string;
  /**
   * 预览文本（前100字符）
   */
  preview: string;
  /**
   * 内容哈希（用于去重和更新判断）
   */
  contentHash: string;
  /**
   * 首次创建时间戳
   */
  createdAt: number;
  /**
   * 最近使用时间戳
   */
  lastUsedAt: number;
  /**
   * 使用次数
   */
  useCount: number;
  /**
   * 数据大小（字节）
   */
  dataSize: number;
}

/**
 * 收藏记录接口
 * 定义收藏记录的数据结构
 */
export interface FavoriteRecord {
  /**
   * 唯一ID
   */
  id: string;
  /**
   * 用户自定义名称
   */
  name: string;
  /**
   * 完整JSON数据（保持原始数据）
   */
  data: string;
  /**
   * 预览文本
   */
  preview: string;
  /**
   * 内容哈希（用于去重和更新判断）
   */
  contentHash: string;
  /**
   * 首次收藏时间戳
   */
  createdAt: number;
  /**
   * 最近使用时间戳
   */
  lastUsedAt: number;
  /**
   * 使用次数
   */
  useCount: number;
  /**
   * 数据大小（字节）
   */
  dataSize: number;
}

