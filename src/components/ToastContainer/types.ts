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
   * Toast 图标
   */
  icon: string;
}
