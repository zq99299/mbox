<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="collapse-group">
    <slot />
  </div>
</template>

<script setup lang="ts">
/**
 * CollapseGroup 折叠面板分组组件
 *
 * 用于管理多个 CollapsePanel 的展开行为：
 * - multiple 模式：多个面板可同时展开
 * - single 模式：同一时间只能展开一个面板（手风琴效果）
 *
 * 通过 provide/inject 向子 CollapsePanel 注入状态管理，
 * 子面板通过 value prop 标识自身，由 Group 统一控制展开/折叠。
 *
 * @component
 */
import { ref, computed, provide } from 'vue';
import { COLLAPSE_GROUP_KEY } from './types';
import type { CollapseGroupType, CollapseGroupInject } from './types';

const props = withDefaults(defineProps<{
  /** 受控模式下的展开面板 value 列表，配合 v-model 使用 */
  modelValue?: string[];
  /** 非受控模式下的默认展开面板 value 列表 */
  defaultValue?: string[];
  /** 展开模式：multiple 允许多个面板同时展开，single 同一时间只能展开一个 */
  type?: CollapseGroupType;
  /** single 模式下是否允许全部折叠（点击已展开的面板是否关闭它） */
  collapsible?: boolean;
  /** 是否禁用所有子面板的交互 */
  disabled?: boolean;
}>(), {
  modelValue: undefined,
  defaultValue: undefined,
  type: 'multiple',
  collapsible: true,
  disabled: false,
});

const emit = defineEmits<{
  /** 展开面板列表变化时触发，用于 v-model */
  'update:modelValue': [value: string[]];
}>();

/** 非受控模式下的内部展开列表 */
const internalOpenItems = ref<string[]>(props.defaultValue ?? []);

/**
 * 当前展开的面板 value 列表
 * 受控模式（modelValue 传入）优先于内部状态
 */
const openItems = computed(() => {
  if (props.modelValue !== undefined) {
    return props.modelValue;
  }
  return internalOpenItems.value;
});

/**
 * 切换指定面板的展开/折叠状态
 * @param value - 目标面板的 value 标识
 */
const toggleItem = (value: string): void => {
  const current = [...openItems.value];
  const index = current.indexOf(value);

  if (props.type === 'single') {
    // single 模式：点击已展开的面板
    if (index !== -1) {
      if (props.collapsible) {
        // collapsible 允许关闭，清空展开列表
        const newValue: string[] = [];
        internalOpenItems.value = newValue;
        emit('update:modelValue', newValue);
      }
    } else {
      // 展开目标面板，关闭其他面板
      const newValue = [value];
      internalOpenItems.value = newValue;
      emit('update:modelValue', newValue);
    }
  } else {
    // multiple 模式：切换目标面板的展开状态
    if (index !== -1) {
      current.splice(index, 1);
    } else {
      current.push(value);
    }
    internalOpenItems.value = current;
    emit('update:modelValue', current);
  }
};

/** 注入上下文，供子 CollapsePanel 通过 inject 消费 */
const groupInject: CollapseGroupInject = {
  type: props.type,
  collapsible: props.collapsible,
  disabled: props.disabled,
  openItems,
  toggleItem,
};

provide(COLLAPSE_GROUP_KEY, groupInject);
</script>

<style scoped>
/* 分组容器：纵向排列，子面板间距 8px */
.collapse-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
