<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="code-diff-container">
    <!-- 头部区域：标题和操作按钮 -->
    <div class="header">
      <div class="title-section">
        <div class="logo-icon-sm" />
        <div class="title-text">
          <div class="title-main">
            Code Diff
            <span class="version-badge">v{{ metadata.version }}</span>
          </div>
          <div class="title-sub">
            代码对比 · 语法高亮 · 多语言支持
          </div>
        </div>
      </div>
      <!-- 操作按钮组 -->
      <div class="actions">
        <div class="btn-group">
          <!-- 语言选择按钮 -->
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleLanguageMenu">
              🌐 {{ codeDiffStore.languageDisplay }}
              <span v-if="currentLanguageSupportsFormatting" class="format-badge-inline" title="支持格式化">✨</span>
            </button>
            <!-- 语言菜单 -->
            <div v-show="showLanguageMenu" ref="languageMenu" class="sample-menu language-menu">
              <!-- 搜索框 -->
              <div class="language-search">
                <input
                  v-model="languageSearchQuery"
                  type="text"
                  placeholder="搜索语言..."
                  class="language-search-input"
                >
              </div>

              <!-- 专用 Worker 语言（完整功能） -->
              <div
                v-for="lang in filteredDedicatedLanguages"
                :key="lang.id"
                class="sample-menu-item"
                :class="{ 'active': codeDiffStore.selectedLanguage === lang.id }"
                @click="selectLanguage(lang.id)"
              >
                <span class="lang-name">{{ lang.name }}</span>
                <span v-if="lang.supportsFormatting" class="format-badge" title="支持格式化">✨</span>
              </div>

              <!-- 分隔线 -->
              <div v-if="filteredOtherLanguages.length > 0" class="sample-menu-divider" />

              <!-- 其他语言（基础语法高亮） -->
              <div
                v-for="lang in filteredOtherLanguages"
                :key="lang.id"
                class="sample-menu-item"
                :class="{ 'active': codeDiffStore.selectedLanguage === lang.id }"
                @click="selectLanguage(lang.id)"
              >
                <span class="lang-name">{{ lang.name }}</span>
                <span v-if="lang.supportsFormatting" class="format-badge" title="支持格式化">✨</span>
              </div>

              <!-- 无搜索结果提示 -->
              <div v-if="filteredLanguages.length === 0" class="sample-menu-empty">
                未找到匹配的语言
              </div>
            </div>
          </div>
        </div>
        <div class="btn-group">
          <!-- 示例数据按钮 -->
          <SampleDataButton @select="handleSampleDataSelect" />
        </div>
        <div class="btn-group">
          <button class="btn" title="更新日志" @click="showWhatsNew">
            📋 更新
          </button>
          <button class="btn" title="用户指南" @click="openUserGuide">
            📖 指南
          </button>
          <button class="btn" @click="themeStore.toggleTheme">
            <span v-if="themeStore.theme === 'dark'">☀️ 亮色</span>
            <span v-else>🌙 深色</span>
          </button>
          <button class="btn" title="显示设置" @click="showSettingsPanel = true">
            ⚙️ 设置
          </button>
        </div>
      </div>
    </div>

    <!-- 状态栏：显示当前状态 -->
    <div class="status-bar">
      <div class="status-left">
        <div class="status-item">
          <span class="status-text">语言: {{ codeDiffStore.languageDisplay }}</span>
        </div>
        <div class="status-item">
          <span class="status-text">模式: {{ codeDiffStore.editorSettings.renderSideBySide ? '并排' : '行内' }}</span>
        </div>
      </div>
      <div class="status-right">
        <div v-if="lastUpdateTime" class="status-item" title="最后更新时间">
          <span class="status-icon">🕐</span>
          <span class="status-text">{{ lastUpdateTime }}</span>
        </div>
      </div>
    </div>

    <!-- 内容区域：工具栏和编辑器 -->
    <div class="content-area">
      <!-- 工具栏区域 -->
      <div class="toolbar-area">
        <!-- 左侧工具栏：旧代码操作 -->
        <div class="toolbar-left">
          <EditableLabel
            v-model="codeDiffStore.leftPanelTitle"
            :min-width="60"
            :max-width="200"
          />
          <div ref="leftPanelHeaderRightRef" class="toolbar-buttons">
            <responsive-button-group :buttons="leftPanelButtons" :min-visible-buttons="2" :parent-container-ref="leftPanelHeaderRightRef" />
          </div>
          <input
            ref="leftFileInput"
            type="file"
            accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt"
            style="display: none;"
            @change="handleLeftFileUpload"
          >
        </div>
        <!-- 中间占位：对应编辑器分割条 -->
        <div class="toolbar-spacer" />
        <!-- 右侧工具栏：新代码操作 -->
        <div class="toolbar-right">
          <EditableLabel
            v-model="codeDiffStore.rightPanelTitle"
            :min-width="60"
            :max-width="200"
          />
          <div ref="rightPanelHeaderRightRef" class="toolbar-buttons">
            <responsive-button-group :buttons="rightPanelButtons" :min-visible-buttons="2" :parent-container-ref="rightPanelHeaderRightRef" />
          </div>
          <input
            ref="rightFileInput"
            type="file"
            accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt"
            style="display: none;"
            @change="handleRightFileUpload"
          >
        </div>
      </div>
      
      <!-- 编辑器区域 -->
      <div class="editor-area">
        <MonacoDiffEditor
          ref="monacoDiffEditorRef"
          v-model:original-value="oldCode"
          v-model:modified-value="newCode"
          :language="codeDiffStore.selectedLanguage"
          :theme="themeStore.theme === 'dark' ? 'vs-dark' : 'vs'"
          :options="codeDiffStore.editorOptions"
        />
      </div>
    </div>

    <!-- Toast 容器（普通消息） -->
    <ToastContainer ref="toastContainer" />

    <!-- CodeErrorPanel（格式化错误） -->
    <CodeErrorPanel
      v-if="codeErrorConfig"
      :error="codeErrorConfig"
      @close="codeErrorConfig = null"
    />

    <!-- 更新日志弹窗 -->
    <WhatsNew ref="whatsNewRef" :tool-metadata="metadata" />

    <!-- 设置面板 -->
    <CodeDiffSettingsPanel
      :is-open="showSettingsPanel"
      @close="showSettingsPanel = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, useTemplateRef } from 'vue';
