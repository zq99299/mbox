---
name: standards
description: "Enforces mbox development standards. Invoke BEFORE creating/modifying components, tools, styles, or any code changes to ensure consistency. 触发词: 开发规范, 代码规范, standards, 规范检查, 代码审查, 检查代码, 规范验证, dev standards, code review, check standards"
updated: 2026-04-16
---

# MBOX 项目开发标准

此技能确保所有代码遵循 mbox 项目开发标准。详细规范请查阅 [docs/指南/](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/) 目录。

## 何时调用（必须）

**必须在以下情况下调用此技能：**

- 创建新的 Vue 组件
- 创建新的工具或实用程序
- 修改现有组件或工具
- 添加新样式或 CSS
- 影响项目结构的任何代码更改
- 用户请求代码审查或优化

---

## 执行工作流

当此skill被调用时，按以下步骤执行：

### Step 1: 识别操作类型

**输入**：用户的代码变更请求

**操作**：判断用户要执行的操作类型：
- 创建新组件 → 进入 Step 2
- 创建新工具 → 进入 Step 3
- 修改现有代码 → 进入 Step 4
- 代码审查 → 进入 Step 5

### Step 2: 新组件创建检查

**输入**：组件名称、组件用途

**检查项**：
1. 组件命名是否为 PascalCase
2. 目录结构是否正确（`src/components/ComponentName/index.vue`）
3. 是否需要 `types.ts` 类型文件
4. 样式是否使用 `<style lang="scss" scoped>`
5. 是否有文件头注释

**输出**：检查结果报告 + 修正建议

**⚠️ 检查点**：向用户展示检查结果，确认是否继续执行代码变更

### Step 3: 新工具创建检查

**输入**：工具名称、工具用途

**检查项**：
1. 目录结构是否正确（`src/tools/tool-name/`）
2. 是否导入了 `reset.scss` 和 `global.scss`
3. 是否有 `metadata.ts` 和 `scripts.ts`
4. 样式是否未使用 scoped
5. 是否有文件头注释

**输出**：检查结果报告 + 修正建议

**⚠️ 检查点**：向用户展示检查结果，确认是否继续执行代码变更

### Step 4: 代码修改检查

**输入**：要修改的文件路径

**检查项**：
1. 是否使用全局 CSS 类而非自定义样式
2. 是否使用 CSS 变量而非硬编码颜色
3. 是否使用 `@use` 而非 `@import`
4. TypeScript 类型是否完整
5. 是否有必要的注释

**输出**：检查结果报告 + 修正建议

**⚠️ 检查点**：向用户展示检查结果，确认是否继续执行代码变更

### Step 5: 代码审查

**输入**：要审查的代码片段或文件

**操作**：按"快速检查清单"逐项检查

**输出**：完整的审查报告 + 改进建议

---

## 核心规则速查

### 1. 全局样式优先

**样式目录：** `src/styles/`

```
src/styles/
├── variables.scss  # 设计令牌（颜色、字体、间距）
├── mixins.scss     # 混合宏
├── functions.scss  # SCSS 函数
├── reset.scss      # 浏览器重置
├── global.scss     # 全局通用样式
└── index.scss      # 模块统一导出
```

**关键规则：**

- ✅ 始终优先使用全局 CSS 类（`.btn`、`.card`、`.input` 等）
- ✅ 使用 CSS 变量而非硬编码颜色
- ✅ 所有工具页面必须导入 `reset.scss` 和 `global.scss`
- ❌ 不要在组件中重复定义全局样式

**详见：** [CSS开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/CSS开发规范.md)

### 2. 组件开发规范

**目录结构：**

```
src/components/
├── ComponentName/
│   ├── index.vue    # 组件本体（唯一入口）
│   └── types.ts     # 组件 TS 类型
```

**关键规则：**

- ✅ 组件命名：PascalCase
- ✅ 使用 `<script setup lang="ts">`
- ✅ 通用组件必须使用 `<style lang="scss" scoped>`
- ✅ 直接导入 `.vue` 文件，不使用 `index.ts`
- ❌ 不要在 `<script>` 中导入单文件 SCSS

**详见：** [Vue组件开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/Vue组件开发规范.md)

### 3. 样式作用域选择

| 组件类型                     | scoped | 说明        |
| ------------------------ | ------ | --------- |
| 通用组件 (`src/components/`) | ✅ 必须   | 确保样式隔离    |
| 工具页面 (`src/tools/`)      | ❌ 不使用  | 独立入口，无需隔离 |

**深度选择器：**

```scss
// scoped 样式中覆盖第三方组件
:deep(.third-party-class) {
  background-color: var(--accent);
}
```

