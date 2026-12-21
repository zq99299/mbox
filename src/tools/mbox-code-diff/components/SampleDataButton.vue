<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="sample-btn-wrapper">
    <button class="btn" @click="toggleMenu">
      📄 示例数据
    </button>
    <div v-show="showMenu" ref="menuRef" class="sample-menu">
      <!-- 搜索框 -->
      <div class="sample-menu-search">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索示例数据..."
          class="sample-menu-search-input"
        >
      </div>

      <!-- 示例列表 -->
      <div class="sample-menu-list">
        <div
          v-for="item in filteredSampleData"
          :key="item.id"
          class="sample-menu-item"
          @click="handleSelect(item)"
        >
          <span class="sample-menu-item-lang">{{ item.languageName }}</span>
          <span class="sample-menu-item-name">{{ item.name }}</span>
        </div>
      </div>

      <!-- 无搜索结果提示 -->
      <div v-if="filteredSampleData.length === 0" class="sample-menu-empty">
        未找到匹配的示例数据
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import {
  getAllSampleData,
  type SampleDataConfig
} from '../utils/sampleDataGenerator';

/**
 * 示例数据按钮组件
 *
 * 提供示例数据选择功能，支持搜索和分组显示
 */
defineOptions({
  name: 'SampleDataButton'
});

// ====================================
// Props 和 Emits
// ====================================

interface Emits {
  /**
   * 选择示例数据事件
   */
  (e: 'select', data: { oldCode: string; newCode: string; language: string }): void;
}

const emit = defineEmits<Emits>();

// ====================================
// 响应式状态
// ====================================

/**
 * 是否显示菜单
 */
const showMenu = ref<boolean>(false);

/**
 * 菜单引用
 */
const menuRef = ref<HTMLElement | null>(null);

/**
 * 搜索关键词
 */
const searchQuery = ref<string>('');

// ====================================
// 计算属性
// ====================================

/**
 * 所有示例数据
 */
const allSampleData = computed<SampleDataConfig[]>(() => getAllSampleData());

/**
 * 过滤后的示例数据
 */
const filteredSampleData = computed<SampleDataConfig[]>(() => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) {
    return allSampleData.value;
  }
  return allSampleData.value.filter(item =>
    item.name.toLowerCase().includes(query) ||
    item.languageName.toLowerCase().includes(query) ||
    item.id.toLowerCase().includes(query)
  );
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后添加事件监听
 */
onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
});

/**
 * 组件卸载前移除事件监听
 */
onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
});

// ====================================
// 方法
// ====================================

/**
 * 切换菜单显示状态
 */
const toggleMenu = (): void => {
  showMenu.value = !showMenu.value;
  if (showMenu.value) {
    searchQuery.value = '';
  }
};

/**
 * 处理文档点击事件
 * @param e - 点击事件
 */
const handleDocumentClick = (e: Event): void => {
  const target = e.target as Node;
  if (showMenu.value && menuRef.value && !menuRef.value.contains(target)) {
    const wrapper = (e.target as Element).closest('.sample-btn-wrapper');
    if (!wrapper) {
      showMenu.value = false;
    }
  }
};

/**
 * 处理选择示例数据
 * @param item - 示例数据配置
 */
const handleSelect = (item: SampleDataConfig): void => {
  emit('select', {
    oldCode: item.oldCode,
    newCode: item.newCode,
    language: item.language
  });
  showMenu.value = false;
};
</script>

<style lang="scss">
@use './SampleDataButton' as *;
</style>
