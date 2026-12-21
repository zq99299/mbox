<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div
    :id="id"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-animated="animated"
    class="collapse-panel"
  >
    <div
      class="collapse-panel-header"
      :aria-expanded="isOpen"
      :aria-controls="contentId"
      role="button"
      :tabindex="isDisabled ? -1 : 0"
      @click="toggle"
      @keydown.enter="toggle"
      @keydown.space.prevent="toggle"
    >
      <div class="collapse-panel-header-content">
        <slot name="header" :open="isOpen" :toggle="toggle">
          <span class="collapse-panel-title" />
        </slot>
      </div>
      <svg
        class="collapse-panel-chevron"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M6 9L12 15L18 9"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <div
      :id="contentId"
      class="collapse-panel-content"
      role="region"
      :aria-labelledby="headerId"
    >
      <div class="collapse-panel-content-inner">
        <slot :open="isOpen" />
      </div>
    </div>

    <div v-if="$slots.footer" class="collapse-panel-footer">
      <slot name="footer" :open="isOpen" />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * CollapsePanel 折叠面板组件
 *
 * 支持三种使用模式：
 * 1. 独立使用：通过 defaultOpen 控制初始展开状态
 * 2. 受控模式：通过 v-model:open 双向绑定展开状态
 * 3. 分组模式：配合 CollapseGroup 使用，通过 value 标识，由 Group 统一管理展开状态
 *
 * @component
 */
import { ref, computed, inject, onMounted, useId } from 'vue';
import { COLLAPSE_GROUP_KEY } from './types';
import type { CollapseGroupInject } from './types';

const props = withDefaults(defineProps<{
  /** 受控模式下的展开状态，配合 v-model:open 使用 */
  open?: boolean;
  /** 非受控模式下的默认展开状态 */
  defaultOpen?: boolean;
  /** 在 CollapseGroup 中的唯一标识，用于 Group 管理展开状态 */
  value?: string;
  /** 是否禁用折叠交互 */
  disabled?: boolean;
  /** 面板根元素的 id 属性 */
  id?: string;
  /** 是否启用展开折叠动画 */
  animated?: boolean;
}>(), {
  open: undefined,
  defaultOpen: true,
  value: undefined,
  disabled: false,
  id: undefined,
  animated: true,
});

const emit = defineEmits<{
  /** 展开/折叠状态变化时触发，用于 v-model:open */
  'update:open': [value: boolean];
}>();

/** 生成唯一的 ARIA 关联 id */
const uid = useId();
const headerId = computed(() => `collapse-header-${uid}`);
const contentId = computed(() => `collapse-content-${uid}`);

/** 尝试注入 CollapseGroup 提供的上下文，独立使用时为 null */
const group = inject<CollapseGroupInject | null>(COLLAPSE_GROUP_KEY, null);

/** 非受控模式下的内部展开状态 */
const internalOpen = ref(props.defaultOpen);

/**
 * 当前面板是否展开
 * 优先级：Group 模式 > 受控模式（v-model:open）> 内部状态
 */
const isOpen = computed(() => {
  if (group && props.value !== undefined) {
    return group.openItems.value.includes(props.value);
  }
  if (props.open !== undefined) {
    return props.open;
  }
  return internalOpen.value;
});

/**
 * 是否禁用交互
 * 自身 disabled 或 Group 级别 disabled 均生效
 */
const isDisabled = computed(() => {
  if (props.disabled) return true;
  if (group?.disabled) return true;
  return false;
});

/** 切换展开/折叠状态 */
const toggle = (): void => {
  if (isDisabled.value) return;

  if (group && props.value !== undefined) {
    group.toggleItem(props.value);
    return;
  }

  const newValue = !isOpen.value;
  internalOpen.value = newValue;
  emit('update:open', newValue);
};

/**
 * 挂载时，若处于 Group 模式且 defaultOpen 为 true，
 * 将自身 value 注册到 Group 的 openItems 中
 */
onMounted(() => {
  if (group && props.value !== undefined && props.defaultOpen) {
    if (!group.openItems.value.includes(props.value)) {
      group.openItems.value = [...group.openItems.value, props.value];
    }
  }
});
</script>

<style scoped>
/* 面板根容器：圆角卡片 + clip 裁剪（不创建 BFC，避免滚动容器内布局异常） */
.collapse-panel {
  border: 1px solid var(--border-light);
  border-radius: 12px;
  overflow: clip;
  background: var(--bg-card);
}

/* 面板头部：可点击区域，包含标题内容和展开箭头 */
.collapse-panel-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  user-select: none;
}

/* 折叠状态下移除头部底部分割线 */
.collapse-panel[data-state="closed"] .collapse-panel-header {
  border-bottom: none;
}

/* 头部内容区域：占据剩余空间，通过 slot 接收自定义标题 */
.collapse-panel-header-content {
  flex: 1;
  min-width: 0;
}

/* 键盘聚焦时的可见轮廓 */
.collapse-panel-header:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* 展开箭头图标 */
.collapse-panel-chevron {
  flex-shrink: 0;
  color: var(--text-secondary);
}

/* 展开状态下箭头旋转 180° */
.collapse-panel[data-state="open"] .collapse-panel-chevron {
  transform: rotate(180deg);
}

/* 内容区域：通过 grid-template-rows 0fr/1fr 控制展开折叠 */
.collapse-panel-content {
  display: grid;
  grid-template-rows: 0fr;
}

.collapse-panel[data-animated="true"] .collapse-panel-content {
  transition: grid-template-rows 0.2s ease;
}

.collapse-panel[data-state="open"] .collapse-panel-content {
  grid-template-rows: 1fr;
}

/* 内容内层：overflow:hidden 配合 grid 0fr 实现内容折叠 */
.collapse-panel-content-inner {
  overflow: hidden;
}

/* 底部区域：仅在传入 footer slot 时渲染 */
.collapse-panel-footer {
  border-top: 1px solid var(--border-light);
  padding: 8px 16px;
}
</style>