import ToastContainer from '../../components/ToastContainer/index.vue';
import CodeErrorPanel from '../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../components/CodeErrorPanel/types';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup/index.vue';
import WhatsNew from '../../components/WhatsNew/index.vue';
import MonacoDiffEditor from '../../components/MonacoDiffEditor/index.vue';
import EditableLabel from '../../components/EditableLabel/index.vue';
import CodeDiffSettingsPanel from './CodeDiffSettingsPanel.vue';
import SampleDataButton from './components/SampleDataButton.vue';
import type { ButtonConfig } from '../../components/ResponsiveButtonGroup/types';
import { useThemeStore } from '../../stores/themeStore';
import { useCodeDiffStore } from '../../stores/codeDiffStore';
import type { LanguageType } from '../../stores/codeDiffStore';
import { metadata } from './metadata';
import { USER_GUIDE_URL } from '../../config/constants';

/**
 * CodeDiff 工具主应用组件
 *
 * 提供代码对比功能，支持多种语言、实时对比、配置自定义
 * 使用 MonacoDiffEditor 实现编辑和对比一体化
 */
defineOptions({
  name: 'CodeDiffApp'
});

// ====================================
// Store 引用
// ====================================

/**
 * 主题 Store
 */
const themeStore = useThemeStore();

/**
 * CodeDiff Store
 */
const codeDiffStore = useCodeDiffStore();

// ====================================
// 类型定义
// ====================================

// ====================================
// 组件引用
// ====================================

/**
 * WhatsNew 组件引用
 */
const whatsNewRef = ref<InstanceType<typeof WhatsNew> | null>(null);

/**
 * Toast 容器引用（普通消息）
 */
const toastContainer = useTemplateRef<InstanceType<typeof ToastContainer>>('toastContainer');

/**
 * MonacoDiffEditor 组件引用
 */
