# CodeErrorPanel 组件

> **创建日期**：2026-04-14
> **最后更新**：2026-04-21

## 概述

CodeErrorPanel 是一个代码错误面板组件，用于展示代码相关的错误详情。支持拖动定位、折叠展开、显示错误位置、代码片段、修复建议等信息，适用于代码编辑器、格式化工具等场景。

## 功能特性

- ✅ 展示错误标题和错误信息
- ✅ 显示错误位置（行号、列号）
- ✅ 显示代码片段
- ✅ 显示修复建议
- ✅ 显示原始错误信息（可展开）
- ✅ 支持操作按钮（如"跳转到错误位置"）
- ✅ 支持拖动定位
- ✅ 支持折叠/展开
- ✅ 支持关闭
- ✅ 限制在可视区域内
- ✅ 支持自定义初始位置（预设位置或精确坐标）
- ✅ 代码片段自动滚动到错误标记位置
- ✅ 使用全局 CSS 变量，自动适配深色/浅色主题

## 组件位置

```
src/components/CodeErrorPanel/
├── index.vue              # 组件本体
├── types.ts               # 类型定义
├── composables/
│   └── useDraggable.ts    # 拖动逻辑
└── utils/
    └── positionCalculator.ts  # 位置计算工具
```

## Props

### error

- **类型**：`CodeErrorConfig`
- **是否必需**：是
- **默认值**：无
- **说明**：错误配置对象，包含以下属性：

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| title | string | 是 | - | 错误标题，如 "格式化失败"、"语法错误" |
| message | string | 是 | - | 错误信息，如 "语法错误"、"意外的符号" |
| errorLine | number | 否 | - | 错误行号（从 1 开始） |
| errorColumn | number | 否 | - | 错误列号（从 1 开始） |
| codeSnippet | string | 否 | - | 代码片段，包含行号、错误标记等 |
| suggestion | string | 否 | - | 修复建议 |
| rawError | string | 否 | - | 原始错误信息（可展开查看） |
| action | CodeErrorAction | 否 | - | 操作按钮配置 |

**CodeErrorAction 结构**：

| 属性 | 类型 | 必填 | 说明 |
|------|------|------|------|
| label | string | 是 | 按钮显示文本 |
| onClick | () => void | 是 | 点击回调函数 |

### defaultCollapsed

- **类型**：`boolean`
- **是否必需**：否
- **默认值**：`false`
- **说明**：是否默认折叠

### initialPosition

- **类型**：`PanelInitialPosition`
- **是否必需**：否
- **默认值**：`'center'`
- **说明**：面板初始位置，支持预设位置或精确坐标

**预设位置**：

| 值 | 说明 |
|------|------|
| `'center'` | 居中显示（默认） |
| `'top-left'` | 左上角 |
| `'top-right'` | 右上角 |
| `'bottom-left'` | 左下角 |
| `'bottom-right'` | 右下角 |

**精确坐标**：

```typescript
interface PanelPosition {
  x: number;  // X 坐标（像素）
  y: number;  // Y 坐标（像素）
}
```

## Events

### close

- **参数**：无
- **说明**：当用户点击关闭按钮时触发

## 使用示例

### 基础使用

```vue
<template>
  <div>
    <button @click="showError">显示错误</button>
    
    <CodeErrorPanel
      v-if="errorConfig"
      :error="errorConfig"
      @close="errorConfig = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../components/CodeErrorPanel/types';

const errorConfig = ref<CodeErrorConfig | null>(null);

const showError = () => {
  errorConfig.value = {
    title: '格式化失败',
    message: 'JSON 语法错误：意外的符号',
    errorLine: 5,
    errorColumn: 12,
  };
};
</script>
```

### 完整配置示例

