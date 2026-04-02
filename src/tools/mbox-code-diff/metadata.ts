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
  description: '并排对比差异，高亮变化',
  version: '1.0.1',
  changelogs: [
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
