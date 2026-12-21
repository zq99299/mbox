<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div 
    ref="wrapperRef"
    class="tooltip-wrapper"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 包裹模式：使用 default slot -->
    <slot v-if="$slots.default" />
    <!-- 图标模式：使用 icon prop、#icon slot 或默认 SVG 小问号 -->
    <span v-else class="tooltip-icon">
      <slot name="icon">
        <template v-if="icon">{{ icon }}</template>
        <svg
          v-else
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line
            x1="12"
            y1="17"
            x2="12.01"
            y2="17"
          />
        </svg>
      </slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import type { TooltipProps } from './types';
import { tooltipManager } from './tooltipManager';

/**
 * Tooltip 提示组件
 * 
 * 支持两种模式：
 * - 包裹模式：用 Tooltip 包裹触发元素
 * - 图标模式：通过 icon prop 或 #icon slot 渲染图标触发器
 * 
 * 采用单例共享 Tooltip 模式：全局只有 1 个 DOM 元素，所有实例共享。
 * 触发时将内容写入共享元素并定位，避免大量使用时产生冗余 DOM。
 * 
 * @component
 */
defineOptions({
  name: 'AppTooltip'
});

const props = withDefaults(defineProps<TooltipProps>(), {
  placement: 'top',
  delay: 200,
});

const emit = defineEmits<{
  (e: 'show'): void;
  (e: 'hide'): void;
}>();

/** 触发元素引用 */
const wrapperRef = ref<HTMLElement | null>(null);

/** 鼠标进入，延迟显示提示框 */
const handleMouseEnter = (): void => {
  if (!wrapperRef.value) return;
  tooltipManager.show(wrapperRef.value, {
    content: props.content,
    placement: props.placement,
    contentClass: props.contentClass,
    contentStyle: props.contentStyle,
    delay: props.delay,
  });
  emit('show');
};

/** 鼠标离开，立即隐藏提示框 */
const handleMouseLeave = (): void => {
  tooltipManager.hide();
  emit('hide');
};

onBeforeUnmount(() => {
  tooltipManager.hide();
});
</script>

<style lang="scss">
// 触发区域容器：inline-block 避免在行内使用时换行
.tooltip-wrapper {
  display: inline-block;
}

// 提示框内容（全局共享单例元素）
.app-tooltip-content {
  z-index: 10000;
  padding: 6px 12px;
  font-size: 12px;
  line-height: 1.5;
  white-space: nowrap;
  color: var(--text-primary);
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  pointer-events: none;
  animation: tooltip-fade-in 0.15s ease-out;

  // 箭头气泡效果
  &::after {
    content: '';
    position: absolute;
    border: 5px solid transparent;
  }

  // top 方向：箭头在底部朝下
  &.tooltip-top::after {
    bottom: -10px;
    left: var(--arrow-offset-x, 50%);
    transform: translateX(-50%);
    border-top-color: var(--bg-card);
  }

  // bottom 方向：箭头在顶部朝上
  &.tooltip-bottom::after {
    top: -10px;
    left: var(--arrow-offset-x, 50%);
    transform: translateX(-50%);
    border-bottom-color: var(--bg-card);
  }

  // left 方向：箭头在右侧朝右
  &.tooltip-left::after {
    right: -10px;
    top: var(--arrow-offset-y, 50%);
    transform: translateY(-50%);
    border-left-color: var(--bg-card);
  }

  // right 方向：箭头在左侧朝左
  &.tooltip-right::after {
    left: -10px;
    top: var(--arrow-offset-y, 50%);
    transform: translateY(-50%);
    border-right-color: var(--bg-card);
  }
}

// 图标模式触发器
.tooltip-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--text-tertiary);
  opacity: 0.5;
  cursor: help;
  transition: opacity 0.2s;
  vertical-align: -2px;

  &:hover {
    opacity: 0.9;
  }
}

@keyframes tooltip-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
