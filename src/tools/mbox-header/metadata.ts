/**
 * 请求头工具元数据
 *
 * @module tools/mbox-header/metadata
 */

import type { ToolMetadata } from '../types';

export const metadata: ToolMetadata = {
  id: 'mbox-header',
  name: '请求头工具',
  icon: '⇉',
  path: 'pages/tools/mbox-header.html',
  description: '拦截请求 · 修改请求头 · 免刷新生效',
  version: '1.0.0',
  changelogs: [
    {
      version: '1.0.0',
      date: '2026-11-30',
      features: [
        '首次发布：请求头修改（set / remove），修改后下一个请求即生效，无需刷新页面',
        '两层条件模型：Profile 基础条件 + 规则组自身条件，支持叠加 / 独立两种模式',
        '域名匹配（含子域）与排除域名，支持留空匹配全部域名（附警告提示）',
        '路径匹配支持通配符与正则',
        '资源类型过滤，默认仅接口请求',
        'Profile 多套配置一键切换，同一时刻仅激活一套',
        '按标签页 badge 展示当前页生效规则数',
        '侧边栏窄模式：当前页生效状态监控 + Profile 快速切换 + 一键暂停',
        'header 历史：按名称去重、最新在前、上限 50、支持中文备注'
      ],
      fixes: []
    }
  ]
};
