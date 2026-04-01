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
  editableTrigger: 'click' | 'dblclick';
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
  editableTrigger: 'click' | 'dblclick';
}

/**
 * 排序方式类型
 */
export type SortOrder = 'default' | 'asc' | 'desc';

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
