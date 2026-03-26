/**
 * Popup 状态管理 Store
 *
 * 管理 Popup 弹窗的状态，包括工具列表和工具操作
 * 主题状态由 themeStore 管理，此 Store 不重复管理
 *
 * @module stores/popupStore
 */

import { defineStore } from 'pinia';
import { ref } from 'vue';

/**
 * 工具配置接口
 * 定义工具卡片的数据结构
 */
interface ToolConfig {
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
   * 是否即将发布（可选，默认 false）
   */
  comingSoon?: boolean;
}

/**
 * Popup Store 状态接口
 */
interface PopupState {
  /**
   * 工具列表
   */
  tools: ToolConfig[];
}

/**
 * Popup Store
 *
 * 管理 Popup 弹窗的状态，提供工具打开功能
 * 主题状态由 themeStore 管理，此 Store 不重复管理
 *
 * @example
 * ```typescript
 * import { usePopupStore } from '@/stores/popupStore';
 *
 * const popupStore = usePopupStore();
 *
 * // 获取工具列表
 * console.log(popupStore.tools);
 *
 * // 打开工具
 * popupStore.openTool({ id: 'mbox-json', name: 'JSON 格式化', ... });
 * ```
 */
export const usePopupStore = defineStore('popup', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * 工具列表配置
   * @default 默认工具列表
   */
  const tools = ref<ToolConfig[]>([
    {
      id: 'mbox-json',
      name: 'JSON 格式化',
      icon: '{ }',
      path: 'pages/tools/mbox-json.html',
      description: '格式化、压缩、树形视图、深色模式'
    },
    {
      id: 'mbox-code-diff',
      name: 'JSON 对比',
      icon: '⇄',
      path: 'pages/tools/mbox-code-diff.html',
      description: '并排对比差异，高亮变化',
      comingSoon: false
    }
  ]);

  // ====================================
  // 操作方法
  // ====================================

  /**
   * 打开工具页面
   *
   * 在新的浏览器标签页中打开指定工具
   *
   * @param tool - 工具配置对象
   *
   * @example
   * ```typescript
   * const popupStore = usePopupStore();
   * popupStore.openTool({
   *   id: 'mbox-json',
   *   name: 'JSON 格式化',
   *   path: 'pages/tools/mbox-json.html',
   *   description: '格式化、压缩、树形视图、深色模式'
   * });
   * ```
   */
  const openTool = (tool: ToolConfig): void => {
    chrome.tabs.create({
      url: chrome.runtime.getURL(tool.path)
    });
  };

  // ====================================
  // 返回状态和方法
  // ====================================

  return {
    tools,
    openTool
  };
});