const monacoDiffEditorRef = ref<InstanceType<typeof MonacoDiffEditor> | null>(null);

// ====================================
// 响应式状态
// ====================================

/**
 * CodeErrorPanel 配置（格式化错误）
 */
const codeErrorConfig = ref<CodeErrorConfig | null>(null);

/**
 * 旧代码内容
 */
const oldCode = ref<string>('');

/**
 * 新代码内容
 */
const newCode = ref<string>('');

/**
 * 是否显示语言菜单
 */
const showLanguageMenu = ref<boolean>(false);

/**
 * 语言菜单引用
 */
const languageMenu = ref<HTMLElement | null>(null);

/**
 * 语言搜索关键词
 */
const languageSearchQuery = ref<string>('');

// ====================================
// 计算属性
// ====================================

/**
 * 过滤后的语言列表
 * 根据搜索关键词从所有语言中过滤
 */
const filteredLanguages = computed(() => {
  const query = languageSearchQuery.value.toLowerCase().trim();
  if (!query) {
    return codeDiffStore.allLanguages;
  }
  return codeDiffStore.allLanguages.filter(lang =>
    lang.name.toLowerCase().includes(query) ||
    lang.id.toLowerCase().includes(query)
  );
});

/**
 * 过滤后的专用 Worker 语言
 */
const filteredDedicatedLanguages = computed(() =>
  filteredLanguages.value.filter(lang => lang.isDedicatedWorker)
);

/**
 * 过滤后的其他语言
 */
const filteredOtherLanguages = computed(() =>
  filteredLanguages.value.filter(lang => !lang.isDedicatedWorker)
);

/**
 * 当前语言是否支持格式化
 */
const currentLanguageSupportsFormatting = computed(() => {
  const lang = filteredLanguages.value.find(l => l.id === codeDiffStore.selectedLanguage);
  return lang?.supportsFormatting ?? false;
});

/**
 * 最后更新时间
 */
const lastUpdateTime = ref<string>('');

/**
 * 是否显示设置面板
 */
const showSettingsPanel = ref<boolean>(false);

/**
 * 左侧面板头部右侧引用
 */
const leftPanelHeaderRightRef = ref<HTMLElement | null>(null);

/**
 * 右侧面板头部右侧引用
 */
const rightPanelHeaderRightRef = ref<HTMLElement | null>(null);

/**
 * 左侧文件输入引用
 */
const leftFileInput = ref<HTMLInputElement | null>(null);

/**
 * 右侧文件输入引用
 */
const rightFileInput = ref<HTMLInputElement | null>(null);

// ====================================
// 按钮配置
// ====================================

/**
 * 左侧面板按钮列表
 */
const leftPanelButtons = computed<ButtonConfig[]>(() => [
  {
    id: 'format',
    icon: '✨',
    label: '格式化',
    title: '格式化',
    action: formatLeftCode
  },
  {
    id: 'copy',
    icon: '📋',
    label: '复制',
    title: '复制',
    action: copyLeftCode
  },
  {
    id: 'paste',
    icon: '📋',
    label: '粘贴',
    title: '粘贴',
    action: pasteToLeft
  },
  {
    id: 'clear',
    icon: '🗑️',
    label: '清空',
    title: '清空',
    action: clearLeftCode
  },
  {
    id: 'load',
    icon: '📁',
    label: '加载文件',
    title: '加载文件',
    action: loadLeftFile
  }
]);

/**
 * 右侧面板按钮列表
 */
const rightPanelButtons = computed<ButtonConfig[]>(() => [
  {
    id: 'format',
    icon: '✨',
    label: '格式化',
    title: '格式化',
    action: formatRightCode
  },
  {
    id: 'copy',
    icon: '📋',
    label: '复制',
    title: '复制',
    action: copyRightCode
  },
  {
    id: 'paste',
    icon: '📋',
    label: '粘贴',
    title: '粘贴',
    action: pasteToRight
  },
  {
    id: 'clear',
    icon: '🗑️',
    label: '清空',
    title: '清空',
    action: clearRightCode
  },
  {
    id: 'load',
    icon: '📁',
    label: '加载文件',
    title: '加载文件',
    action: loadRightFile
  }
]);

