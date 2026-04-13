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
   * @description 核心错误消息
   */
  message: string;
  /**
   * 位置信息（可选）
   * @description 如 "第 15 行，第 8 列"
   */
  location?: string;
  /**
   * 完整代码（可选）
   * @description 传入完整代码时，组件会自动提取错误附近的代码片段
   */
  fullCode?: string;
  /**
   * 代码片段（可选）
   * @description 已提取的代码片段，与 fullCode 二选一
   */
  codeSnippet?: string;
  /**
   * 错误行号（可选）
   * @description 用于代码片段高亮和定位
   * - 如果传入 fullCode，这是相对于完整代码的行号
   * - 如果传入 codeSnippet，这是相对于代码片段的行号
   */
  errorLine?: number;
  /**
   * 错误列号（可选）
   * @description 用于代码片段指示符定位
   */
  errorColumn?: number;
  /**
   * 代码片段起始行号（可选）
   * @description 当传入 codeSnippet 时，指定代码片段在原始文件中的起始行号
   * @default 1
   */
  snippetStartLine?: number;
  /**
   * 提取上下文行数（可选）
   * @description 当传入 fullCode 时，提取错误行前后各多少行
   * @default 5
   */
  contextLines?: number;
  /**
   * 提示信息（可选）
   * @description 额外的提示或建议
   */
  hint?: string;
  /**
   * 操作按钮（可选）
   * @description 如 "跳转到错误位置"
   */
  action?: CodeErrorAction;
}

/**
 * 字符位置信息（内部使用）
 * @description 用于单行长代码的位置信息显示
 */
export interface CharPosition {
  /**
   * 错误字符位置
   */
  error: number;
  /**
   * 总字符数
   */
  total: number;
}

/**
 * 显示代码片段信息（内部使用）
 * @description 组件内部处理后的代码片段信息
 */
export interface DisplaySnippet {
  /**
   * 代码片段内容
   */
  code: string;
  /**
   * 起始行号
   */
  startLine: number;
  /**
   * 错误行号
   */
  errorLine: number;
  /**
   * 错误列号（可能被重新计算）
   */
  errorColumn?: number;
  /**
   * 是否为单行长代码
   */
  isLongLine: boolean;
  /**
   * 字符位置信息（仅单行长代码使用）
   */
  charPosition?: CharPosition;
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
