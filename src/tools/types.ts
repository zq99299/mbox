/**
 * 工具元数据类型定义
 * 所有工具共用的类型接口
 */

/**
 * 更新日志项
 * 定义单个版本的更新内容
 */
export interface ChangelogItem {
  /**
   * 版本号
   */
  version: string;
  /**
   * 发布日期
   */
  date: string;
  /**
   * 新增功能列表
   */
  features: string[];
  /**
   * 修复问题列表
   */
  fixes: string[];
}

/**
 * 工具元数据
 * 定义工具的完整信息
 */
export interface ToolMetadata {
  /**
   * 工具唯一标识
   */
  id: string;
  /**
   * 工具名称
   */
  name: string;
  /**
   * 工具图标
   */
  icon: string;
  /**
   * 工具页面路径
   */
  path: string;
  /**
   * 工具描述
   */
  description: string;
  /**
   * 当前版本号
   */
  version: string;
  /**
   * 更新日志列表
   */
  changelogs: ChangelogItem[];
}