// ====================================
// 监听器
// ====================================

/**
 * 监听旧代码变化
 */
watch(oldCode, () => {
  updateLastUpdateTime();
});

/**
 * 监听新代码变化
 */
watch(newCode, () => {
  updateLastUpdateTime();
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后初始化
 */
onMounted(() => {
  setupEventListeners();
  loadUrlData();
});

/**
 * 组件卸载前清理
 */
onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
});

// ====================================
// 事件监听方法
// ====================================

/**
 * 设置事件监听器
 */
const setupEventListeners = (): void => {
  document.addEventListener('click', handleDocumentClick);
};

/**
 * 处理文档点击事件
 * @param e - 点击事件
 */
const handleDocumentClick = (e: Event): void => {
  const target = e.target as Node;
  if (showLanguageMenu.value && languageMenu.value && !languageMenu.value.contains(target) && 
      !(e.target as Element).closest('.sample-btn-wrapper')) {
    showLanguageMenu.value = false;
  }
};

// ====================================
// URL 数据加载方法
// ====================================

/**
 * 加载 URL 数据
 * 从 URL 参数中加载旧代码和新代码
 */
const loadUrlData = (): void => {
  const urlParams = new URLSearchParams(window.location.search);
  const oldParam = urlParams.get('old');
  const newParam = urlParams.get('new');
  if (oldParam) {
    try {
      oldCode.value = decodeURIComponent(oldParam);
    } catch {
      showError('无法解析URL参数中的旧代码');
    }
  }
  if (newParam) {
    try {
      newCode.value = decodeURIComponent(newParam);
    } catch {
      showError('无法解析URL参数中的新代码');
    }
  }
};

// ====================================
// 菜单操作方法
// ====================================

/**
 * 切换语言菜单
 */
const toggleLanguageMenu = (): void => {
  showLanguageMenu.value = !showLanguageMenu.value;
};

/**
 * 显示更新日志弹窗
 */
const showWhatsNew = (): void => {
  whatsNewRef.value?.show();
};

/**
 * 打开用户指南
 *
 * 在新标签页中打开在线使用手册
 */
const openUserGuide = (): void => {
  window.open(USER_GUIDE_URL, '_blank');
};

/**
 * 选择语言
 * @param language - 语言类型
 */
const selectLanguage = (language: LanguageType): void => {
  codeDiffStore.setLanguage(language);
  showLanguageMenu.value = false;
};

/**
 * 处理示例数据选择
 * @param data - 示例数据
 * @param data.oldCode
 * @param data.newCode
 * @param data.language
 */
const handleSampleDataSelect = (data: { oldCode: string; newCode: string; language: string }): void => {
  oldCode.value = data.oldCode;
  newCode.value = data.newCode;
  codeDiffStore.setLanguage(data.language);
  showSuccess('示例数据已加载!');
};

// ====================================
// 格式化方法
// ====================================

/**
 * 格式化左侧代码
 * 使用格式化服务（Prettier/sql-formatter/Monaco）
 */
const formatLeftCode = async (): Promise<void> => {
  const result = await monacoDiffEditorRef.value?.formatOriginal();
  console.log('[CodeDiffApp] 格式化左侧代码结果:', result);
  if (result?.success) {
    showSuccess('格式化成功!');
    codeErrorConfig.value = null;
  } else if (result?.error) {
    const error = result.error;
    codeErrorConfig.value = {
      title: '格式化失败',
      message: error.message,
      errorLine: error.line,
      errorColumn: error.column,
      codeSnippet: error.codeSnippet,
      suggestion: error.suggestion,
      rawError: error.rawError,
      action: error.line ? {
        label: '跳转到错误位置',
        onClick: () => {
          monacoDiffEditorRef.value?.revealLineInCenter('left', error.line!);
          if (error.column) {
            monacoDiffEditorRef.value?.setSelection('left', error.line!, error.column);
          }
        },
      } : undefined,
    };
  } else {
    showError('格式化失败，请检查代码是否有语法错误');
  }
};

/**
 * 格式化右侧代码
 * 使用格式化服务（Prettier/sql-formatter/Monaco）
 */
