# Pinia 使用规范

## 一、概述

本文档定义了 mbox 项目中使用 Pinia 状态管理的规范和最佳实践。

## 二、Store 命名规范

### 2.1 文件命名

**格式**：`{featureName}.ts`

**示例**：
- `theme.ts` - 主题设置
- `jsonFormatter.ts` - JSON 格式化工具设置
- `codeDiff.ts` - 代码对比工具设置
- `jsonFormatterHistory.ts` - JSON 格式化历史记录
- `codeDiffHistory.ts` - 代码对比历史记录

### 2.2 Store 函数命名

**格式**：`use{FeatureName}Store`

**示例**：
```typescript
export const useThemeStore = defineStore('theme', () => { ... })
export const useJsonFormatterStore = defineStore('jsonFormatter', () => { ... })
export const useCodeDiffStore = defineStore('codeDiff', () => { ... })
export const useJsonFormatterHistoryStore = defineStore('jsonFormatterHistory', () => { ... })
```

### 2.3 Store ID 命名

**格式**：`kebab-case`，与文件名一致

**示例**：
```typescript
defineStore('theme', ...)           // 主题
defineStore('jsonFormatter', ...)     // JSON 格式化
defineStore('codeDiff', ...)          // 代码对比
defineStore('jsonFormatterHistory', ...) // JSON 格式化历史
```

## 三、存储策略规范

### 3.1 存储类型选择

| 存储类型 | 适用场景 | 示例 |
|---------|---------|------|
| `chrome.storage.local` | 用户设置、配置项、持久化状态 | theme, jsonFormatter, codeDiff |
| `chrome.storage.sync` | 需要跨设备同步的小型用户偏好 | （可选）语言设置 |
| `chrome.storage.session` | 短生命周期的会话状态 | 临时状态 |
| `localStorage` | 操作记录、历史数据、不需要同步的数据 | history |

### 3.2 存储配置

**格式**：
```typescript
}, {
  persist: {
    key: 'storageKey',      // 存储键名
    storage: 'storageType'   // 存储类型
  }
})
```

**示例**：
```typescript
// 用户设置 - 使用 chrome.storage.local
export const useThemeStore = defineStore('theme', () => {
  return { ... }
}, {
  persist: {
    key: 'theme',
    storage: 'local'
  }
})

// 操作记录 - 使用 localStorage
export const useJsonFormatterHistoryStore = defineStore('jsonFormatterHistory', () => {
  return { ... }
}, {
  persist: {
    key: 'jsonFormatterHistory',
    storage: 'localStorage'
  }
})
```

### 3.3 持久化钩子函数

pinia-plugin-persistedstate 提供了两个重要的钩子函数，用于在数据恢复前后执行自定义逻辑。

**重要**：`beforeHydrate` 和 `afterHydrate` 的入参**完全相同**，都是 `PiniaPluginContext`，区别仅在于**执行时机**。

#### 3.3.1 beforeHydrate

**执行时机**：在用持久化数据激活 store state **之前**运行

**用途**：
- 数据预处理和格式转换
- 数据校验和清理
- 补全缺失字段
- 数据迁移（处理旧版本数据结构）

**类型导入**：
```typescript
import type { PiniaPluginContext } from 'pinia';
```

**PiniaPluginContext 结构**：
```typescript
interface PiniaPluginContext {
  pinia: Pinia;        // pinia 实例
  app: App;            // Vue app 实例
  store: Store;         // store 实例
  options: DefineStoreOptionsBase; // store 定义选项
}
```

**示例**：
```typescript
import type { PiniaPluginContext } from 'pinia';

export const useMyStore = defineStore('my', () => {
  const data = ref('');
  return { data };
}, {
  persist: {
    key: 'my-store',
    storage: localStorage,
    beforeHydrate: (ctx: PiniaPluginContext) => {
      console.log('[myStore] beforeHydrate: about to restore data');
      console.log('[myStore] store.$id:', ctx.store.$id);
      
      // 可以在这里进行数据预处理、校验等操作
      // 注意：此时数据还未恢复到 store 中
    }
  }
});
```

