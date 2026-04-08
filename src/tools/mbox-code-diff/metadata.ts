/**
 * 代码对比工具元数据
 * 定义工具的基本信息和版本更新日志
 */

import type { ToolMetadata } from '../types';

/**
 * 代码对比工具元数据
 */
export const metadata: ToolMetadata = {
  id: 'mbox-code-diff',
  name: '代码对比',
  icon: '⇄',
  path: 'pages/tools/mbox-code-diff.html',
  description: '代码对比 · 语法高亮 · 多语言支持',
  version: '2.0.1-beta',
  changelogs: [
    {
      version: '2.0.1-beta',
      date: '2026-04-08',
      features: [
        '核心重构：核心 diff 组件变更',
        '新增 示例数据功能，内置 15+ 语言示例代码',
        '新增 语言选择菜单，支持搜索和分组显示',
        '新增 设置面板，可配置字体大小、行号、自动换行等',
        '支持 代码格式化功能',
        '新增 70+ 语言语法高亮'
      ],
      improvements: [
        '优化顶部工具栏UI、支持自定义名称'
      ],
      fixes: []
    },
    {
      version: '1.0.1',
      date: '2026-04-02',
      features: [
        '增加 更新日志 功能',
      ],
      improvements: [
        '优化 Toast 通知，体验更好',
      ],
      fixes: []
    },
    {
      version: '1.0.0',
      date: '2026-04-01',
      features: [
        '首次发布：代码对比功能',
        '支持行级差异高亮'
      ],
      fixes: []
    }
  ]
};
