# JSON 格式化工具

JSON 格式化工具是一个高性能的 JSON 查看器和格式化工具，支持语法高亮、错误检测和多种视图模式。

## 功能特性

- **JSON 格式化** - 自动格式化 JSON 数据，提高可读性
- **语法高亮** - 支持 JSON 语法高亮显示
- **错误检测** - 实时检测 JSON 语法错误
- **多种视图** - 支持树形视图和文本视图
- **复制功能** - 一键复制格式化后的 JSON
- **主题支持** - 自动适配深色/浅色主题
- **历史记录** - 自动记录最近格式化的 JSON（智能去重，最多 30 条）
- **收藏功能** - 主动收藏重要数据并命名（最多 50 条）
- **更新日志** - 版本更新时自动弹出更新日志

## 使用方法

### 基本使用

1. 打开 JSON 格式化工具
2. 在输入框中粘贴或输入 JSON 数据
3. 工具会自动格式化并显示结果
4. 如果有语法错误，会显示错误信息

### 视图切换

- **树形视图** - 以树形结构显示 JSON，适合查看复杂结构
- **文本视图** - 以文本形式显示 JSON，适合复制和编辑

### 复制功能

点击「复制」按钮可以复制格式化后的 JSON 数据。

### 历史记录功能

点击顶部工具栏的「📚 历史」按钮，打开历史记录面板：

- **历史记录标签页**：自动记录最近格式化的 JSON 数据（智能去重，最多 30 条）
  - 显示记录预览、时间戳和数据大小
  - 支持恢复、重命名和删除操作
  - 自动保存到 `chrome.storage.local`，刷新浏览器不丢失

- **我的收藏标签页**：主动收藏重要的 JSON 数据（最多 50 条）
  - 点击 ⭐ 按钮收藏当前 JSON
  - 支持自定义命名，方便管理
  - 支持恢复、重命名和删除操作
  - 收藏前会检测重复，提供二次确认覆盖选项

### 更新日志功能

点击顶部工具栏的「📋 更新」按钮，查看版本更新日志：
- 版本更新时自动弹出更新日志
- 显示新增功能、改进优化和问题修复
- 支持查看历史版本的更新内容

## 配置选项

### 设置面板

点击顶部工具栏的「⚙️」按钮，打开设置面板：

- **缩进空格数** - 设置格式化的缩进空格数（2、4、8）
- **显示类型** - 是否显示值的类型信息
- **排序键** - 是否对对象的键进行排序

## 示例

### 输入示例

```json
{"name":"John","age":30,"city":"New York"}
```

### 格式化输出

```json
{
  "name": "John",
  "age": 30,
  "city": "New York"
}
```

### 复杂示例

```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "roles": ["admin", "user"]
  },
  "settings": {
    "theme": "dark",
    "notifications": true
  }
}
```

## 技术实现

JSON 格式化工具基于开源项目 [vue-json-pretty](https://github.com/leezng/vue-json-pretty) 实现。

### 主要组件

- **JsonFormatApp.vue** - 主应用组件（使用组合式 API）
- **SettingsPanel.vue** - 设置面板组件（使用组合式 API）

### 工具目录结构

```
src/tools/mbox-json/
├── JsonFormatApp.vue      # 主应用组件
├── HistoryPanel.vue       # 历史记录面板组件
├── SettingsPanel.vue      # 设置面板组件
├── types.ts               # 共享类型定义
├── metadata.ts            # 工具元数据和更新日志
├── utils/
│   └── settingsConverter.ts  # 设置转换工具
├── JsonFormatApp.scss     # 主应用样式
├── HistoryPanel.scss      # 历史记录面板样式
├── SettingsPanel.scss     # 设置面板样式
└── scripts.ts             # 工具入口脚本
```

### 组件引入方式

```vue
<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import VueJsonPretty from 'vue-json-pretty';
import 'vue-json-pretty/lib/styles.css';
import SettingsPanel from './SettingsPanel.vue';
import ToastContainer from '../../components/ToastContainer/index.vue';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup/index.vue';
import type { ButtonConfig } from '../../components/ResponsiveButtonGroup/types';
import { uiSettingsToModelValue, getDefaultModelValue } from './utils/settingsConverter';
import type { ModelValue, SortOrder, JsonNode } from './types';

defineOptions({
  name: 'JsonFormatApp'
});

// 响应式状态
const jsonSettings = ref<ModelValue>(getDefaultModelValue());
const toastContainer = ref<any>(null);

// 组件方法
const showToast = (message: string, type: 'success' | 'error') => {
  toastContainer.value?.showToast(message, type);
};
</script>
```

### 样式文件

- **JsonFormatApp.scss** - 主应用样式
- **SettingsPanel.scss** - 设置面板样式

## 注意事项

1. **性能考虑** - 对于大型 JSON 文件（>10MB），建议使用文本视图
2. **错误处理** - 工具会显示 JSON 语法错误的位置和原因
3. **数据安全** - 所有数据处理都在本地完成，不会上传到服务器
4. **主题适配** - 工具会自动适配系统的深色/浅色主题
5. **历史记录** - 历史记录最多保存 30 条，采用智能去重策略
6. **收藏记录** - 收藏记录最多保存 50 条，支持自定义命名
7. **数据持久化** - 历史记录和收藏数据保存在 `chrome.storage.local`，刷新浏览器不丢失

## 快捷键

- `Ctrl/Cmd + Enter` - 格式化 JSON
- `Ctrl/Cmd + C` - 复制 JSON
- `Ctrl/Cmd + A` - 全选
- `Ctrl/Cmd + S` - 保存到收藏

## 常见问题

### Q: 为什么我的 JSON 无法格式化？

A: 请检查 JSON 语法是否正确，工具会显示具体的错误信息。

### Q: 如何处理大型 JSON 文件？

A: 对于大型 JSON 文件，建议使用文本视图，性能会更好。

### Q: 可以保存格式化后的 JSON 吗？

A: 可以使用复制功能，然后粘贴到文件中保存，或者使用收藏功能保存到浏览器。

### Q: 历史记录会保存多久？

A: 历史记录保存在浏览器本地存储中，最多保存 30 条，刷新浏览器不会丢失，但清除浏览器数据会删除历史记录。

### Q: 收藏和历史记录有什么区别？

A: 历史记录是自动保存的，最多 30 条；收藏是主动保存的，最多 50 条，支持自定义命名。

## 相关文档

- [项目开发规范](../项目开发规范.md) - 项目整体开发规范
- [CSS 开发规范](../CSS开发规范.md) - 样式开发规范
- [WhatsNew 组件文档](../通用组件文档/WhatsNew.md) - 更新日志组件文档

本文档最后更新于：2026-04-02
