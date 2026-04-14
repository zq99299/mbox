# TypeScript 使用规范

本文档定义了 mbox 项目的 TypeScript 使用规范。

## 文件命名

- 脚本文件使用 `.ts` 扩展名
- 配置文件使用 TypeScript 编写

## 类型定义

```typescript
interface User {
  id: number
  name: string
  email: string
}

type UserRole = 'admin' | 'user' | 'guest'

const getUser = (id: number): User => {
  return {
    id,
    name: 'John Doe',
    email: 'john@example.com'
  }
}
```

## 类型导出

```typescript
export interface ToolConfig {
  id: string
  name: string
  path: string
  description: string
}

export type ToolStatus = 'active' | 'inactive' | 'disabled'
```

## 避免使用 any

```typescript
// 不推荐
const data: any = {}

// 推荐
interface Data {
  [key: string]: unknown
}
const data: Data = {}
```

## 相关资源

- [vue-tsc类型检查规范](vue-tsc类型检查规范.md)
- [Vue组件开发规范](Vue组件开发规范.md)
- [代码注释规范](代码注释规范.md)
