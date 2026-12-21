<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <Teleport to="body">
    <transition name="modal">
      <div v-if="isVisible" class="whats-new-overlay" @click.self="handleClose">
        <div class="whats-new-modal">
          <div class="modal-header">
            <div class="header-icon">
              🎉
            </div>
            <div class="header-content">
              <h2 class="modal-title">
                {{ toolMetadata.name }} 更新
              </h2>
              <div class="version-badge">
                v{{ toolMetadata.version }}
              </div>
            </div>
            <a
              class="update-link"
              :href="UPDATE_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              🔄 获取更新 v{{ EXTENSION_VERSION }}
            </a>
            <button class="close-btn" @click="handleClose">
              ✕
            </button>
          </div>

          <div class="modal-body">
            <div
              v-for="(log, index) in toolMetadata.changelogs"
              :key="log.version"
              class="changelog-section"
              :class="{ 'is-latest': index === 0 }"
            >
              <div class="changelog-header">
                <span class="changelog-version">v{{ log.version }}</span>
                <span class="changelog-date">{{ log.date }}</span>
                <span v-if="index === 0" class="latest-badge">最新</span>
              </div>

              <div v-if="log.features.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">✨</span>
                  <span>新增功能</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(feature, fIndex) in log.features" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(feature) }"
                  >
                    {{ formatItem(feature) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.improvements && log.improvements.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">⚡</span>
                  <span>改进优化</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(improvement, fIndex) in log.improvements" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(improvement) }"
                  >
                    {{ formatItem(improvement) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.fixes.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">🐛</span>
                  <span>问题修复</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(fix, fIndex) in log.fixes" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(fix) }"
                  >
                    {{ formatItem(fix) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.changes && log.changes.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">🔄</span>
                  <span>变更</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(change, fIndex) in log.changes" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(change) }"
                  >
                    {{ formatItem(change) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.deprecations && log.deprecations.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">⚠️</span>
                  <span>弃用功能</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(deprecation, fIndex) in log.deprecations" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(deprecation) }"
                  >
                    {{ formatItem(deprecation) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.removals && log.removals.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">🗑️</span>
                  <span>移除功能</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(removal, fIndex) in log.removals" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(removal) }"
                  >
                    {{ formatItem(removal) }}
                  </li>
                </ul>
              </div>

              <div v-if="log.security && log.security.length > 0" class="changelog-block">
                <div class="block-title">
                  <span class="block-icon">🔒</span>
                  <span>安全更新</span>
                </div>
                <ul class="block-list">
                  <li 
                    v-for="(security, fIndex) in log.security" 
                    :key="fIndex"
                    :class="{ 'sub-item': isSubItem(security) }"
                  >
                    {{ formatItem(security) }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn primary-btn" @click="handleClose">
              我知道了
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import type { ToolMetadata } from '../../tools/types';
import { useVersionStore } from '../../stores/versionStore';
import { UPDATE_URL, EXTENSION_VERSION } from '../../config/constants';

/**
 * WhatsNew 更新日志弹窗组件
 *
 * 用于在用户安装新版本后弹出更新日志
 * 组件挂载时自动检测版本并决定是否显示
 */

defineOptions({
  name: 'WhatsNew'
});

// ====================================
// Props
// ====================================

const props = defineProps<{
  toolMetadata: ToolMetadata;
}>();

// ====================================
// Store
// ====================================

const versionStore = useVersionStore();

// ====================================
// 响应式状态
// ====================================

/**
 * 是否显示弹窗
 */
const isVisible = ref(false);

// ====================================
// 版本检测逻辑
// ====================================

/**
 * 检测版本并决定是否显示弹窗
 */
const checkVersion = (): void => {
  const toolId = props.toolMetadata.id;
  const currentVersion = props.toolMetadata.version;

  if (versionStore.isFirstUse(toolId)) {
    versionStore.setVersion(toolId, currentVersion);
    return;
  }

  if (versionStore.isNewVersion(toolId, currentVersion)) {
    isVisible.value = true;
  }
};

/**
 * 处理关闭弹窗
 */
const handleClose = (): void => {
  isVisible.value = false;
  versionStore.setVersion(props.toolMetadata.id, props.toolMetadata.version);
};

/**
 * 手动显示弹窗
 * 供父组件通过 ref 调用
 */
const show = (): void => {
  isVisible.value = true;
};

/**
 * 判断是否为子项
 * @param item - 列表项文本
 * @returns 是否为子项（以 "  - " 开头）
 */
const isSubItem = (item: string): boolean => {
  return item.startsWith('  - ');
};

/**
 * 格式化列表项文本
 * @param item - 列表项文本
 * @returns 格式化后的文本（移除子项前缀）
 */
const formatItem = (item: string): string => {
  if (item.startsWith('  - ')) {
    return item.substring(4);
  }
  return item;
};

// ====================================
// 暴露方法
// ====================================

defineExpose({
  show
});

// ====================================
// 生命周期
// ====================================

onMounted(() => {
  checkVersion();
});
</script>

<style lang="scss" scoped>
@use '../../styles/index' as *;

// ====================================
// 遮罩层样式
// ====================================

.whats-new-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: 20px;
}

// ====================================
// 弹窗样式
// ====================================

.whats-new-modal {
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

// ====================================
// 头部样式
// ====================================

.modal-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 24px 16px;
  border-bottom: 1px solid var(--border-light);
}

.header-icon {
  font-size: 40px;
  flex-shrink: 0;
}

.header-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.modal-title {
  font-size: $font-size-h3;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.version-badge {
  background: var(--accent-light);
  color: var(--accent);
  padding: 4px 10px;
  border-radius: var(--radius-md);
  font-size: 12px;
  font-weight: 600;
}

.update-link {
  color: var(--accent);
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  padding: 4px 8px;
  border-radius: var(--radius-md);
  transition: all 0.2s;

  &:hover {
    background: var(--bg-hover);
    color: var(--accent-hover);
  }
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.2s;

  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }
}

// ====================================
// 内容区域样式
// ====================================

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}

.changelog-section {
  padding: 16px;
  background: var(--bg-page);
  border-radius: var(--radius-lg);
  margin-bottom: 12px;
  border: 1px solid var(--border-light);

  &:last-child {
    margin-bottom: 0;
  }

  &.is-latest {
    border-color: var(--accent);
    background: var(--accent-light);
  }
}

.changelog-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.changelog-version {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 15px;
}

.changelog-date {
  color: var(--text-secondary);
  font-size: 13px;
}

.latest-badge {
  background: var(--accent);
  color: white;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
}

.changelog-block {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.block-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 10px;
  font-size: 14px;
}

.block-icon {
  font-size: 16px;
}

.block-list {
  margin: 0;
  padding-left: 24px;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.8;

  li {
    margin-bottom: 4px;
    position: relative;

    &:last-child {
      margin-bottom: 0;
    }

    // 子项样式
    &.sub-item {
      list-style: none;
      padding-left: 20px;
      margin-top: 2px;
      color: var(--text-tertiary);
      
      &::before {
        content: '◦';
        position: absolute;
        left: 0;
        color: var(--text-tertiary);
      }
    }
  }
}

// ====================================
// 底部样式
// ====================================

.modal-footer {
  padding: 16px 24px 24px;
  display: flex;
  justify-content: center;
}

.btn {
  padding: 10px 24px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.primary-btn {
  background: var(--accent);
  color: white;

  &:hover {
    background: var(--accent-hover);
  }

  &:active {
    background: var(--accent-active);
  }
}

// ====================================
// 动画
// ====================================

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;

  .whats-new-modal {
    transition: transform 0.3s ease;
  }
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;

  .whats-new-modal {
    transform: scale(0.9);
  }
}
</style>
