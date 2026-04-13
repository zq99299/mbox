/**
 * RichToast 类型定义
 *
 * 定义富文本 Toast 组件的类型接口
 *
 * @module components/RichToast/types
 */

/**
 * RichToast 类型枚举
 * @description 支持 success、error、info、warning 四种类型
 */
export type RichToastType = 'success' | 'error' | 'info' | 'warning';

/**
 * RichToast 操作按钮配置
 */
export interface RichToastAction {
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
 * RichToast 配置接口
 * @description 定义富文本 Toast 的完整数据结构
 */
export interface RichToastConfig {
  /**
   * Toast 唯一标识
   */
  id: number;
  /**
   * Toast 类型
   * @description success、error、info、warning
   */
  type: RichToastType;
  /**
   * 标题
   * @description 如 "格式化失败"、"操作成功"
   */
  title: string;
  /**
   * 主要信息
   * @description 核心消息内容
   */
  message: string;
  /**
   * 位置信息（可选）
   * @description 如 "第 15 行，第 8 列"
   */
  location?: string;
  /**
   * 代码片段（可选）
   * @description 纯文本代码片段，会自动高亮显示
   */
  codeSnippet?: string;
  /**
   * HTML 内容（可选）
   * @description 用于复杂内容展示，注意 XSS 安全
   */
  htmlContent?: string;
  /**
   * 提示信息（可选）
   * @description 额外的提示或建议
   */
  hint?: string;
  /**
   * 错误行号（可选）
   * @description 用于代码片段高亮和定位
   */
  errorLine?: number;
  /**
   * 错误列号（可选）
   * @description 用于代码片段指示符定位
   */
  errorColumn?: number;
  /**
   * 操作按钮（可选）
   */
  action?: RichToastAction;
  /**
   * 自动关闭时间（毫秒）
   * @description 0 表示不自动关闭
   */
  duration: number;
  /**
   * 是否暂停
   * @description 鼠标悬停时为 true，进度条动画暂停
   */
  paused: boolean;
}

/**
 * RichToast 显示参数
 * @description 调用 showRichToast 时使用的参数
 */
export interface ShowRichToastParams {
  /**
   * Toast 类型
   * @default 'info'
   */
  type?: RichToastType;
  /**
   * 标题
   */
  title: string;
  /**
   * 主要信息
   */
  message: string;
  /**
   * 位置信息（可选）
   */
  location?: string;
  /**
   * 代码片段（可选）
   */
  codeSnippet?: string;
  /**
   * HTML 内容（可选）
   */
  htmlContent?: string;
  /**
   * 提示信息（可选）
   */
  hint?: string;
  /**
   * 错误行号（可选）
   */
  errorLine?: number;
  /**
   * 错误列号（可选）
   */
  errorColumn?: number;
  /**
   * 操作按钮（可选）
   */
  action?: RichToastAction;
  /**
   * 自动关闭时间（毫秒）
   * @default 5000
   */
  duration?: number;
}

/**
 * RichToast 类型配置
 * @description 不同类型的图标和颜色配置
 */
export interface RichToastTypeConfig {
  /**
   * 类型名称
   */
  type: RichToastType;
  /**
   * 显示图标
   */
  icon: string;
  /**
   * CSS 类名
   */
  className: string;
  /**
   * 进度条颜色 CSS 变量
   */
  progressColor: string;
}

/**
 * RichToast 类型配置映射
 */
export const RICH_TOAST_TYPE_CONFIGS: Record<RichToastType, RichToastTypeConfig> = {
  success: {
    type: 'success',
    icon: '✅',
    className: 'rich-toast-success',
    progressColor: 'var(--success)',
  },
  error: {
    type: 'error',
    icon: '❌',
    className: 'rich-toast-error',
    progressColor: 'var(--danger)',
  },
  info: {
    type: 'info',
    icon: 'ℹ️',
    className: 'rich-toast-info',
    progressColor: 'var(--info)',
  },
  warning: {
    type: 'warning',
    icon: '⚠️',
    className: 'rich-toast-warning',
    progressColor: 'var(--warning)',
  },
};
