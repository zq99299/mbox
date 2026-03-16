# mbox - 我的工具箱

一款功能强大的谷歌浏览器插件工具箱，提供JSON格式化、JSON对比等实用工具，专为开发者打造。

mbox 是 my box 的缩写，是我的工具箱的意思。也是 mrcode.cn 域名的首字母 m

## 功能特性

- **JSON格式化工具**：高性能JSON格式化，支持语法高亮和错误检测
- **JSON对比工具**：智能对比JSON数据，高亮显示差异
- **可扩展架构**：易于添加新工具模块
- **响应式设计**：适配不同屏幕尺寸
- **离线使用**：无需网络连接
- **性能优化**：使用Web Worker处理大型数据

## 目录结构

```
mbox/
├── assets/            # 静态资源
│   ├── css/           # 样式文件
│   └── icons/         # 插件图标
├── background/        # 后台服务
├── options/           # 插件设置页
├── popup/             # 插件弹窗
├── tools/             # 工具模块
│   ├── mbox-json/                   # JSON格式化工具
│   ├── mbox-json-compare/           # JSON对比工具
│   └── mbox-tools-manager.js        # 工具管理器
└── manifest.json      # 插件配置文件
```

## 开发环境搭建

1. **克隆项目**：
   ```bash
   git clone <项目地址>
   cd mbox
   ```

2. **文件结构**：
   - 按照上述目录结构组织文件
   - 确保 `manifest.json` 配置正确

3. **添加到Chrome浏览器**：
   - 打开Chrome浏览器，进入扩展管理页面：`chrome://extensions/`
   - 启用右上角的"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择 `mbox` 目录
   - 插件会成功加载到Chrome中

## 测试和调试

### 热加载特性

Chrome扩展开发具有热加载特性：
- **修改HTML/CSS/JavaScript文件**：保存后，Chrome会自动检测并更新扩展
- **无需重新加载**：直接修改源码后，刷新插件页面即可看到变化
- **方便调试**：可以使用Chrome开发者工具进行调试

### 测试步骤

1. **基本功能测试**：
   - 点击浏览器工具栏中的mbox图标
   - 测试各个工具的基本功能
   - 验证JSON格式化和对比功能是否正常

2. **性能测试**：
   - 测试大型JSON数据的处理性能
   - 验证Web Worker是否正常工作

3. **响应式测试**：
   - 在不同屏幕尺寸下测试插件界面
   - 验证响应式设计是否正常

4. **离线测试**：
   - 断开网络连接
   - 测试插件是否能正常工作

## 添加新工具

按照以下步骤添加新工具：

1. **创建工具目录**：
   ```bash
   mkdir -p tools/mbox-<tool-name>
   ```

2. **创建工具文件**：
   - `index.html`：工具界面
   - `index.css`：工具样式
   - `index.js`：工具逻辑

3. **注册工具**：
   在 `tools/mbox-tools-manager.js` 中添加工具注册：
   ```javascript
   this.registerTool({
     id: 'mbox-<tool-name>',
     name: '<工具名称>',
     path: 'tools/mbox-<tool-name>/index.html',
     description: '<工具描述>'
   });
   ```

4. **测试工具**：
   - 保存文件后，刷新插件弹窗
   - 新工具会自动显示在工具列表中

## 注意事项

1. **图标文件**：
   - 插件图标文件位于 `assets/icons/` 目录
   - 建议提供16x16、48x48和128x128尺寸的图标

2. **权限配置**：
   - 如需添加新权限，在 `manifest.json` 中配置
   - 遵循Chrome扩展权限最佳实践

3. **性能优化**：
   - 对于处理大型数据的工具，建议使用Web Worker
   - 优化DOM操作，避免页面卡顿

4. **用户体验**：
   - 保持界面风格与现有工具一致
   - 提供清晰的错误提示和用户反馈

## 发布准备

1. **测试验证**：
   - 确保所有功能正常工作
   - 测试不同Chrome版本的兼容性

2. **打包扩展**：
   - 在Chrome扩展管理页面点击"打包扩展程序"
   - 选择 `mbox` 目录
   - 生成CRX文件

3. **发布到Chrome Web Store**：
   - 登录Chrome Web Store开发者账号
   - 上传扩展包
   - 填写扩展信息并提交审核

## 技术栈

- **前端**：原生 HTML5, 现代 CSS (CSS Variables), Vanilla JavaScript (ES6+)
- **Chrome扩展API**：manifest v3
- **性能优化**：Web Worker
- **响应式设计**：CSS媒体查询
- **动画**：Animate.css CDN
- **图标**：内联 SVG (Heroicons 风格)
- **存储**：Chrome Storage API (用于主题偏好设置)

## 技术选型说明

### 设计理念
- **轻量优先**：不使用 React/Vue 或构建工具，保持扩展体积小、加载速度快
- **现代技术**：使用原生 HTML5、CSS Variables 和 ES6+ JavaScript
- **用户体验**：极简工具风格，专注于功能和性能

### 主题切换功能
- **支持模式**：内置浅色和深色主题
- **切换方式**：
  1. 点击插件弹窗中的主题切换按钮
  2. 点击工具页面右上角的主题切换按钮
- **持久化**：主题设置会自动保存，下次打开时保持上次选择的主题
- **同步**：主题切换在所有工具页面同步生效

### 动画效果
- 使用 Animate.css CDN 提供流畅的动画效果
- 应用于错误提示、成功提示等交互元素

### 图标系统
- 使用内联 SVG 图标，参考 Heroicons 风格
- 确保图标在不同主题下显示正常
- 减少外部资源依赖，提高加载速度

## 贡献

欢迎贡献代码和功能建议！请按照以下步骤：

1. Fork本项目
2. 创建功能分支
3. 提交修改
4. 发起Pull Request

## 许可证

MIT License