```vue
<template>
  <CodeErrorPanel
    v-if="errorConfig"
    :error="errorConfig"
    :default-collapsed="false"
    @close="errorConfig = null"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../components/CodeErrorPanel/types';

const errorConfig = ref<CodeErrorConfig | null>(null);

const showError = () => {
  errorConfig.value = {
    title: '格式化失败',
    message: 'JSON 语法错误：意外的符号 ","',
    errorLine: 5,
    errorColumn: 12,
    codeSnippet: `  1 | {
  2 |   "name": "test",
  3 |   "value": 123,
  4 |   "items": [
> 5 |     {"id": 1,},  // ← 错误：多余的逗号
  6 |   ]
  7 | }`,
    suggestion: '删除多余的逗号，JSON 不支持尾随逗号',
    rawError: `SyntaxError: Unexpected token ',' in JSON at position 56
    at JSON.parse (<anonymous>)
    at formatJson (JsonFormatApp.vue:123)`,
    action: {
      label: '跳转到错误位置',
      onClick: () => {
        console.log('跳转到第 5 行');
      },
    },
  };
};
</script>
```

### 在工具页面中使用

```vue
<template>
  <div class="app">
    <div class="editor-container">
      <MonacoEditor ref="editorRef" :value="code" />
    </div>
    
    <ToastContainer ref="toastContainer" />
    
    <CodeErrorPanel
      v-if="codeErrorConfig"
      :error="codeErrorConfig"
      @close="codeErrorConfig = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../components/CodeErrorPanel/types';
import ToastContainer from '../../components/ToastContainer/index.vue';
import MonacoEditor from '../../components/MonacoEditor/index.vue';

const code = ref('');
const editorRef = ref<any>(null);
const toastContainer = ref<any>(null);
const codeErrorConfig = ref<CodeErrorConfig | null>(null);

const formatCode = () => {
  try {
    const result = JSON.parse(code.value);
    code.value = JSON.stringify(result, null, 2);
    toastContainer.value?.showToast('格式化成功', 'success');
    codeErrorConfig.value = null;
  } catch (error: any) {
    codeErrorConfig.value = {
      title: '格式化失败',
      message: error.message,
      action: {
        label: '清空内容',
        onClick: () => {
          code.value = '';
          codeErrorConfig.value = null;
        },
      },
    };
  }
};
</script>
```

### 自定义操作按钮

```vue
<template>
  <CodeErrorPanel
    v-if="errorConfig"
    :error="errorConfig"
    @close="errorConfig = null"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../components/CodeErrorPanel/types';

const errorConfig = ref<CodeErrorConfig | null>(null);

const handleError = () => {
  errorConfig.value = {
    title: '语法错误',
    message: '缺少右括号',
    errorLine: 10,
    action: {
      label: '自动修复',
      onClick: () => {
        console.log('执行自动修复');
        errorConfig.value = null;
      },
    },
  };
};
</script>
```

### 指定初始位置

```vue
<template>
  <div>
    <button @click="showErrorAt('top-left')">左上角</button>
    <button @click="showErrorAt('top-right')">右上角</button>
    <button @click="showErrorAt('bottom-left')">左下角</button>
    <button @click="showErrorAt('bottom-right')">右下角</button>
    <button @click="showErrorAt('center')">居中</button>
    
    <CodeErrorPanel
      v-if="errorConfig"
      :error="errorConfig"
      :initial-position="position"
      @close="errorConfig = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig, PanelPositionPreset } from '../../components/CodeErrorPanel/types';

const errorConfig = ref<CodeErrorConfig | null>(null);
const position = ref<PanelPositionPreset>('center');

const showErrorAt = (pos: PanelPositionPreset) => {
  position.value = pos;
  errorConfig.value = {
    title: '错误提示',
    message: `面板将显示在 ${pos} 位置`,
  };
};
</script>
```

### 使用精确坐标

```vue
<template>
  <CodeErrorPanel
    v-if="errorConfig"
    :error="errorConfig"
    :initial-position="{ x: 100, y: 200 }"
    @close="errorConfig = null"
  />
</template>
```

## 样式说明

组件使用全局 CSS 变量，自动适配主题：