#### 3.3.2 afterHydrate

**执行时机**：在用持久化数据激活 store state **之后**运行

**用途**：
- 基于恢复后的状态执行业务逻辑
- 触发接口请求
- 计算衍生状态
- 多 Store 同步
- 记录日志

**类型导入**：
```typescript
import type { PiniaPluginContext } from 'pinia';
```

**示例**：
```typescript
import type { PiniaPluginContext } from 'pinia';

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<'light' | 'dark'>('light');
  
  const updateThemeUI = () => {
    if (theme.value === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };
  
  return { theme, updateThemeUI };
}, {
  persist: {
    key: 'theme',
    storage: localStorage,
    afterHydrate: (ctx: PiniaPluginContext) => {
      console.log('[themeStore] afterHydrate: state loaded from storage:', ctx.store?.theme);
      
      // 此时数据已经恢复到 store 中，可以基于恢复后的状态执行业务逻辑
      if (ctx.store?.theme) {
        ctx.store.updateThemeUI();
      }
    }
  }
});
```

#### 3.3.3 钩子函数对比

| 特性 | beforeHydrate | afterHydrate |
|------|---------------|--------------|
| **执行时机** | 数据恢复前 | 数据恢复后 |
| **入参类型** | `PiniaPluginContext` | `PiniaPluginContext` |
| **入参内容** | pinia、app、store、options | pinia、app、store、options |
| **核心用途** | 数据预处理、格式转换、校验、迁移 | 业务联动、接口请求、计算衍生状态 |
| **可访问 store 状态** | ❌ 数据还未恢复 | ✅ 数据已恢复 |

#### 3.3.4 类型安全注意事项

**重要**：`PiniaPluginContext` 类型来自 `pinia` 包，不是 `pinia-plugin-persistedstate`。

```typescript
// ✅ 正确：从 pinia 导入
import type { PiniaPluginContext } from 'pinia';

// ❌ 错误：从 pinia-plugin-persistedstate 导入
// import type { PiniaPluginContext } from 'pinia-plugin-persistedstate';
```

**完整示例**：
```typescript
import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { PiniaPluginContext } from 'pinia';

export const useJsonStore = defineStore('json', () => {
  const settings = ref({});

  return { settings };
}, {
  persist: {
    key: 'json',
    storage: localStorage,
    pick: ['settings'],
    
    // 数据恢复前钩子
    beforeHydrate: (ctx: PiniaPluginContext) => {
      console.log('[jsonStore] beforeHydrate: preparing to restore data');
      console.log('[jsonStore] store.$id:', ctx.store.$id);
      // 此时数据还未恢复到 store，可以进行预处理
    },
    
    // 数据恢复后钩子
    afterHydrate: (ctx: PiniaPluginContext) => {
      console.log('[jsonStore] afterHydrate: state loaded from storage:', ctx.store?.settings);
      // 此时数据已恢复，可以基于恢复后的状态执行业务逻辑
    }
  }
});
```

### 3.4 存储键命名

**格式**：`{featureName}{DataType}`

**示例**：
- `theme` - 主题设置
- `jsonSettings` - JSON 格式化设置
- `codeDiffSettings` - 代码对比设置
- `jsonFormatterHistory` - JSON 格式化历史记录
- `codeDiffHistory` - 代码对比历史记录

## 四、代码结构规范

### 4.1 Store 基本结构

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * {功能名称} Store
 * {功能描述}
 */
