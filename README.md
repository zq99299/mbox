# mbox 我的工具箱

[![release](https://img.shields.io/github/v/release/zq99299/mbox?style=flat-square&label=release&color=2ea44f)](https://github.com/zq99299/mbox/releases) [![license](https://img.shields.io/github/license/zq99299/mbox?style=flat-square&color=2ea44f)](LICENSE) [![build](https://img.shields.io/github/actions/workflow/status/zq99299/mbox/release.yml?style=flat-square&label=build)](https://github.com/zq99299/mbox/actions/workflows/release.yml) [![manifest](https://img.shields.io/badge/manifest-v3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)](src/manifest.json)

面向开发者的浏览器扩展工具箱：JSON 格式化、代码对比、请求头改写。所有数据在本地处理，不上传服务器，断网也能用。

目前只在 Chrome 上验证过，Edge 和 Firefox 未测试，不提供支持。

## 工具与效果预览

### JSON 格式化

高性能 JSON 格式化，支持语法高亮、错误定位与修复建议、正则搜索、历史记录和收藏。

<img src="docs/效果图/JSON格式化效果图.jpg" width="820" alt="JSON 格式化工具效果图">

[使用指南](docs/用户指南/JSON格式化工具.md)

### 代码对比

并排对比两段代码的差异，支持 70+ 语言语法高亮和一键格式化。

<img src="docs/效果图/代码对比效果图.jpg" width="820" alt="代码对比工具效果图">

[使用指南](docs/用户指南/代码对比工具.md)

### 请求头工具

按「方案 > 规则组 > 规则」三层结构改写或删除请求头，改完免刷新生效，下一个请求就带上新 header。

<img src="docs/效果图/请求头工具效图.jpg" width="820" alt="请求头工具效果图">

[使用指南](docs/用户指南/请求头工具.md)

## 安装

到 [GitHub Releases](https://github.com/zq99299/mbox/releases) 下载安装包，先到 `chrome://extensions/` 打开「开发者模式」，然后按顺序试，成功就停：

1. **`mbox-x.y.z.crx`**：拖进扩展页面，装上且卡片开关**能打开**就结束
2. **`mbox-x.y.z.zip`**：crx 开关是灰的（Chrome 提示「未列在应用商店中」）就拖 zip；Chrome 会把内容复制到自己的目录，原 zip 可删
3. **解压后「加载已解压的扩展程序」**：前两步都不行时，解压到固定文件夹再加载

- 能不能装 crx 跟 Chrome 版本没有稳定规律：实测家里 Chrome 159 正常、公司 Chrome 157 被拦，所以别按版本号赌，按上面顺序试
- 只有第 3 种方式要留着那个文件夹（不能删、不能移动）；拖 zip 安装由 Chrome 自己接管
- 三种方式装出来扩展 ID 相同（`manifest.json` 里固定了公钥），数据和设置互通

> Assets 里的 `Source code (zip)` 和 `Source code (tar.gz)` 是 GitHub 自动附带的源码快照，安装用不到。

更新时按当初安装的方式覆盖，**不要卸载重装**（会清空历史记录和设置）：crx/zip 直接把新包拖进去覆盖；解压方式则是覆盖文件夹内容后回扩展页面点「重新加载」。详见 [安装与更新](docs/用户指南/安装与更新.md)。

## 用户指南

- [安装与更新](docs/用户指南/安装与更新.md) — 下载、安装、更新与常见问题
- [JSON 格式化工具](docs/用户指南/JSON格式化工具.md) — 功能介绍、操作指南
- [代码对比工具](docs/用户指南/代码对比工具.md) — 功能介绍、操作指南
- [请求头工具](docs/用户指南/请求头工具.md) — 三层结构、条件匹配、命中监测

## 开发

技术栈：Vue 3 + TypeScript + Sass，构建用 Extension.js（Chrome Extension Manifest V3）。

```bash
npm install
npm run dev      # 开发模式，改代码自动重编译
npm run build    # 生产构建，输出到 dist/
```

- [快速开始](docs/快速开始.md) — 环境要求、加载扩展、常用命令、构建与打包
- [开发规范](docs/指南/) — Vue、TypeScript、CSS、测试、Git 提交等规范
- [工具文档](docs/工具文档/) — 各工具的实现文档
- [组件文档](docs/组件文档/) — 通用组件说明
- [文档总览](docs/README.md) — 全部文档索引

## 贡献

欢迎提交 Issue 和 Pull Request，提交信息请遵循 [Git 提交规范](docs/指南/Git提交规范.md)。

## 许可证

本项目采用 [GNU Affero 通用公共许可证 v3.0](LICENSE)（AGPL-3.0-only）授权。

你可以自由使用、修改和分发本项目。约束只有一条：把修改后的版本对外分发，或把它作为网络服务提供给用户时，必须同样以 AGPL-3.0 开放完整源码并保留版权声明。

Copyright (c) 2026 mrcode