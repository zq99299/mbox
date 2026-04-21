# ResponsiveButtonGroup 组件

> **创建日期**：2026-04-08
> **最后更新**：2026-04-08

## 概述

ResponsiveButtonGroup 是一个响应式按钮组组件，用于在容器宽度变化时自动调整按钮的显示方式。当容器宽度不足以显示所有按钮时，多余的按钮会自动隐藏到"更多"下拉菜单中。

## 功能特性

- ✅ 自动响应式布局，根据容器宽度动态调整可见按钮数量
- ✅ 支持设置最小可见按钮数量，确保至少显示指定数量的按钮
- ✅ 支持监听父容器宽度变化，适用于可调整宽度的布局场景
- ✅ 支持按钮图标和文本的灵活组合
- ✅ "更多"下拉菜单支持点击外部自动关闭
- ✅ 使用全局 CSS 变量，自动适配深色/浅色主题
- ✅ 防止按钮被挤压，保持按钮宽度固定


## 组件位置

```
src/components/ResponsiveButtonGroup/
├── index.vue       # 组件本体
└── types.ts        # ButtonConfig 等类型
```

## Props

### buttons
- **类型**：`Array`
- **是否必需**：是
- **默认值**：`() => []`
- **说明**：按钮数组，每个按钮对象包含以下属性：
  - `id` (String) - 按钮唯一标识
  - `icon` (String) - 按钮图标（emoji 或其他字符）
  - `label` (String) - 按钮文本
  - `title` (String) - 按钮提示文本
  - `className` (String) - 按钮自定义类名，默认值为 'icon-btn'
  - `action` (Function) - 按钮点击回调函数

### minVisibleButtons
- **类型**：`Number`
- **是否必需**：否
- **默认值**：`2`
- **说明**：最小可见按钮数量，当容器变窄时，至少会显示指定数量的按钮

### parentContainerRef
- **类型**：`Object`
- **是否必需**：否
- **默认值**：`null`
- **说明**：父容器的引用，用于监听父容器宽度变化。适用于左右栏可调整宽度的场景

## Computed

### hasOverflowButtons
- **返回值**：`Boolean`
- **说明**：是否有溢出的按钮需要显示在"更多"菜单中

### overflowButtons
- **返回值**：`Array`
- **说明**：溢出的按钮列表

## Methods

该组件不提供任何公共方法供外部调用。

## Events

### button-click
- **参数**：`btn` (Object) - 被点击的按钮对象
- **说明**：当按钮被点击时触发

## 使用示例

### 基础使用

```vue
<template>
  <div class="panel-header">
    <div class="panel-header-left">
      <span>📝</span> 输入 JSON
    </div>
    <div class="panel-header-right" ref="headerRightRef">
      <responsive-button-group
        :buttons="inputPanelButtons"
        :min-visible-buttons="2"
        :parent-container-ref="$refs.headerRightRef"
      />
    </div>
  </div>
</template>

<script>
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup.vue';

export default {
  components: { ResponsiveButtonGroup },
  data() {
    return {
      inputPanelButtons: [
        {
          id: 'format',
          icon: '✨',
          label: '格式化',
          title: '格式化',
          action: this.formatInput
        },
        {
          id: 'compress',
          icon: '📦',
          label: '压缩',
          title: '压缩',
          action: this.compressInput
        },
        {
          id: 'copy',
          icon: '📋',
          label: '复制',
          title: '复制',
          action: this.copyInput
        },
        {
          id: 'paste',
          icon: '📋',
          label: '粘贴',
          title: '粘贴',
          action: this.pasteFromClipboard
        },
        {
          id: 'clear',
          icon: '🗑️',
          label: '清空',
          title: '清空',
          action: this.clearJson
        },
        {
          id: 'load',
          icon: '📁',
          label: '加载文件',
          title: '从文件加载',
          action: this.loadFile
        }
      ],
      headerRightRef: null
    };
  },
  methods: {
    formatInput() {
      console.log('格式化');
    },
    compressInput() {
      console.log('压缩');
    },
    copyInput() {
      console.log('复制');
    },
    pasteFromClipboard() {
      console.log('粘贴');
    },
    clearJson() {
      console.log('清空');
    },
    loadFile() {
      console.log('加载文件');
    }
  }
};
</script>

<style scoped>
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.panel-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-header-right {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}
</style>
```

### 监听按钮点击事件