### 4. TypeScript 规范

**关键规则：**

- ✅ 使用 `defineProps<T>()` 和 `defineEmits<T>()` 类型定义
- ✅ 第三方库缺少类型时，在 `src/types/` 创建声明文件
- ✅ 运行 `npm run check` 检查代码规范和类型错误（包含 lint + typecheck）

**详见：** [TypeScript使用规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/TypeScript使用规范.md)

### 5. 设计系统

**CSS 变量命名：**

```scss
// 背景
--bg-page, --bg-card, --bg-code, --bg-hover, --bg-active

// 文本
--text-primary, --text-secondary, --text-placeholder, --text-disabled

// 边框
--border-light, --border-dark

// 强调色
--accent, --accent-hover, --accent-active, --accent-light

// 状态
--success, --danger, --warning, --info

// 阴影
--shadow-sm, --shadow-md, --shadow-lg

// 圆角
--radius-sm, --radius-md, --radius-lg, --radius-xl
```

**详见：** [设计系统](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/DESIGN_SYSTEM.md) | [设计检查清单](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/DESIGN_CHECKLIST.md)

### 6. 代码注释规范

**关键规则：**

- ✅ 文件头必须有模块说明注释
- ✅ 公共函数/方法使用 JSDoc 注释
- ✅ 公共接口/类型使用 JSDoc 注释
- ✅ 复杂逻辑添加行内注释解释原因
- ✅ 统一使用中文注释
- ❌ 不要注释显而易见的代码

**详见：** [代码注释规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/代码注释规范.md)

---

## 快速检查清单

**提交前必须检查：**

- [ ] 使用全局 CSS 类而非自定义样式
- [ ] 使用 CSS 变量而非硬编码颜色
- [ ] 工具页面导入了 `reset.scss` 和 `global.scss`
- [ ] 通用组件使用 `<style lang="scss" scoped>`
- [ ] 组件命名遵循 PascalCase
- [ ] 组件位于正确的目录（`components/` 或 `tools/`）
- [ ] 使用 `@use` 而非 `@import` 加载 SCSS 模块
- [ ] TypeScript 类型定义完整
- [ ] 运行 `npm run check` 无错误（包含 lint + typecheck）
- [ ] 文件头有模块说明注释
- [ ] 公共函数有 JSDoc 注释
- [ ] 公共类型有 JSDoc 注释

---

## 常见错误速查

| 错误                    | 正确做法                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| 硬编码颜色 `#3b82f6`       | 使用 `var(--accent)`                                                          |
| 重复定义 `.btn` 样式        | 使用全局 `.btn` 类                                                               |
| 工具页面未导入全局样式           | 添加 `import '../../styles/reset.scss'` 和 `import '../../styles/global.scss'` |
| 在 `<script>` 中导入 SCSS | 在 `<style scoped>` 中使用 `@use`                                               |
| 使用 `@import`          | 使用 `@use`                                                                   |
| 组件使用 `index.ts` 导出    | 直接导入 `.vue` 文件                                                              |

***

## 详细文档索引

### 指南文档

- [Vue组件开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/Vue组件开发规范.md)
- [CSS开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/CSS开发规范.md)
- [TypeScript使用规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/TypeScript使用规范.md)
- [代码注释规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/代码注释规范.md)
- [vue-tsc类型检查规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/vue-tsc类型检查规范.md)
- [工具开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/工具开发规范.md)
- [Extension配置规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/Extension配置规范.md)
- [Git提交规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/指南/Git提交规范.md)

### 参考文档

- [设计系统](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/DESIGN_SYSTEM.md)
- [设计检查清单](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/DESIGN_CHECKLIST.md)
- [ESLint配置使用文档](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/ESLint配置使用文档.md)
- [Pinia使用规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/参考/Pinia使用规范.md)

### 组件文档

- [组件文档概览](file:///Users/mrcode/Documents/trae_projects/mbox/docs/组件文档/README.md)
- [组件开发规范](file:///Users/mrcode/Documents/trae_projects/mbox/docs/组件文档/组件开发规范.md)

### 快速开始

- [快速开始指南](file:///Users/mrcode/Documents/trae_projects/mbox/docs/快速开始.md)

***

## 资源目录

- 全局样式：[src/styles/](file:///Users/mrcode/Documents/trae_projects/mbox/src/styles/)
- 通用组件：[src/components/](file:///Users/mrcode/Documents/trae_projects/mbox/src/components/)
- 工具目录：[src/tools/](file:///Users/mrcode/Documents/trae_projects/mbox/src/tools/)