export const use{FeatureName}Store = defineStore('{storeId}', () => {
  // ====================================
  // 状态定义
  // ====================================
  
  /**
   * {状态描述}
   */
  const {stateName} = ref<{type}>({defaultValue})

  // ====================================
  // 计算属性
  // ====================================
  
  /**
   * {计算属性描述}
   */
  const {computedName} = computed(() => {
    // 计算逻辑
    return result
  })

  // ====================================
  // Actions
  // ====================================
  
  /**
   * {动作描述}
   * @param {参数名} - {参数描述}
   */
  function {actionName}({paramName}: {paramType}): {returnType} {
    // 动作逻辑
    return result
  }

  // ====================================
  // 返回
  // ====================================
  
  return {
    {stateName},
    {computedName},
    {actionName}
  }
}, {
  persist: {
    key: '{storageKey}',
    storage: '{storageType}'
  }
})
```

### 4.2 类型定义规范

**状态类型**：
```typescript
interface {FeatureName}State {
  {fieldName}: {fieldType}
  // ...
}
```

**Actions 参数类型**：
```typescript
interface {ActionName}Params {
  {paramName}: {paramType}
  // ...
}
```

**示例**：
```typescript
interface ThemeState {
  theme: 'light' | 'dark'
}

interface SetThemeParams {
  theme: 'light' | 'dark'
}
```

## 五、注释规范

### 5.1 Store 级别注释

```typescript
/**
 * {功能名称} Store
 * 
 * {详细功能描述}
 * 
 * @example
 * ```typescript
 * const store = use{FeatureName}Store()
 * store.{actionName}()
 * ```
 */
```

### 5.2 状态注释

```typescript
/**
 * {状态描述}
 * @type {Ref<{type}>}
 */
const {stateName} = ref<{type}>({defaultValue})
```

### 5.3 Action 注释

```typescript
/**
 * {动作描述}
 * 
 * @param {paramName} - {参数描述}
 * @returns {返回值描述}
 * @example
 * ```typescript
 * store.{actionName}({paramName}: {value})
 * ```
 */
function {actionName}({paramName}: {paramType}): {returnType} {
  // 实现
}
```

## 六、最佳实践

### 6.1 状态管理

1. **保持状态最小化**：只存储必要的状态，避免冗余
2. **使用 computed**：对于派生状态，使用 computed 而不是存储在 state 中
3. **避免嵌套过深**：保持状态结构扁平，便于维护

### 6.2 Actions 设计

1. **单一职责**：每个 action 只做一件事
2. **命名清晰**：使用动词开头，如 `setTheme`、`addRecord`
3. **返回值明确**：action 应该有明确的返回值类型

### 6.3 持久化配置

1. **合理选择存储类型**：根据数据特性选择合适的存储
2. **避免存储敏感信息**：不要在存储中保存密码、token 等敏感信息
3. **限制数据大小**：对于 sync 存储，注意配额限制

### 6.4 组件中使用

1. **解构 store**：使用 `storeToRefs` 保持响应性
2. **按需导入**：只导入需要的状态和方法
3. **避免直接修改**：通过 actions 修改状态，而不是直接修改

**示例**：
```typescript
import { useThemeStore } from '../stores/theme'
import { storeToRefs } from 'pinia'

const themeStore = useThemeStore()
const { theme } = storeToRefs(themeStore)  // 解构保持响应性

// 使用 action
themeStore.setTheme('dark')

