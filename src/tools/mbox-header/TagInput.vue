<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="tag-input">
    <span v-for="value in values" :key="value" class="tag-input-tag">
      {{ value }}
      <button class="tag-input-remove" type="button" @click="emit('remove', value)">×</button>
    </span>
    <input
      v-model="draft"
      class="input tag-input-field"
      :placeholder="placeholder"
      type="text"
      @keydown.enter.prevent="commit"
      @blur="commit"
    >
  </div>
</template>

<script setup lang="ts">
/**
 * 标签输入组件
 *
 * 域名等多值输入：回车/失焦提交，点 × 移除；归一化由父组件处理
 */
import { ref } from 'vue';

defineOptions({ name: 'TagInput' });

defineProps<{
  /** 已有标签列表 */
  values: string[];
  /** 输入框占位文案 */
  placeholder?: string;
}>();

const emit = defineEmits<{
  add: [value: string];
  remove: [value: string];
}>();

const draft = ref('');

/** 提交当前输入 */
const commit = (): void => {
  const value = draft.value.trim();
  if (value) {
    emit('add', value);
  }
  draft.value = '';
};
</script>
