# vue-tsc 类型检查规范

本文档定义了 mbox 项目的 vue-tsc 类型检查规范。

## 概述

vue-tsc 是 Vue 3 的官方 TypeScript 类型检查工具，用于对 Vue 单文件组件（SFC）进行类型检查。本项目使用 vue-tsc 确保代码的类型安全性。

## 基本使用

### 运行类型检查

```bash
# 运行类型检查
npm run typecheck

# 等同于执行
vue-tsc --noEmit
```

### 类型检查配置

在 `package.json` 中定义类型检查脚本：

```json
{
  "scripts": {
    "typecheck": "vue-tsc --noEmit"
  }
}
```

## tsconfig.json 配置

### 基本配置

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": false,
    "strictNullChecks": false,
    "skipLibCheck": true
  },
  "vueCompilerOptions": {
    "target": 3,
    "strictTemplates": false
  }
}
```

### 配置说明

- **`strict`** - 启用所有严格类型检查选项
- **`noImplicitAny`** - 禁止隐式 any 类型（本项目设置为 false）
- **`strictNullChecks`** - 严格的 null 检查（本项目设置为 false）
- **`skipLibCheck`** - 跳过库文件的类型检查
- **`vueCompilerOptions.strictTemplates`** - 启用模板严格类型检查（本项目设置为 false）

## 第三方库类型声明

### 创建类型声明文件

当第三方库缺少类型定义时，在 `src/types/` 目录下创建类型声明文件：

```typescript
// src/types/library-name.d.ts
import { DefineComponent } from 'vue';

declare module 'library-name' {
  export interface ComponentProps {
    prop1: string;
    prop2?: number;
  }

  export const ComponentName: DefineComponent<ComponentProps>;
}
```

### 示例：v-code-diff 类型声明

```typescript
// src/types/v-code-diff.d.ts
import { DefineComponent } from 'vue';

declare module 'v-code-diff' {
  export interface StatSlotProps {
    stat: {
      additionsNum: number;
      deletionsNum: number;
    };
  }

  export const CodeDiff: DefineComponent<{
    oldString?: string;
    newString?: string;
    language?: string;
    outputFormat?: 'side-by-side' | 'line-by-line';
    theme?: 'light' | 'dark';
    context?: number;
    diffStyle?: 'word' | 'char';
    maxHeight?: string;
  }, {}, {}, {}, {}, {
    stat?: (props: StatSlotProps) => any;
  }>;
}
```

### 类型声明文件命名规范

- 使用库名作为文件名：`library-name.d.ts`
- 存放在 `src/types/` 目录下
- 使用 `declare module` 声明模块
- 导出完整的组件类型定义

## 常见类型错误及解决方案

### 错误 1: Property 'xxx' does not exist on type '{}'

**问题描述**：
```typescript
error TS2339: Property 'stat' does not exist on type '{}'.
```

**原因**：第三方库的类型定义不完整，缺少插槽 props 的类型定义。

**解决方案**：创建类型声明文件

1. 在 `src/types/` 目录下创建类型声明文件
2. 使用 `declare module` 扩展模块类型
3. 定义完整的组件类型，包括插槽 props

**示例**：
```typescript
// src/types/library-name.d.ts
declare module 'library-name' {
  export const Component: DefineComponent<...>;
}
```

### 错误 2: 模板中的类型错误

**问题描述**：
```typescript
error TS2339: Property 'xxx' does not exist on type 'never'.
```

**原因**：TypeScript 无法推断模板中变量的类型。

**解决方案**：

1. **方案 1（推荐）**：创建类型声明文件
   - 为第三方库定义完整的类型
   - 保持类型安全

2. **方案 2（临时）**：使用类型断言
   ```vue
   <template>
     {{ (data as any).property }}
   </template>
   ```
   - 注意：这会失去类型安全，不推荐长期使用

3. **方案 3（不推荐）**：禁用模板类型检查
   ```json
   {
     "vueCompilerOptions": {
       "skipTemplateCodegen": true
     }
   }
   ```
   - 注意：这会失去所有模板类型检查

### 错误 3: Cannot find module 'xxx'

**问题描述**：
```typescript
error TS2307: Cannot find module 'library-name' or its corresponding type declarations.
```

**原因**：TypeScript 无法找到模块的类型定义。

**解决方案**：

1. 安装类型定义包（如果存在）：
   ```bash
   npm install --save-dev @types/library-name
   ```

2. 创建类型声明文件：
   ```typescript
   // src/types/library-name.d.ts
   declare module 'library-name' {
     export const something: any;
   }
   ```

3. 在 tsconfig.json 中包含类型声明目录：
   ```json
   {
     "include": ["src/types/**/*"]
   }
   ```

## 最佳实践

### 1. 优先使用类型声明文件

- 为第三方库创建完整的类型声明
- 避免在代码中使用 `as any`
- 保持类型安全和 IDE 智能提示

### 2. 合理配置严格程度

- 根据项目需求调整 `strict` 选项
- 逐步启用严格检查，避免一次性引入过多错误
- 使用 `noImplicitAny` 和 `strictNullChecks` 提高代码质量

### 3. 定期运行类型检查

- 在提交代码前运行 `npm run typecheck`
- 将类型检查集成到 CI/CD 流程
- 及时修复类型错误，避免积累

### 4. 利用 IDE 类型提示

- 使用 VS Code 等支持 TypeScript 的编辑器
- 充分利用自动补全和类型提示
- 在开发时及时发现类型错误

## 类型检查流程

### 开发流程

1. 编写代码
2. IDE 实时显示类型错误
3. 修复类型错误
4. 运行 `npm run typecheck` 验证
5. 提交代码

### CI/CD 集成

```yaml
# .github/workflows/ci.yml
jobs:
  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run typecheck
```

## 相关资源

- [vue-tsc 官方文档](https://vuejs.org/guide/typescript/overview.html)
- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [Vue 3 TypeScript 支持](https://vuejs.org/guide/typescript/overview.html)