// ❌ 避免
theme.value = 'dark'  // 直接修改，不推荐
```

## 七、常见场景

### 7.1 用户设置 Store

```typescript
export const useJsonFormatterStore = defineStore('jsonFormatter', () => {
  const settings = ref<JsonFormatterSettings>(getDefaultSettings())

  function updateSettings(newSettings: Partial<JsonFormatterSettings>) {
    settings.value = { ...settings.value, ...newSettings }
  }

  function resetSettings() {
    settings.value = getDefaultSettings()
  }

  return {
    settings,
    updateSettings,
    resetSettings
  }
}, {
  persist: {
    key: 'jsonSettings',
    storage: 'local'
  }
})
```

### 7.2 操作记录 Store

```typescript
export const useJsonFormatterHistoryStore = defineStore('jsonFormatterHistory', () => {
  const records = ref<HistoryRecord[]>([])
  const maxRecords = ref<number>(50)

  function addRecord(record: Omit<HistoryRecord, 'id' | 'timestamp'>) {
    const newRecord: HistoryRecord = {
      ...record,
      id: Date.now().toString(),
      timestamp: Date.now()
    }
    
    records.value.unshift(newRecord)
    
    // 限制记录数量
    if (records.value.length > maxRecords.value) {
      records.value = records.value.slice(0, maxRecords.value)
    }
  }

  function removeRecord(id: string) {
    records.value = records.value.filter(r => r.id !== id)
  }

  function clearRecords() {
    records.value = []
  }

  return {
    records,
    maxRecords,
    addRecord,
    removeRecord,
    clearRecords
  }
}, {
  persist: {
    key: 'jsonFormatterHistory',
    storage: 'localStorage'
  }
})
```

### 7.3 临时状态 Store

```typescript
export const useTemporaryStore = defineStore('temporary', () => {
  const isLoading = ref<boolean>(false)
  const errorMessage = ref<string>('')

  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  function setError(message: string) {
    errorMessage.value = message
  }

  function clearError() {
    errorMessage.value = ''
  }

  return {
    isLoading,
    errorMessage,
    setLoading,
    setError,
    clearError
  }
})
// 注意：临时状态不需要持久化
```

## 八、迁移指南

### 8.1 从组件状态迁移到 Pinia

**迁移前**：
```typescript
const theme = ref<'light' | 'dark'>('light')

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}
```

**迁移后**：
```typescript
import { useThemeStore } from '../stores/theme'

const themeStore = useThemeStore()
const { theme } = storeToRefs(themeStore)

function toggleTheme() {
  themeStore.toggleTheme()
}
```

### 8.2 从 localStorage 迁移到 Pinia

**迁移前**：
```typescript
const loadSettings = () => {
  const saved = localStorage.getItem('settings')
  if (saved) {
    settings.value = JSON.parse(saved)
  }
}

const saveSettings = () => {
  localStorage.setItem('settings', JSON.stringify(settings.value))
}
```

**迁移后**：
```typescript
// 在 Store 中配置持久化
}, {
  persist: {
    key: 'settings',
    storage: 'localStorage'
  }
})
// 自动处理保存和加载，无需手动编写逻辑
```

## 九、测试规范

### 9.1 Store 测试

```typescript
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from './theme'

describe('Theme Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should toggle theme', () => {
    const store = useThemeStore()
    
    store.toggleTheme()
    
    expect(store.theme).toBe('dark')
  })
})
```

### 9.2 持久化测试

```typescript
it('should persist theme to localStorage', () => {
  const store = useThemeStore()
  
  store.setTheme('dark')
  
  expect(localStorage.getItem('theme')).toBe(JSON.stringify('dark'))
})
```

## 十、常见问题

### Q1: 什么时候使用 localStorage，什么时候使用 chrome.storage.local？

**A**: 
- 使用 `chrome.storage.local`：用户设置、配置项、需要持久化的状态
- 使用 `localStorage`：操作记录、历史数据、不需要跨设备同步的数据

### Q2: 如何处理存储失败？

**A**: 持久化插件已经内置了错误处理，会在控制台输出警告。如果需要自定义处理，可以在 action 中添加 try-catch。

### Q3: 如何迁移旧数据？

**A**: 
1. 保留旧数据的读取逻辑作为 fallback
2. 在 store 初始化时检查旧数据
3. 如果存在，迁移到新格式并清理旧数据

### Q4: 如何调试 Store？

**A**: 
1. 使用 Vue DevTools 的 Pinia 面板
2. 在浏览器控制台中使用 `use{FeatureName}Store()` 访问 store
3. 查看存储中的数据：`localStorage.getItem('key')` 或 `chrome.storage.local.get('key')`

## 十一、参考资源

- [Pinia 官方文档](https://pinia.vuejs.org/)
- [Vue 3 状态管理指南](https://cn.vuejs.org/guide/scaling-up/state-management.html)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [extension.js 文档](https://extension.js.org/)