```vue
<template>
  <div class="app">
    <responsive-button-group
      :buttons="buttons"
      :min-visible-buttons="2"
      :parent-container-ref="$refs.containerRef"
      @button-click="handleButtonClick"
    />
  </div>
</template>

<script>
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup.vue';

export default {
  components: { ResponsiveButtonGroup },
  data() {
    return {
      containerRef: null,
      buttons: [
        {
          id: 'save',
          icon: '💾',
          label: '保存',
          title: '保存',
          action: () => console.log('保存')
        },
        {
          id: 'export',
          icon: '📤',
          label: '导出',
          title: '导出',
          action: () => console.log('导出')
        }
      ]
    };
  },
  methods: {
    handleButtonClick(btn) {
      console.log('按钮被点击:', btn.id);
    }
  }
};
</script>
```

### 仅使用图标按钮

```vue
<template>
  <responsive-button-group
    :buttons="iconButtons"
    :min-visible-buttons="3"
  />
</template>

<script>
export default {
  data() {
    return {
      iconButtons: [
        {
          id: 'add',
          icon: '➕',
          title: '添加',
          action: () => console.log('添加')
        },
        {
          id: 'edit',
          icon: '✏️',
          title: '编辑',
          action: () => console.log('编辑')
        },
        {
          id: 'delete',
          icon: '🗑️',
          title: '删除',
          action: () => console.log('删除')
        }
      ]
    };
  }
};
</script>
```

### 自定义按钮样式

```vue
<template>
  <responsive-button-group
    :buttons="customButtons"
    :min-visible-buttons="1"
  />
</template>

<script>
export default {
  data() {
    return {
      customButtons: [
        {
          id: 'primary',
          icon: '✅',
          label: '确认',
          title: '确认操作',
          className: 'btn-primary',
          action: () => console.log('确认')
        },
        {
          id: 'danger',
          icon: '⚠️',
          label: '警告',
          title: '警告操作',
          className: 'btn-danger',
          action: () => console.log('警告')
        }
      ]
    };
  }
};
</script>

<style scoped>
.btn-primary {
  background: var(--accent);
  color: white;
  border: none;
}

.btn-primary:hover {
  background: var(--accent-hover);
}

.btn-danger {
  background: var(--danger);
  color: white;
  border: none;
}

.btn-danger:hover {
  background: var(--danger-hover);
}
</style>
```

## 样式说明

组件使用全局 CSS 变量，自动适配主题：
- `--bg-card` - 通知卡片背景色
- `--border-light` - 边框颜色
- `--text-primary` - 文字颜色
- `--accent` - 强调色（用于悬停状态）
- `--radius-md` - 圆角大小
- `--shadow-md` - 阴影效果

### SCSS 使用

组件内部样式使用 `<style lang="scss" scoped>`，支持 SCSS 嵌套语法：
```vue
<style lang="scss" scoped>
.responsive-button-group {
  display: flex;
  align-items: center;
  gap: 4px;

  .visible-buttons {
    display: flex;
    gap: 4px;
  }
}
</style>
```

### 深色主题

组件自动支持深色主题，使用以下变量：

```css
.dark .more-menu {
  background: var(--bg-code);
  border-color: var(--border-dark);
}

.dark .more-menu-item {
  color: var(--text-secondary);
}

.dark .more-menu-item:hover {
  background: var(--border-dark);
}
```

### 自定义样式

如果需要自定义按钮样式，可以通过 `className` 属性传递自定义类名：

```vue
<responsive-button-group
  :buttons="[
    {
      id: 'custom',
      icon: '🎨',
      label: '自定义',
      className: 'my-custom-btn',
      action: () => {}
    }
  ]"
/>
```

```css
.my-custom-btn {
  background: #custom-color;
  border: 2px solid #custom-border;
  padding: 8px 16px;
}
```

## 注意事项

### 1. 父容器监听

在可调整宽度的布局场景中（如左右分栏），需要传递 `parentContainerRef` 来监听父容器宽度变化：

```vue
<div class="panel-header-right" ref="headerRightRef">
  <responsive-button-group
    :parent-container-ref="$refs.headerRightRef"
    :buttons="buttons"
  />
</div>
```

### 2. 按钮宽度计算

组件会自动测量每个按钮的实际宽度，包括：
- 图标宽度
- 文本宽度
- 内边距和边框

确保按钮内容不会因为过长而影响布局。

### 3. 最小可见按钮

