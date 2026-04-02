# 通用组件文档

本文档汇总了 mbox 项目中所有可复用的通用组件。

## 组件列表

| 组件名称 | 功能描述 | 文档链接 |
|---------|---------|---------|
| ResponsiveButtonGroup | 响应式按钮组组件，自动适配不同屏幕尺寸 | [查看文档](ResponsiveButtonGroup.md) |
| ToastContainer | 全局 Toast 通知系统，支持多种通知类型 | [查看文档](ToastContainer.md) |
| WhatsNew | 更新日志弹窗组件，展示版本更新内容 | [查看文档](WhatsNew.md) |

## 组件使用规范

### 1. 组件位置

所有通用组件存放在 `src/components/` 目录下。

### 2. 组件引入

```vue
<script>
import ComponentName from '../../components/ComponentName.vue'

export default {
  components: { ComponentName }
}
</script>
```

### 3. 组件使用

```vue
<template>
  <component-name ref="componentRef" />
</template>
```

### 4. 组件调用

通过 ref 调用组件方法：

```javascript
this.$refs.componentRef?.methodName()
```

### 5. 样式规范

- 组件内部样式使用 `<style scoped>`
- 使用全局 CSS 变量（`--bg-*`、`--text-*` 等）
- 自动适配深色/浅色主题

## 快速使用指南

### ResponsiveButtonGroup

响应式按钮组组件，根据屏幕尺寸自动调整按钮布局。

**基本用法：**

```vue
<template>
  <responsive-button-group :buttons="buttons" />
</template>

<script>
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup.vue'

export default {
  components: { ResponsiveButtonGroup },
  data() {
    return {
      buttons: [
        { label: '按钮1', action: () => console.log('按钮1') },
        { label: '按钮2', action: () => console.log('按钮2') }
      ]
    }
  }
}
</script>
```

### ToastContainer

全局 Toast 通知系统，用于显示提示信息。

**基本用法：**

```vue
<template>
  <toast-container ref="toast" />
  <button @click="showToast">显示通知</button>
</template>

<script>
import ToastContainer from '../../components/ToastContainer.vue'

export default {
  components: { ToastContainer },
  methods: {
    showToast() {
      this.$refs.toast?.show('操作成功', 'success')
    }
  }
}
</script>
```

### WhatsNew

更新日志弹窗组件，用于展示版本更新内容。

**基本用法：**

```vue
<template>
  <whats-new ref="whatsNewRef" :tool-metadata="metadata" />
  <button @click="showChangelog">查看更新日志</button>
</template>

<script setup>
import { ref } from 'vue';
import WhatsNew from '../../components/WhatsNew/index.vue';
import { metadata } from './metadata';

const whatsNewRef = ref(null);

const showChangelog = () => {
  whatsNewRef.value?.show();
};
</script>
```

## 添加新组件

当添加新的通用组件时，请：

1. 在 `src/components/` 目录下创建组件文件
2. 在 `docs/通用组件文档/` 目录下创建对应的文档
3. 更新本文档的组件列表
4. 确保组件包含完整的使用示例和 API 说明

## 组件开发规范

详细的组件开发规范请查看 [组件开发规范](组件开发规范.md)。

### 命名规范

- 组件文件使用 PascalCase（如 `ToastContainer.vue`）
- 组件文档使用 PascalCase.md（如 `ToastContainer.md`）

### 组件结构

- 完整的 Props 说明
- 完整的 Methods 说明
- 完整的 Events 说明
- 使用示例代码
- 注意事项说明

### 样式规范

- 使用 `<style scoped>` 确保样式隔离
- 使用全局 CSS 变量
- 支持深色/浅色主题切换

### 文档规范

- 提供清晰的功能描述
- 提供完整的使用示例
- 说明 Props、Methods、Events
- 标注注意事项和最佳实践

## 相关文档

- [组件开发规范](组件开发规范.md) - 详细的组件开发规范
- [项目开发规范](../项目开发规范.md) - 项目整体开发规范
- [CSS 开发规范](../CSS开发规范.md) - 样式开发规范

本文档最后更新于：2026-03-23
