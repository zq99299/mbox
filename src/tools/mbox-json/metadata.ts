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
  version: '1.0.3',
  changelogs: [
    {
      version: '1.0.3',
      date: '2026-04-14',
      features: [
        '格式化功能焕新'
      ],
      improvements: [
        '格式化功能完全重构，现在看到格式化失败的时候，能更加方便快速的知道是哪里的问题，支持：',
        '  - 一键定位错误行功能',
        '  - 代码定位示意图',
        '  - 错误简短简述',
        '  - 修复建议',
        '  - 查看原始错误信息'
      ],
      fixes: []
    },
    {
      version: '1.0.2',
      date: '2026-04-11',
      features: [
        '新增多级折叠/展开功能'
      ],
      improvements: [
        '优化原来的当前节点操作栏'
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
