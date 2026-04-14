# ESLint 配置使用文档

本文档详细说明了 mbox 项目的 ESLint 配置，包括配置说明、规则详解、使用方法和最佳实践。

## 目录

- [配置概述](#配置概述)
- [配置文件结构](#配置文件结构)
- [核心配置说明](#核心配置说明)
- [自定义规则详解](#自定义规则详解)
- [使用方法](#使用方法)
- [常见问题与解决方案](#常见问题与解决方案)
- [最佳实践](#最佳实践)
- [配置扩展](#配置扩展)

## 配置概述

### 配置文件

- **文件位置**：`eslint.config.mjs`
- **配置格式**：ESLint Flat Config（ESLint 9+ 新格式）
- **文件类型**：ES Module (.mjs)

### 技术栈支持

本项目 ESLint 配置支持以下技术栈：

| 技术栈 | 文件扩展名 | 说明 |
|-------|-----------|------|
| Vue 3 单文件组件 | `.vue` | 使用 vue-eslint-parser 解析 |
| TypeScript | `.ts`, `.tsx` | 使用 @typescript-eslint/parser 解析 |
| JavaScript | `.js`, `.mjs`, `.cjs`, `.jsx` | 使用 ESLint 官方解析器 |

## 配置文件结构

### 完整配置

```javascript
import globals from 'globals'
import pluginJs from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'

export default [
    // 文件匹配规则
    {files: ['**/*.{js,mjs,cjs,ts,tsx,jsx,vue}']},

    // 忽略规则
    {
        ignores: [
            'node_modules/',
            'dist/',
            'src/types/'
        ]
    },

    // 语言选项和自定义规则
    {
        languageOptions: {
            parser: vueParser,
            parserOptions: {
                parser: tsParser,
                ecmaVersion: 'latest',
                sourceType: 'module',
                extraFileExtensions: ['.vue']
            },
            globals: {
                ...globals.browser,
                chrome: 'readonly'
            }
        },
        rules: {
            // 自定义规则
        }
    },

    // 插件推荐配置
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/recommended']
]
```

### 配置优先级

配置按以下顺序合并：

1. 文件匹配规则
2. 忽略规则
3. 语言选项和自定义规则
4. 插件推荐配置（按顺序合并）

## 核心配置说明

### 解析器配置

#### Vue 解析器

```javascript
parser: vueParser
```

- **作用**：解析 `.vue` 单文件组件
- **包名**：`vue-eslint-parser`
- **说明**：作为顶层解析器，处理 Vue SFC 的模板、脚本和样式

#### TypeScript 解析器

```javascript
parserOptions: {
    parser: tsParser
}
```

- **作用**：解析 `<script>` 标签中的 TypeScript 代码
- **包名**：`@typescript-eslint/parser`
- **说明**：由 Vue 解析器调用，处理脚本内容

### 解析器选项

```javascript
parserOptions: {
    parser: tsParser,           // TypeScript 解析器
    ecmaVersion: 'latest',       // ECMAScript 版本
    sourceType: 'module',       // 模块类型
    extraFileExtensions: ['.vue'] // 支持的额外扩展名
}
```

| 选项 | 值 | 说明 |
|-----|---|------|
| `parser` | `tsParser` | 使用 TypeScript 解析器处理脚本 |
| `ecmaVersion` | `'latest'` | 使用最新的 ECMAScript 版本 |
| `sourceType` | `'module'` | 支持 ES6 模块语法 |
| `extraFileExtensions` | `['.vue']` | 支持 `.vue` 扩展名 |

### 全局变量配置

```javascript
globals: {
    ...globals.browser,    // 浏览器环境全局变量
    chrome: 'readonly'     // Chrome 扩展 API
}
```

#### 浏览器全局变量

- **来源**：`globals.browser`
- **包含**：`window`、`document`、`console` 等浏览器 API

#### Chrome 扩展 API

```javascript
chrome: 'readonly'
```

- **作用**：声明 `chrome` 为全局只读变量
- **原因**：解决 Chrome 扩展开发中的全局变量报错
- **类型**：`readonly`（只读）

**示例**：
```javascript
// 不会报错
chrome.runtime.sendMessage({ action: 'hello' })

// 会报错（只读）
chrome = {}
```

### 忽略规则

```javascript
ignores: [
    'node_modules/',    // 依赖包目录
    'dist/',           // 构建输出目录
    'src/types/'       // 类型声明文件
]
```

| 路径 | 说明 |
|-----|------|
| `node_modules/` | 第三方依赖包，无需检查 |
| `dist/` | 构建输出目录，无需检查 |
| `src/types/` | 类型声明文件，无需检查 |

## 自定义规则详解

### Vue 组件命名规则

#### 规则配置

```javascript
'vue/multi-word-component-names': ['error', {
    ignores: ['index']
}]
```

#### 规则说明

- **规则名称**：`vue/multi-word-component-names`
- **级别**：`error`（必须遵守）
- **配置**：忽略 `index` 组件名

#### 使用场景

**允许的组件名**：
```vue
<!-- ✅ 允许：index.vue -->
<template>
  <div>Index Component</div>
</template>

<!-- ✅ 允许：多单词组件名 -->
<template>
  <div>UserProfile</div>
</template>
```

**不允许的组件名**（除了 index）：
```vue
<!-- ❌ 不允许：单单词组件名 -->
<template>
  <div>Header</div>
</template>
```

#### 设计原因

- **企业级目录结构**：组件文件夹使用 `index.vue` 作为入口
- **清晰性**：多单词组件名更具描述性
- **避免冲突**：避免与 HTML 标签冲突

### Vue 属性换行规则

#### 规则配置

```javascript
'vue/max-attributes-per-line': ['warn', {
    singleline: 3,    // 单行最多3个属性
    multiline: 1      // 多行时每行只能1个属性
}]
```

#### 规则说明

- **规则名称**：`vue/max-attributes-per-line`
- **级别**：`warn`（警告）
- **配置**：
  - `singleline: 3` - 单行最多 3 个属性
  - `multiline: 1` - 多行时每行 1 个属性

#### 使用示例

**符合规则**：
```vue
<!-- ✅ 单行：3个属性 -->
<div class="container" :class="active" @click="handleClick">
  Content
</div>

<!-- ✅ 多行：每行1个属性 -->
<div
  class="container"
  :class="active"
  @click="handleClick"
>
  Content
</div>
```

**不符合规则**：
```vue
<!-- ⚠️ 警告：单行超过3个属性 -->
<div class="container" :class="active" @click="handleClick" @mouseover="handleHover">
  Content
</div>

<!-- ⚠️ 警告：多行每行超过1个属性 -->
<div
  class="container" :class="active"
  @click="handleClick"
>
  Content
</div>
```

#### 适用场景

- **单行场景**：`<div class :class>` 等常见场景
- **多行场景**：属性较多时，提高可读性

### TypeScript 类型规则

#### 规则配置

```javascript
'@typescript-eslint/no-explicit-any': ['warn', {
    ignoreRestArgs: true // 允许函数剩余参数使用any
}]
```

#### 规则说明

- **规则名称**：`@typescript-eslint/no-explicit-any`
- **级别**：`warn`（警告）
- **配置**：
  - `ignoreRestArgs: true` - 允许函数剩余参数使用 `any`

#### 使用示例

**符合规则**：
```typescript
// ✅ 明确类型
const data: { name: string } = { name: 'John' }

// ✅ 函数剩余参数使用 any
function log(...args: any[]) {
  console.log(...args)
}
```

**警告但不禁止**：
```typescript
// ⚠️ 警告：使用 any 类型
const data: any = {}

// ⚠️ 警告：函数参数使用 any
function processData(data: any) {
  return data
}
```

#### 设计原因

- **灵活性**：允许特殊情况使用 `any`
- **类型安全**：鼓励使用明确类型
- **剩余参数**：函数剩余参数使用 `any` 是常见做法

### JSDoc 注释规则

#### 规则配置

```javascript
'jsdoc/require-jsdoc': ['warn', {
    require: {
        FunctionDeclaration: true,
        MethodDefinition: true,
        ClassDeclaration: true,
        ArrowFunctionExpression: false,
    }
}],
'jsdoc/require-param': 'warn',
'jsdoc/require-param-type': 'warn',
'jsdoc/require-returns': 'warn',
'jsdoc/require-returns-type': 'warn',
'jsdoc/check-tag-names': 'warn',
'jsdoc/check-types': 'warn',
```

#### 规则说明

| 规则名称 | 级别 | 说明 |
|---------|------|------|
| `jsdoc/require-jsdoc` | warn | 要求函数声明、方法定义、类声明有 JSDoc 注释 |
| `jsdoc/require-param` | warn | 要求 `@param` 标签与函数参数匹配 |
| `jsdoc/require-param-type` | warn | 要求 `@param` 标签包含类型 |
| `jsdoc/require-returns` | warn | 要求有返回值的函数有 `@returns` 标签 |
| `jsdoc/require-returns-type` | warn | 要求 `@returns` 标签包含类型 |
| `jsdoc/check-tag-names` | warn | 检查 JSDoc 标签名称是否正确 |
| `jsdoc/check-types` | warn | 检查 JSDoc 类型是否有效 |

#### 使用示例

**符合规则**：

```typescript
/**
 * 计算两个数的和
 *
 * @param a - 第一个数
 * @param b - 第二个数
 * @returns 两数之和
 */
const add = (a: number, b: number): number => {
  return a + b;
};
```

**不符合规则**：

```typescript
// ⚠️ 警告：缺少 JSDoc 注释
const add = (a: number, b: number): number => {
  return a + b;
};

// ⚠️ 警告：缺少 @param 标签
/**
 * 计算两个数的和
 */
const add = (a: number, b: number): number => {
  return a + b;
};
```

#### 设计原因

- **代码可读性**：强制添加注释，提高代码可读性
- **IDE 支持**：JSDoc 注释提供更好的智能提示
- **文档生成**：可用于自动生成 API 文档
- **箭头函数豁免**：箭头函数常用于简单回调，不强制注释

**详见：** [代码注释规范](../指南/代码注释规范.md)

## 使用方法

### 安装依赖

```bash
npm install --save-dev eslint typescript-eslint eslint-plugin-vue vue-eslint-parser @typescript-eslint/parser globals eslint-plugin-jsdoc
```

### 运行检查

#### 检查所有文件

```bash
npm run lint
```

#### 检查特定文件

```bash
# 检查单个文件
npx eslint src/components/YourComponent.vue

# 检查目录
npx eslint src/components/
```

#### 检查特定类型

```bash
# 检查 Vue 文件
npx eslint src --ext .vue

# 检查 TypeScript 文件
npx eslint src --ext .ts
```

### 自动修复

```bash
# 自动修复可修复的问题
npx eslint src --fix

# 检查并自动修复
npm run lint -- --fix
```

### 集成到开发流程

#### package.json 脚本

```json
{
  "scripts": {
    "lint": "eslint src --ext .vue,.js,.ts",
    "lint:fix": "eslint src --ext .vue,.js,.ts --fix"
  }
}
```

#### VS Code 配置

在 `.vscode/settings.json` 中配置：

```json
{
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue"
  ]
}
```

## 常见问题与解决方案

### 问题 1：Chrome 扩展 API 报错

#### 问题描述

```typescript
error: 'chrome' is not defined. (no-undef)
```

#### 原因

ESLint 不识别 Chrome 扩展的全局变量。

#### 解决方案

已在配置中声明 `chrome: 'readonly'`，无需额外配置。

```javascript
globals: {
    ...globals.browser,
    chrome: 'readonly'
}
```

### 问题 2：index.vue 组件命名警告

#### 问题描述

```text
Component name "index" should always be multi-word
```

#### 原因

默认要求组件名必须是多单词。

#### 解决方案

已在配置中忽略 `index` 组件名。

```javascript
'vue/multi-word-component-names': ['error', {
    ignores: ['index']
}]
```

### 问题 3：any 类型警告

#### 问题描述

```text
Unexpected any. Specify a different type
```

#### 原因

使用了 `any` 类型，违反类型安全原则。

#### 解决方案

**方案 1（推荐）**：使用明确类型

```typescript
// 不推荐
const data: any = {}

// 推荐
interface Data {
  [key: string]: unknown
}
const data: Data = {}
```

**方案 2**：使用类型断言（临时）

```typescript
const data = {} as unknown as YourType
```

### 问题 4：属性换行警告

#### 问题描述

```text
Attribute 'xxx' should be on a new line
```

#### 原因

多行时每行超过 1 个属性。

#### 解决方案

按照配置规则调整属性换行。

```vue
<!-- 不符合 -->
<div
  class="container" :class="active"
  @click="handleClick"
>
  Content
</div>

<!-- 符合 -->
<div
  class="container"
  :class="active"
  @click="handleClick"
>
  Content
</div>
```

### 问题 5：第三方库类型错误

#### 问题描述

```text
Property 'xxx' does not exist on type '{}'
```

#### 原因

第三方库的类型定义不完整。

#### 解决方案

在 `src/types/` 目录下创建类型声明文件。

```typescript
// src/types/library-name.d.ts
declare module 'library-name' {
  export interface ComponentProps {
    prop1: string;
    prop2?: number;
  }
}
```

## 最佳实践

### 组件命名

- **优先使用多单词组件名**：`UserProfile`、`DataTable`
- **仅在组件文件夹中使用 `index.vue`**：`src/components/UserProfile/index.vue`
- **使用 PascalCase**：`UserProfile`、`DataTable`

### 类型定义

- **避免过度使用 `any` 类型**：优先使用明确类型
- **函数剩余参数可以使用 `any`**：`function log(...args: any[])`
- **使用接口定义复杂类型**：`interface User { name: string }`

### 代码风格

- **单行属性不超过 3 个**：提高可读性
- **多行属性每行一个**：清晰明了
- **使用 ESLint 自动修复**：`npm run lint -- --fix`

### 开发流程

1. **编写代码**
2. **运行 `npm run lint` 检查**
3. **根据提示修复问题**
4. **提交代码前确保无错误**

### CI/CD 集成

在 CI/CD 流程中集成 ESLint 检查：

```yaml
# .github/workflows/ci.yml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
```

## 配置扩展

### 添加新规则

在 `rules` 对象中添加新规则：

```javascript
rules: {
    // 现有规则
    'vue/multi-word-component-names': ['error', {
        ignores: ['index']
    }],

    // 新规则
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'error'
}
```

### 添加新的全局变量

在 `globals` 对象中添加：

```javascript
globals: {
    ...globals.browser,
    chrome: 'readonly',
    // 新增全局变量
    myGlobal: 'writable'
}
```

### 修改忽略规则

在 `ignores` 数组中添加路径：

```javascript
ignores: [
    'node_modules/',
    'dist/',
    'src/types/',
    // 新增忽略路径
    'src/vendor/',
    '**/*.test.ts'
]
```

### 添加新的插件

1. 安装插件：

```bash
npm install --save-dev eslint-plugin-import
```

2. 导入并配置：

```javascript
import importPlugin from 'eslint-plugin-import'

export default [
    // ... 其他配置
    importPlugin.configs.recommended
]
```

## 相关资源

- [ESLint 官方文档](https://eslint.org/docs/latest/)
- [TypeScript ESLint](https://typescript-eslint.io/)
- [Vue ESLint 插件](https://eslint.vuejs.org/)
- [Flat Config 指南](https://eslint.org/docs/latest/use/configure/configuration-files-new)
- [开发指南](../指南/)
- [CSS开发规范](../指南/CSS开发规范.md)

本文档最后更新于：2026-03-30