- `--bg-card` - 面板背景色
- `--bg-code` - 代码片段背景色
- `--bg-hover` - 按钮悬停背景色
- `--text-primary` - 主要文字颜色
- `--text-secondary` - 次要文字颜色
- `--danger` - 错误状态色（红色）
- `--accent` - 强调色（用于操作按钮）
- `--accent-light` - 强调色浅色（用于操作按钮背景）
- `--border-color` - 边框颜色

### 视觉特性

1. **位置**：固定定位（fixed），默认在视口下方
2. **标题栏**：红色渐变背景，可拖动
3. **图标**：使用 emoji 图标（❌、📍、💡）
4. **折叠状态**：折叠时只显示标题栏
5. **动画**：悬停时阴影加深

## 注意事项

### 1. 引入全局样式

使用 CodeErrorPanel 组件前，确保已引入全局样式：

```javascript
import '../../styles/reset.scss';
import '../../styles/global.scss';
```

### 2. 条件渲染

组件使用 `v-if` 控制显示，当 `error` 为 `null` 时自动隐藏：

```vue
<CodeErrorPanel
  v-if="errorConfig"
  :error="errorConfig"
  @close="errorConfig = null"
/>
```

### 3. 错误配置对象

确保 `error` 对象包含必填字段 `title` 和 `message`：

```typescript
const errorConfig: CodeErrorConfig = {
  title: '错误标题',  // 必填
  message: '错误信息', // 必填
  // 以下为可选字段
  errorLine: 5,
  errorColumn: 12,
  codeSnippet: '...',
  suggestion: '...',
  rawError: '...',
  action: { label: '操作', onClick: () => {} },
};
```

### 4. 拖动边界

组件会自动限制在可视区域内，不会拖出屏幕外。

### 5. 初始位置

组件支持通过 `initialPosition` prop 指定初始位置：
- 默认居中显示
- 支持 5 种预设位置：`center`、`top-left`、`top-right`、`bottom-left`、`bottom-right`
- 支持传入精确坐标 `{ x: number, y: number }`

## 最佳实践

### 1. 错误信息组织

```typescript
const createErrorConfig = (error: any): CodeErrorConfig => {
  return {
    title: '格式化失败',
    message: error.message || '未知错误',
    errorLine: error.line,
    errorColumn: error.column,
    suggestion: getSuggestion(error),
    rawError: error.stack || error.toString(),
  };
};
```

### 2. 操作按钮使用

为常见错误提供快捷操作：

```typescript
const errorConfig: CodeErrorConfig = {
  title: '语法错误',
  message: 'JSON 格式不正确',
  action: {
    label: '查看帮助',
    onClick: () => {
      window.open('https://example.com/json-help');
    },
  },
};
```

### 3. 代码片段格式化

代码片段应包含行号和错误标记：

```typescript
const formatCodeSnippet = (code: string, errorLine: number): string => {
  const lines = code.split('\n');
  return lines.map((line, index) => {
    const lineNum = index + 1;
    const prefix = lineNum === errorLine ? '> ' : '  ';
    return `${prefix}${lineNum} | ${line}`;
  }).join('\n');
};
```

### 4. 与 ToastContainer 配合

```typescript
const handleFormat = () => {
  try {
    formatJson();
    toastContainer.value?.showToast('格式化成功', 'success');
    codeErrorConfig.value = null;
  } catch (error) {
    codeErrorConfig.value = createErrorConfig(error);
  }
};
```

### 5. 错误恢复

提供恢复操作，帮助用户快速解决问题：

```typescript
const errorConfig: CodeErrorConfig = {
  title: '解析错误',
  message: '无效的 JSON',
  action: {
    label: '恢复上次有效内容',
    onClick: () => {
      code.value = lastValidCode;
      codeErrorConfig.value = null;
    },
  },
};
```

## 相关链接

- [组件开发规范](组件开发规范.md)
- [ToastContainer 组件文档](ToastContainer.md)
- [MonacoEditor 组件文档](MonacoEditor.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-21 | v1.2.0 | 新增代码片段自动滚动到错误标记功能 |
| 2026-04-14 | v1.1.0 | 新增 `initialPosition` prop，支持自定义初始位置 |
| 2026-04-14 | v1.0.0 | 初始创建 |
