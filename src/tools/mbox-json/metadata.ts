/**
 * JSON 格式化工具元数据
 * 定义工具的基本信息和版本更新日志
 */

import type { ToolMetadata } from '../types';

/**
 * JSON 格式化工具元数据
 */
export const metadata: ToolMetadata = {
  id: 'mbox-json',
  name: 'JSON 格式化',
  icon: '{ }',
  path: 'pages/tools/mbox-json.html',
  description: '格式化、压缩、树形视图、深色模式',
  version: '1.0.2',
  changelogs: [
    {
      version: '1.0.2',
      date: '2026-04-11',
      features: [
        '新增多级折叠/展开功能',
        '  - 支持展开/折叠第1级、第2级、第3级',
        '  - 支持展开所有、折叠所有',
        '节点操作按钮组重构',
        '  - 复制字段、复制值、折叠/展开、更多操作',
        '  - 折叠/展开菜单支持 hover 触发'
      ],
      improvements: [
        '新增 DropdownMenu 下拉菜单组件',
        '  - 支持点击和悬停两种触发方式',
        '  - 智能定位，自动右对齐',
        '  - 支持分隔线和危险操作样式'
      ],
      fixes: []
    },
    {
      version: '1.0.1',
      date: '2026-04-02',
      features: [
        '新增历史记录与收藏系统',
        '  - 1. 滚动历史记录：自动记录最近格式化的 JSON（智能去重，最多 30 条）',
        '  - 2. 收藏记录：主动收藏重要数据并命名（最多 50 条）',
        '增加更新日志功能'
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
        '首次发布：JSON 格式化与压缩',
        '支持树形视图展示',
        '支持深色模式'
      ],
      fixes: []
    }
  ]
};