const formatRightCode = async (): Promise<void> => {
  const result = await monacoDiffEditorRef.value?.formatModified();
  if (result?.success) {
    showSuccess('格式化成功!');
    codeErrorConfig.value = null;
  } else if (result?.error) {
    const error = result.error;
    codeErrorConfig.value = {
      title: '格式化失败',
      message: error.message,
      errorLine: error.line,
      errorColumn: error.column,
      codeSnippet: error.codeSnippet,
      suggestion: error.suggestion,
      rawError: error.rawError,
      action: error.line ? {
        label: '跳转到错误位置',
        onClick: () => {
          monacoDiffEditorRef.value?.revealLineInCenter('right', error.line!);
          if (error.column) {
            monacoDiffEditorRef.value?.setSelection('right', error.line!, error.column);
          }
        },
      } : undefined,
    };
  } else {
    showError('格式化失败，请检查代码是否有语法错误');
  }
};

// ====================================
// 剪贴板方法
// ====================================

/**
 * 复制左侧代码
 */
const copyLeftCode = (): void => {
  copyToClipboard(oldCode.value);
};

/**
 * 复制右侧代码
 */
const copyRightCode = (): void => {
  copyToClipboard(newCode.value);
};

/**
 * 复制到剪贴板
 * @param text - 要复制的文本
 */
const copyToClipboard = async (text: string): Promise<void> => {
  try {
    if (!text) {
      showError('没有可复制的内容');
      return;
    }
    await navigator.clipboard.writeText(text);
    showSuccess('复制成功!');
  } catch {
    showError('复制失败，请手动复制');
  }
};

/**
 * 粘贴到左侧
 */
const pasteToLeft = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    oldCode.value = text;
    showSuccess('粘贴成功!');
  } catch {
    showError('粘贴失败，请手动粘贴');
  }
};

/**
 * 粘贴到右侧
 */
const pasteToRight = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    newCode.value = text;
    showSuccess('粘贴成功!');
  } catch {
    showError('粘贴失败，请手动粘贴');
  }
};

// ====================================
// 清空方法
// ====================================

/**
 * 清空左侧代码
 */
const clearLeftCode = (): void => {
  oldCode.value = '';
};

/**
 * 清空右侧代码
 */
const clearRightCode = (): void => {
  newCode.value = '';
};

// ====================================
// 文件加载方法
// ====================================

/**
 * 加载左侧文件
 */
const loadLeftFile = (): void => {
  leftFileInput.value?.click();
};

/**
 * 加载右侧文件
 */
const loadRightFile = (): void => {
  rightFileInput.value?.click();
};

/**
 * 处理左侧文件上传
 * @param event - 文件上传事件
 */
const handleLeftFileUpload = (event: Event): void => {
  handleFileUpload(event, 'left');
};

/**
 * 处理右侧文件上传
 * @param event - 文件上传事件
 */
const handleRightFileUpload = (event: Event): void => {
  handleFileUpload(event, 'right');
};

/**
 * 处理文件上传
 * @param event - 文件上传事件
 * @param side - 要填充的一侧
 */
const handleFileUpload = (event: Event, side: 'left' | 'right'): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>) => {
    const result = e.target?.result as string;
    if (side === 'left') {
      oldCode.value = result;
    } else {
      newCode.value = result;
    }
    showSuccess('文件加载成功!');
  };
  reader.onerror = () => {
    showError('文件读取失败');
  };
  reader.readAsText(file);
};

// ====================================
// 更新方法
// ====================================

/**
 * 更新最后更新时间
 */
const updateLastUpdateTime = (): void => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  lastUpdateTime.value = `${hours}:${minutes}:${seconds}`;
};

// ====================================
// Toast 方法
// ====================================

/**
 * 显示错误消息
 * @param message - 错误消息
 */
const showError = (message: string): void => {
  toastContainer.value?.showToast(message, 'error');
};

/**
 * 显示成功消息
 * @param message - 成功消息
 */
const showSuccess = (message: string): void => {
  toastContainer.value?.showToast(message, 'success');
};
</script>

<style lang="scss">
@use 'CodeDiffApp' as *;
</style>