`minVisibleButtons` 属性确保至少显示指定数量的按钮，即使容器非常窄也不会完全隐藏所有按钮。

### 4. 性能优化

- 使用 `ResizeObserver` 监听容器变化，性能优于 `window.resize`
- 按钮引用使用数组存储，避免频繁的 DOM 操作
- 宽度测量结果缓存，减少重复计算

### 5. 事件冒泡

组件内部使用 `.stop` 修饰符阻止事件冒泡，避免影响父组件的事件处理。

### 6. ref 调用

组件方法通过 `$refs` 调用，使用可选链操作符避免错误：

```javascript
this.$refs.toastContainer?.showToast('消息', 'success');
```

## 最佳实践

### 1. 按钮配置

建议为每个按钮配置完整的属性：

```javascript
{
  id: 'unique-id',        // 唯一标识，便于调试和追踪
  icon: '🎨',           // 图标（emoji 或其他字符）
  label: '按钮文本',      // 显示的文本
  title: '提示文本',      // 鼠标悬停时显示的提示
  className: 'custom-class', // 自定义样式类名
  action: () => {}        // 点击回调函数
}
```

### 2. 容器布局

确保父容器有足够的宽度：

```css
.panel-header-right {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}
```

### 3. 响应式设计

- 设置合理的 `minVisibleButtons` 值（通常为 2-3）
- 在移动端或窄屏设备上测试组件表现
- 考虑不同语言下按钮文本长度的差异

### 4. 无障碍访问

- 为按钮提供清晰的 `title` 属性
- 使用语义化的图标（如 emoji）
- 确保按钮有足够的点击区域

### 5. 性能考虑

- 避免在 `action` 回调中执行耗时操作
- 对于异步操作，考虑添加加载状态
- 避免频繁更新 `buttons` 数组导致重复计算

### 6. 错误处理

在 `action` 回调中添加错误处理：

```javascript
{
  id: 'save',
  icon: '💾',
  label: '保存',
  title: '保存',
  action: async () => {
    try {
      await saveData();
      this.$refs.toastContainer?.showToast('保存成功', 'success');
    } catch (error) {
      this.$refs.toastContainer?.showToast('保存失败：' + error.message, 'error');
    }
  }
}
```

### 7. 国际化

如果需要支持多语言，建议将按钮文本提取到语言文件中：

```javascript
import { t } from '../../i18n';

const buttons = [
  {
    id: 'format',
    icon: '✨',
    label: t('buttons.format'),
    title: t('buttons.formatTooltip'),
    action: this.formatInput
  }
];
```

## 常见问题

### Q: 为什么按钮没有自动隐藏到"更多"菜单中？

A: 检查以下几点：
1. 确保容器宽度确实不足以显示所有按钮
2. 检查 `minVisibleButtons` 设置是否合理
3. 确保按钮内容不会因为过长而影响布局
4. 查看浏览器控制台是否有错误

### Q: "更多"按钮点击后没有反应？

A: 检查以下几点：
1. 确认 `hasOverflowButtons` 计算属性是否正确
2. 检查 `showMoreMenu` 状态是否正确更新
3. 查看浏览器控制台是否有错误
4. 确认事件监听器是否正确设置

### Q: 父容器宽度变化时按钮没有响应？

A: 检查以下几点：
1. 确认 `parentContainerRef` 是否正确传递
2. 确认父容器是否正确设置了 `ref`
3. 检查 `ResizeObserver` 是否正确设置
4. 查看浏览器控制台是否有错误

### Q: 如何禁用某个按钮？

A: 可以在按钮配置中添加 `disabled` 属性，然后修改组件逻辑：

```javascript
{
  id: 'save',
  icon: '💾',
  label: '保存',
  title: '保存',
  disabled: true,  // 添加禁用状态
  action: () => console.log('保存')
}
```

然后在模板中添加禁用样式：

```vue
<button
  :class="['btn', { 'disabled': btn.disabled }]"
  :disabled="btn.disabled"
>
  <span v-if="btn.icon">{{ btn.icon }}</span>
  <span v-if="btn.label">{{ btn.label }}</span>
</button>
```

```css
.btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn.disabled:hover {
  background: var(--bg-card);
}
```

## 相关链接

- [全局 CSS 文档](组件开发规范.md#全局-css-开发规范)
- [组件汇总文档](组件开发规范.md)
- [ToastContainer 组件文档](./ToastContainer.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-08 | v1.0.0 | 初始创建 |
