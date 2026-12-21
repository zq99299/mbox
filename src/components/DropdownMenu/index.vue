<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div 
    ref="dropdownRef" 
    class="dropdown-menu"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <button
      ref="triggerRef"
      class="dropdown-trigger icon-btn"
      :title="title"
      @click.stop="handleTriggerClick"
    >
      <span v-if="icon">{{ icon }}</span>
      <span v-if="label">{{ label }}</span>
      <span class="dropdown-arrow">▼</span>
    </button>
    
    <div 
      v-show="isOpen" 
      ref="contentRef" 
      class="dropdown-content" 
      :class="{ 'dropdown-right': shouldAlignRight }"
    >
      <template v-for="(item, index) in visibleItems" :key="item.id || index">
        <div
          v-if="!item.divider || shouldShowDivider(index)"
          :class="[
            'dropdown-item',
            { 
              'divider': item.divider,
              'danger': item.danger
            }
          ]"
          :title="item.title"
          @click.stop="handleItemClick(item)"
        >
          <span v-if="item.icon && !item.divider">{{ item.icon }}</span>
          <span v-if="!item.divider">{{ item.label }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
/**
 * DropdownMenu 下拉菜单组件
 * 
 * @description 通用下拉菜单组件，支持点击和悬停两种触发方式，
 *              具有智能定位、分隔线、危险操作样式等功能
 * @author MBox Team
 * @updated 2026-04-11
 */
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import type { DropdownMenuItem, DropdownMenuProps } from './types';
import { TRIGGER_TYPE } from './types';

const props = withDefaults(defineProps<DropdownMenuProps>(), {
  trigger: TRIGGER_TYPE.CLICK
});

/** 下拉菜单展开状态 */
const isOpen = ref(false);

/** 下拉菜单根元素引用 */
const dropdownRef = ref<HTMLElement | null>(null);

/** 触发按钮元素引用 */
const triggerRef = ref<HTMLElement | null>(null);

/** 下拉内容元素引用 */
const contentRef = ref<HTMLElement | null>(null);

/** 是否右对齐显示（当右侧空间不足时） */
const shouldAlignRight = ref(false);

/** 关闭定时器，用于 hover 模式下的延迟关闭 */
let closeTimeout: ReturnType<typeof setTimeout> | null = null;

/**
 * 可见的菜单项列表
 * @description 过滤掉 visible 为 false 的菜单项
 */
const visibleItems = computed(() => {
  return props.items.filter(item => item.visible !== false);
});

/**
 * 判断分隔线是否应该显示
 * @param index - 菜单项索引
 * @returns 是否显示分隔线
 * @description 分隔线只在前后都有非分隔线项时才显示
 */
const shouldShowDivider = (index: number): boolean => {
  const items = visibleItems.value;
  const item = items[index];
  
  if (!item.divider) return false;
  
  const hasPrevItem = index > 0 && !items[index - 1].divider;
  const hasNextItem = index < items.length - 1 && !items[index + 1].divider;
  
  return hasPrevItem && hasNextItem;
};

/**
 * 检查并设置下拉菜单位置
 * @description 当右侧空间不足时，自动切换为右对齐显示
 */
const checkPosition = (): void => {
  if (!triggerRef.value || !contentRef.value) return;
  
  const triggerRect = triggerRef.value.getBoundingClientRect();
  const contentWidth = contentRef.value.offsetWidth;
  const viewportWidth = window.innerWidth;
  
  shouldAlignRight.value = triggerRect.right + contentWidth > viewportWidth;
};

/**
 * 切换下拉菜单展开状态
 * @description 展开时自动检查位置并调整对齐方式
 */
const toggleDropdown = async (): Promise<void> => {
  isOpen.value = !isOpen.value;
  
  if (isOpen.value) {
    await nextTick();
    checkPosition();
  }
};

/**
 * 处理触发按钮点击事件
 * @description 仅在 click 触发模式下生效
 */
const handleTriggerClick = (): void => {
  if (props.trigger === TRIGGER_TYPE.CLICK) {
    toggleDropdown();
  }
};

/**
 * 处理鼠标进入事件
 * @description 仅在 hover 触发模式下生效，取消待执行的关闭操作并展开菜单
 */
const handleMouseEnter = async (): Promise<void> => {
  if (props.trigger === TRIGGER_TYPE.HOVER) {
    if (closeTimeout) {
      clearTimeout(closeTimeout);
      closeTimeout = null;
    }
    isOpen.value = true;
    await nextTick();
    checkPosition();
  }
};

/**
 * 处理鼠标离开事件
 * @description 仅在 hover 触发模式下生效，延迟 150ms 后关闭菜单
 */
const handleMouseLeave = (): void => {
  if (props.trigger === TRIGGER_TYPE.HOVER) {
    closeTimeout = setTimeout(() => {
      isOpen.value = false;
    }, 150);
  }
};

/**
 * 处理菜单项点击事件
 * @param item - 被点击的菜单项
 * @description 执行菜单项的 action 回调并关闭菜单
 */
const handleItemClick = (item: DropdownMenuItem): void => {
  if (item.disabled || item.divider) return;
  
  if (item.action) {
    item.action();
  }
  
  isOpen.value = false;
};

/**
 * 处理点击外部区域事件
 * @param event - 点击事件对象
 * @description 点击组件外部区域时关闭菜单
 */
const handleClickOutside = (event: Event): void => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isOpen.value = false;
  }
};

// 组件挂载时添加全局点击事件监听
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

// 组件卸载时清理事件监听和定时器
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  if (closeTimeout) {
    clearTimeout(closeTimeout);
  }
});
</script>

<style lang="scss" scoped>
@use '../../styles/variables' as *;

.dropdown-menu {
  position: relative;
  display: inline-block;
}

.dropdown-trigger {
  display: flex;
  align-items: center;
  gap: $spacing-4;
}

.dropdown-arrow {
  font-size: $font-size-nano;
  margin-left: $spacing-2;
}

.dropdown-content {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: $spacing-4;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  min-width: 150px;
  z-index: 1000;
  
  &.dropdown-right {
    left: auto;
    right: 0;
  }
}

.dropdown-item {
  padding: $spacing-8 $spacing-12;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: $spacing-8;
  font-size: $font-size-body-sm;
  color: var(--text-primary);
  white-space: nowrap;
  
  &:hover:not(.divider) {
    background: var(--bg-hover);
    color: var(--accent);
  }
  
  &.divider {
    height: 1px;
    padding: 0;
    margin: $spacing-4 0;
    background: var(--border-light);
    cursor: default;
  }
  
  &.danger {
    color: var(--danger);
    
    &:hover {
      background: var(--danger-light);
    }
  }
  
  &:first-child:not(.divider) {
    border-radius: var(--radius-md) var(--radius-md) 0 0;
  }
  
  &:last-child:not(.divider) {
    border-radius: 0 0 var(--radius-md) var(--radius-md);
  }
}
</style>
