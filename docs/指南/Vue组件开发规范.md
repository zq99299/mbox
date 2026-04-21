# Vue 组件开发规范

本文档定义了 mbox 项目的 Vue 组件开发规范和最佳实践。

## 目录

- [组件组织方式](#组件组织方式)
- [命名规范](#命名规范)
- [组件结构](#组件结构)
- [Props 定义](#props-定义)
- [Emits 定义](#emits-定义)
- [组件通信](#组件通信)

## 组件组织方式

### 目录结构

对于复杂的通用组件，推荐使用目录结构组织：

```
src/components/
├── ComponentName/
│   ├── index.vue       # 组件本体（唯一入口）
│   └── types.ts        # 组件 TS 类型
```

### 示例

```
src/components/
├── ToastContainer/
│   ├── index.vue       # 组件本体
│   └── types.ts        # ToastConfig 等类型
└── ResponsiveButtonGroup/
    ├── index.vue       # 组件本体
    └── types.ts        # ButtonConfig 等类型
```

### 何时使用

- **推荐使用**：通用组件、可复用组件
- **可选使用**：简单组件、工具特定组件
- **不推荐使用**：页面组件、一次性组件

## 命名规范

- 组件文件使用 PascalCase（如 `JsonFormatApp.vue`）
- 组件名称使用 PascalCase
- 组件文件放在对应功能目录下

## 组件结构

使用组合式 API（Composition API）：

```vue
<template>
  <div class="component-name">
    <!-- 模板内容 -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

/**
 * 组件名称
 */
defineOptions({
  name: 'ComponentName'
});

// ====================================
// 响应式状态
// ====================================

/**
 * 响应式数据
 */
const data = ref<string>('');

/**
 * 计算属性
 */
const computedData = computed(() => {
  return data.value.toUpperCase();
});

// ====================================
// 监听器
// ====================================

/**
 * 监听数据变化
 */
watch(data, (newVal) => {
  console.log('数据变化:', newVal);
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载时执行
 */
onMounted(() => {
  console.log('组件已挂载');
});

/**
 * 组件卸载前执行
 */
onBeforeUnmount(() => {
  console.log('组件即将卸载');
});

// ====================================
// 组件方法
// ====================================

/**
 * 处理点击事件
 */
const handleClick = (): void => {
  console.log('点击事件');
};

/**
 * 暴露方法给父组件
 */
defineExpose({
  handleClick
});
</script>

<style lang="scss" scoped>
.component-name {
  // 组件样式
}
</style>
```

## Props 定义

```typescript
interface ComponentProps {
  /**
   * 组件标题
   */
  title: string;
  /**
   * 计数
   */
  count?: number;
  /**
   * 配置选项
   */
  options?: string[];
}

const props = defineProps<ComponentProps>();
```

## Emits 定义

```typescript
interface ComponentEmits {
  /**
   * 点击事件
   */
  (e: 'click', value: string): void;
  /**
   * 更新事件
   */
  (e: 'update:modelValue', value: string): void;
}

const emit = defineEmits<ComponentEmits>();
```

## 组件通信

- 父子组件通信：使用 props 和 emits
- 跨组件通信：使用 provide/inject 或事件总线
- 复杂状态管理：考虑使用 Pinia 或 Vuex

## 相关资源

- [TypeScript使用规范](TypeScript使用规范.md)
- [CSS开发规范](CSS开发规范.md)
- [代码注释规范](代码注释规范.md)
- [组件文档](../组件文档/)
