<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="json-editor-panel" :class="{ 'is-compact': compact }">
    <div class="status-bar">
      <div class="status-left">
        <div class="status-item status-item-name">
          <span class="status-icon">🏷️</span>
          <EditableLabel 
            :model-value="currentName" 
            :disabled="!hasData"
            :min-width="100" 
            :max-width="200"
            @update:model-value="handleNameChange"
          />
          <Tooltip
            content="点击可编辑当前 JSON 数据的命名；无数据时不可编辑；如果该数据同时存在于收藏和历史中，重命名将同步更新两者" 
            :content-style="{ whiteSpace: 'normal', maxWidth: '280px' }" 
          />
        </div>
      </div>
      <div class="status-right">
        <div class="status-group">
          <div class="status-item">
            <span v-if="formattedFileSize" class="status-text">{{ formattedFileSize }}</span>
          </div>
          <div class="status-item">
            <span class="status-text">{{ lineCount }} 行</span>
          </div>
          <div class="status-item">
            <span class="status-text">对象: {{ objectCount }}</span>
          </div>
          <div class="status-item">
            <span class="status-text">数组: {{ arrayCount }}</span>
          </div>
        </div>
        <div v-if="selectedPathDisplay || lastUpdateTime" class="status-divider" />
        <div class="status-group">
          <div v-if="selectedPathDisplay" class="status-item" title="选中节点路径">
            <span class="status-icon">🔗</span>
            <span class="status-text status-path">{{ selectedPathDisplay }}</span>
          </div>
          <div v-if="lastUpdateTime" class="status-item" title="最后更新时间">
            <span class="status-icon">🕐</span>
            <span class="status-text">{{ lastUpdateTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <div :id="'splitView-' + panelId" class="split-view">
      <div :id="'leftPanel-' + panelId" class="panel panel-left">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>📝</span> 输入 JSON
          </div>
          <div ref="inputPanelHeaderRightRef" class="panel-header-right">
            <responsive-button-group :buttons="inputPanelButtons" :min-visible-buttons="2" :parent-container-ref="inputPanelHeaderRightRef" />
          </div>
          <input
            ref="fileInput"
            type="file"
            accept=".json"
            style="display: none;"
            @change="handleFileUpload"
          >
        </div>
        <textarea
          :id="'jsonInput-' + panelId"
          ref="jsonTextarea"
          v-model="jsonInput"
          class="json-input-textarea"
          spellcheck="false"
          placeholder="例如：{&quot;name&quot;: &quot;example&quot;, &quot;version&quot;: &quot;1.0&quot;}"
        />
      </div>
      <div :id="'resizer-' + panelId" class="resizer" @mousedown="startResize" />
      <div :id="'rightPanel-' + panelId" class="panel panel-right">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>🌲</span> 树形视图
          </div>
          <div class="panel-actions">
            <div class="sample-btn-wrapper">
              <button class="icon-btn" title="排序" @click="toggleSortMenu">
                🔄 排序
                <span v-if="currentSortOrder !== 'default'" style="font-size: 10px; margin-left: 4px;">
                  {{ currentSortOrder === 'asc' ? '🔼' : '🔽' }}
                </span>
              </button>
              <div v-show="showSortMenu" ref="sortMenu" class="sample-menu">
                <div class="sample-menu-header">
                  选择排序方式
                </div>
                <div class="sample-menu-item" :class="{ 'active': currentSortOrder === 'default' }" @click="sortJson('default')">
                  默认
                </div>
                <div class="sample-menu-item" :class="{ 'active': currentSortOrder === 'asc' }" @click="sortJson('asc')">
                  升序
                </div>
                <div class="sample-menu-item" :class="{ 'active': currentSortOrder === 'desc' }" @click="sortJson('desc')">
                  降序
                </div>
              </div>
            </div>
            <button 
              class="icon-btn" 
              :class="{ 'active': showSearchPanel }"
              title="搜索" 
              @click="toggleSearchPanel"
            >
              🔍 搜索
              <span v-if="searchResults.length > 0" style="font-size: 10px; margin-left: 4px;">
                ({{ searchResults.length }})
              </span>
            </button>
            <button class="icon-btn" title="复制树形为JSON" @click="copyResult">
              📋 复制JSON
            </button>
            <button 
              v-if="isValidJson && jsonInput.trim()" 
              class="icon-btn"
              :class="{ 'is-favorited': isCurrentDataFavorited }"
              :title="isCurrentDataFavorited ? '已收藏，点击查看/更新' : '收藏当前数据'"
              @click="showFavoriteInputDialog"
            >
              {{ isCurrentDataFavorited ? '⭐ 已收藏' : '⭐ 收藏' }}
            </button>
          </div>
          
          <!-- 搜索面板：覆盖在 panel-header 上方 -->
          <div 
            v-if="showSearchPanel" 
            class="search-panel-overlay"
          >
            <div class="search-panel-content">
              <!-- 主控件区域：左右分区 -->
              <div class="search-controls">
                <!-- 左侧：搜索输入框 + 搜索结果（两行） -->
                <div class="search-left" :class="{ 'has-results-container': hasResults }">
                  <input
                    ref="searchInputRef"
                    v-model="searchKeyword"
                    type="text"
                    placeholder="输入搜索关键词..."
                    class="search-input"
                    @keyup.enter="handleSearch"
                  >
                  
                  <!-- 搜索结果信息：显示在左侧下方 -->
                  <div v-if="hasResults" class="search-result-inline">
                    找到 {{ searchResults.length }} 个结果，当前第 {{ currentSearchIndex + 1 }} 个
                  </div>
                </div>
                
                <!-- 右侧：所有按钮在一个 btn-group 中 -->
                <div class="btn-group search-right">
                  <button class="icon-btn" title="搜索" @click="handleSearch">
                    🔍 搜索
                  </button>
                  
                  <button
                    class="icon-btn"
                    :disabled="!hasResults"
                    title="上一个 (可使用快捷键 ↑)"
                    @click="handlePrevResult"
                  >
                    ⬆ 上一个
                  </button>
                  <button
                    class="icon-btn"
                    :disabled="!hasResults"
                    title="下一个 (可使用快捷键 ↓)"
                    @click="handleNextResult"
                  >
                    ⬇ 下一个
                  </button>
                  
                  <button 
                    class="icon-btn"
                    :class="{ 'active': searchCaseSensitive }"
                    title="大小写敏感"
                    @click="searchCaseSensitive = !searchCaseSensitive"
                  >
                    Aa
                  </button>
                  
                  <button 
                    class="icon-btn"
                    :class="{ 'active': searchUseRegex }"
                    title="正则表达式"
                    @click="searchUseRegex = !searchUseRegex"
                  >
                    .*
                  </button>
                  
                  <button class="icon-btn" title="清除" @click="clearSearch">
                    🗑 清除
                  </button>
                  
                  <button 
                    class="icon-btn"
                    title="关闭搜索"
                    @click="toggleSearchPanel"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div :id="'jsonOutput-' + panelId" class="json-output">
          <div v-if="isLoading" class="loading-indicator">
            <div class="spinner" />
            <div class="loading-text">
              正在渲染JSON树...
            </div>
          </div>
          <vue-json-pretty
            v-if="parsedData && !isLoading"
            ref="jsonPrettyRef"
            :data="parsedData"
            :indent="jsonSettings.indent"
            :show-line="jsonSettings.showLine"
            :show-line-number="jsonSettings.showLineNumber"
            :show-icon="jsonSettings.showIcon"
            :show-double-quotes="jsonSettings.showDoubleQuotes"
            :show-length="jsonSettings.showLength"
            :deep="jsonSettings.deep"
            :collapsed-node-length="jsonSettings.collapsedNodeLength"
            :collapsed-on-click-brackets="jsonSettings.collapsedOnClickBrackets"
            :virtual="jsonSettings.virtual"
            :height="jsonSettings.height"
            :item-height="jsonSettings.itemHeight"
            :dynamic-height="jsonSettings.dynamicHeight"
            :theme="jsonSettings.theme"
            :editable="jsonSettings.editable"
            :editable-trigger="jsonSettings.editableTrigger"
            :editable-input="false"
            :selected-value="selectedNode || undefined"
            :selectable-type="'single'"
            :show-select-controller="false"
            @node-click="handleNodeClick"
            @search-result-change="handleSearchResultChange"
            @update:data="handleDataUpdate"
          >
            <template #renderNodeValue="{ node, defaultValue, highlightText }">
              <span
                v-if="editingPath === node.path && node.type === 'content'"
                class="json-edit-popover"
              >
                <div class="json-edit-popover-body" :class="{ 'is-long': editValue.length > 20 }">
                  <div class="json-edit-input-group" :class="{ 'is-long': editValue.length > 20 }">
                    <textarea
                      ref="editInputRef"
                      v-model="editValue"
                      class="json-edit-popover-textarea"
                      :class="{ 'is-single-line': editValue.length <= 20 }"
                      @keydown.enter.exact="handleEditKeydown"
                      @keydown.escape.prevent="handleCancel"
                    />
                    <div v-if="editValue.length <= 20" class="json-edit-suffix">
                      <button class="icon-btn confirm" title="保存 (Enter)" @click="handleSave">✓</button>
                      <button class="icon-btn cancel" title="取消 (Esc)" @click="handleCancel">✕</button>
                    </div>
                  </div>
                  <div v-if="editValue.length > 20" class="json-edit-textarea-actions">
                    <Tooltip
                      content="快捷键：Esc 取消，由于文本输入框可以换行，不支持 Enter 自动保存"
                      :content-style="{ whiteSpace: 'normal', maxWidth: '280px' }"
                    />
                    <span class="json-edit-textarea-btns">
                      <button class="icon-btn confirm" title="保存" @click="handleSave">✓ 确认</button>
                      <button class="icon-btn cancel" title="取消 (Esc)" @click="handleCancel">✕ 取消</button>
                    </span>
                  </div>
                </div>
              </span>
              <span v-else class="json-value-text" :class="{ 'is-editing': editingPath === node.path }">
                <span
                  v-if="jsonSettings.clickableLinks && isUrl(node.content)"
                  class="json-url-link"
                  title="点击打开链接"
                  @click="openLink(node.content)"
                >
                  <template v-for="(part, idx) in highlightText(defaultValue)" :key="idx">
                    <span v-if="typeof part === 'string'">{{ part }}</span>
                    <component :is="part as any" v-else />
                  </template>
                </span>
                <template v-else>
                  <template v-for="(part, idx) in highlightText(defaultValue)" :key="idx">
                    <span v-if="typeof part === 'string'">{{ part }}</span>
                    <component :is="part as any" v-else />
                  </template>
                </template>
              </span>
            </template>
            <template #renderNodeActions="{ node, expandAll, collapseAll, expandToLevel }">
              <div v-if="selectedNode === node.path && shouldShowNodeActions(node)" class="node-actions-container">
                <div class="btn-group" style="margin-left: 12px;">
                  <!-- 编辑按钮 -->
                  <button
                    v-if="jsonSettings.editable && node.type === 'content'"
                    class="icon-btn"
                    title="编辑值"
                    @click.stop="handleEditClick(node)"
                  >
                    ✏️ 编辑
                  </button>
                  <!-- 直接显示的复制按钮 -->
                  <button
                    v-if="node.key"
                    class="icon-btn"
                    title="复制字段名"
                    @click.stop="copyNodeKey(node)"
                  >
                    📋 复制字段
                  </button>
                  <button class="icon-btn" title="复制值" @click.stop="copyNodeValue(node)">
                    📋 复制值
                  </button>
                  
                  <!-- 折叠/展开下拉菜单 -->
                  <DropdownMenu
                    v-if="hasCollapsibleChildren(node)"
                    icon="📂"
                    label="折叠/展开"
                    title="折叠或展开子节点"
                    trigger="hover"
                    :items="getExpandCollapseMenuItems(node, expandAll, collapseAll, expandToLevel)"
                  />
                  
                  <!-- 分隔符 -->
                  <div class="btn-divider" />
                  
                  <!-- 更多操作下拉菜单 -->
                  <DropdownMenu
                    icon="⋯"
                    label="更多"
                    title="更多操作"
                    trigger="hover"
                    :items="getMoreMenuItems(node)"
                  />
                </div>
              </div>
            </template>
          </vue-json-pretty>
        </div>
      </div>
    </div>
    <div
      v-if="compact"
      class="panel-height-resizer"
      @mousedown="startPanelHeightResize"
    >
      <div class="panel-height-resizer-line" />
    </div>

    <!-- Toast 容器（普通消息） -->
    <ToastContainer ref="toastContainer" />

    <!-- CodeErrorPanel（格式化错误） -->
    <CodeErrorPanel
      v-if="codeErrorConfig"
      :error="codeErrorConfig"
      @close="codeErrorConfig = null"
    />
    
    <!-- 收藏名称输入对话框 -->
    <div
      v-if="showFavoriteDialog"
      class="favorite-dialog-overlay"
      :class="{ 'open': showFavoriteDialog }"
      @click="cancelFavorite"
    >
      <div class="favorite-dialog" @click.stop>
        <h3>⭐ 收藏 JSON 数据</h3>
        <input 
          v-model="favoriteName" 
          type="text" 
          placeholder="请输入收藏名称..."
          autofocus
          @keyup.enter="confirmFavorite"
        >
        <div class="dialog-actions">
          <button class="btn btn-cancel" @click="cancelFavorite">
            取消
          </button>
          <button class="btn btn-confirm" @click="confirmFavorite">
            确认
          </button>
        </div>
      </div>
    </div>

    <!-- 重复收藏确认对话框 -->
    <div
      v-if="showDuplicateConfirmDialog"
      class="favorite-dialog-overlay duplicate-confirm-overlay"
      :class="{ 'open': showDuplicateConfirmDialog }"
      @click="cancelDuplicateFavorite"
    >
      <div class="favorite-dialog duplicate-confirm-dialog" @click.stop>
        <h3>⚠️ 检测到重复收藏</h3>
        <p class="duplicate-warning-text">
          该数据已收藏过，旧名称为：<strong>"{{ duplicateOldName }}"</strong>
        </p>
        <p class="duplicate-question-text">
          是否使用新名称 <strong>"{{ favoriteName }}"</strong> 覆盖旧收藏？
        </p>
        <div class="dialog-actions">
          <button class="btn btn-cancel" @click="cancelDuplicateFavorite">
            取消（保留原收藏）
          </button>
          <button class="btn btn-confirm btn-confirm-warning" @click="confirmDuplicateFavorite">
            确认覆盖
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick, computed, useTemplateRef } from 'vue';
import VueJsonPretty from '@zhuqiang/vue-json-pretty';
import '@zhuqiang/vue-json-pretty/lib/styles.css';
import ToastContainer from '../../../../components/ToastContainer/index.vue';
import CodeErrorPanel from '../../../../components/CodeErrorPanel/index.vue';
import type { CodeErrorConfig } from '../../../../components/CodeErrorPanel/types';
import ResponsiveButtonGroup from '../../../../components/ResponsiveButtonGroup/index.vue';
import DropdownMenu from '../../../../components/DropdownMenu/index.vue';
import type { DropdownMenuItem } from '../../../../components/DropdownMenu/types';
import EditableLabel from '../../../../components/EditableLabel/index.vue';
import Tooltip from '../../../../components/Tooltip/index.vue';
import type { ButtonConfig } from '../../../../components/ResponsiveButtonGroup/types';
import { uiSettingsToModelValue } from '../../utils/settingsConverter';
import { countVisibleRows } from '../../utils/treeRows';
import type { ModelValue, SortOrder, JsonNode } from '../../types';
import { useJsonStore } from '../../../../stores/jsonStore';
import { formatCode } from '../../../../utils/formatters';
import type { JsonEditorPanelProps, JsonEditorPanelExposed } from './types';

/**
 * JSON 编辑器面板组件
 * 封装 status-bar + splitView + 收藏对话框 + 错误面板
 * 支持标准模式和智能模式下的复用
 * @component
 */
defineOptions({
  name: 'JsonEditorPanel'
});

// ====================================
// Props & Emits
// ====================================

const props = withDefaults(defineProps<JsonEditorPanelProps>(), {
  panelId: 'standard',
  showInputPanel: true,
  autoFormat: true,
  autoUnescape: undefined,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:name', value: string): void;
}>();

// ====================================
// Store 实例
// ====================================

const jsonStore = useJsonStore();

// ====================================
// 响应式状态
// ====================================

/**
 * JSON 输入内容
 */
const jsonInput = ref<string>(props.modelValue);

/**
 * 是否显示排序菜单
 */
const showSortMenu = ref<boolean>(false);

/**
 * 排序菜单引用
 */
const sortMenu = ref<HTMLElement | null>(null);

/**
 * 当前排序方式
 */
const currentSortOrder = ref<SortOrder>('default');

/**
 * Web Worker 实例
 */
const worker = ref<Worker | null>(null);

/**
 * 解析后的 JSON 数据（运行时状态，不持久化）
 */
const parsedData = ref<string | number | boolean | unknown[] | Record<string, unknown> | null>(null);

/**
 * 是否正在加载
 */
const isLoading = ref<boolean>(false);

/**
 * 是否正在调整大小
 */
const isResizing = ref<boolean>(false);

/**
 * 最后更新时间
 */
const lastUpdateTime = ref<string>('');

/**
 * 选中节点路径显示
 */
const selectedPathDisplay = ref<string>('');

/**
 * 文件大小（格式化后）
 */
const formattedFileSize = ref<string>('');

/**
 * JSON 是否有效
 */
const isValidJson = ref<boolean>(false);

/**
 * 行数
 */
const lineCount = ref<number>(0);

/**
 * 对象数量
 */
const objectCount = ref<number>(0);

/**
 * 数组数量
 */
const arrayCount = ref<number>(0);

/**
 * 智能模式的虚拟滚动容器高度（由 calculateVirtualHeight 计算）
 */
const compactVirtualHeight = ref<number | null>(null);

/**
 * 自适应面板高度（按解析内容的可见行数估算并 clamp）
 */
const autoPanelHeight = ref<number | null>(null);

/**
 * 用户拖拽覆盖的高度；重新解析后清空，回到自适应
 */
const manualPanelHeight = ref<number | null>(null);

/**
 * 最近一次解析的可见行数；smartHeight / 视窗尺寸变化时用于重新 clamp
 */
let lastVisibleRows = 0;

/**
 * JSON 设置选项（从 jsonStore 获取）
 */
const jsonSettings = computed<ModelValue>(() => {
  const settings = uiSettingsToModelValue(jsonStore.settings);
  if (props.compact && compactVirtualHeight.value !== null) {
    settings.height = compactVirtualHeight.value;
  }
  return settings;
});

/**
 * 设置智能模式面板高度（DOM 操作）
 * @param height
 */
const setCompactPanelHeight = (height: number): void => {
  const splitViewEl = document.getElementById('splitView-' + props.panelId);
  if (splitViewEl) {
    splitViewEl.style.height = height + 'px';
  }
};

/**
 * compact 面板高度上限：当前视窗高度减去页头、状态栏与间距的预留
 * @returns 面板高度上限（px）
 */
const compactMaxHeight = (): number => Math.max(200, window.innerHeight - 160);

/**
 * 应用当前生效的 compact 面板高度（手动拖拽 > 自适应 > smartHeight 兜底）
 */
const applyCompactPanelHeight = (): void => {
  setCompactPanelHeight(manualPanelHeight.value ?? autoPanelHeight.value ?? jsonStore.settings.smartHeight);
};

/**
 * 按可见行数估算面板高度，clamp 到 [smartHeight(最小), 视窗剩余高度]
 * 行高按 itemHeight 估算，面板头部与内边距等固定区域按 60px 预留
 */
const updateAutoCompactHeight = (): void => {
  if (!props.compact || lastVisibleRows === 0) return;
  const minHeight = jsonStore.settings.smartHeight;
  const contentHeight = lastVisibleRows * jsonSettings.value.itemHeight + 60;
  autoPanelHeight.value = Math.round(Math.min(Math.max(contentHeight, minHeight), compactMaxHeight()));
  applyCompactPanelHeight();
};

/**
 * 视窗尺寸变化：视窗上限变化时重新 clamp 自适应高度，再重算树形可视高度
 */
const handleWindowResize = (): void => {
  updateAutoCompactHeight();
  calculateVirtualHeight();
};

/**
 * 监听 smartHeight 设置变化（最小高度），重新 clamp 自适应高度
 */
watch(() => jsonStore.settings.smartHeight, () => {
  updateAutoCompactHeight();
  calculateVirtualHeight();
});

/**
 * 选中的节点路径
 */
const selectedNode = ref<string | null>(null);

/**
 * 选中的节点数据
 */
const selectedNodeData = ref<JsonNode | null>(null);

/**
 * 是否跳过自动去转义（用于手动操作）
 */
const skipAutoUnescape = ref<boolean>(false);

/**
 * 输入面板头部右侧引用
 */
const inputPanelHeaderRightRef = ref<HTMLElement | null>(null);

/**
 * 文件输入引用
 */
const fileInput = ref<HTMLInputElement | null>(null);

/**
 * VueJsonPretty 组件引用
 */
const jsonPrettyRef = ref<InstanceType<typeof VueJsonPretty> | null>(null);

/**
 * JSON 输入 textarea 引用
 */
const jsonTextarea = useTemplateRef<HTMLTextAreaElement>('jsonTextarea');

/**
 * Toast 容器引用（普通消息）
 */
const toastContainer = ref<InstanceType<typeof ToastContainer> | null>(null);

/**
 * CodeErrorPanel 配置（格式化错误）
 */
const codeErrorConfig = ref<CodeErrorConfig | null>(null);

/**
 * 是否显示收藏名称输入对话框
 */
const showFavoriteDialog = ref<boolean>(false);

/**
 * 收藏名称输入
 */
const favoriteName = ref<string>('');

/**
 * 是否显示重复收藏确认对话框
 */
const showDuplicateConfirmDialog = ref<boolean>(false);

/**
 * 重复收藏的旧名称（用于提示用户）
 */
const duplicateOldName = ref<string>('');

/**
 * 是否正在自动格式化（防止递归）
 */
const isAutoFormatting = ref<boolean>(false);

/**
 * 是否显示搜索面板
 */
const showSearchPanel = ref<boolean>(false);

/**
 * 搜索关键词
 */
const searchKeyword = ref<string>('');

/**
 * 是否大小写敏感
 */
const searchCaseSensitive = ref<boolean>(false);

/**
 * 是否使用正则表达式
 */
const searchUseRegex = ref<boolean>(false);

/**
 * 搜索结果列表
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const searchResults = ref<any[]>([]);

/**
 * 当前搜索结果索引
 */
const currentSearchIndex = ref<number>(-1);

/**
 * 搜索输入框引用
 */
const searchInputRef = ref<HTMLInputElement | null>(null);

/**
 * 是否有搜索结果
 */
const hasResults = computed(() => searchResults.value.length > 0);

/** 当前是否有有效数据（用于控制状态栏命名编辑等交互） */
const hasData = computed(() => isValidJson.value && jsonInput.value.trim().length > 0);

/** 当前数据是否已被收藏（用于收藏按钮状态显示） */
const isCurrentDataFavorited = computed(() => {
  if (!currentContentHash.value) return false;
  return jsonStore.favoriteRecords.some(r => r.contentHash === currentContentHash.value);
});

/**
 * 当前正在编辑的节点路径
 * 为空时表示未处于编辑状态
 */
const editingPath = ref<string>('');

/**
 * 编辑中的值（输入框绑定的临时值）
 */
const editValue = ref<string>('');

/**
 * 编辑输入框 DOM 引用
 * 用于自动聚焦和选中文本
 */
const editInputRef = ref<HTMLInputElement | null>(null);

/**
 * 是否正在保存编辑（防止 blur/enter 重复触发保存）
 */
const isSavingEdit = ref<boolean>(false);

/**
 * 编辑面板外部点击监听器引用
 */
let outsideClickListener: ((e: MouseEvent) => void) | null = null;

/**
 * 注册编辑面板外部点击监听
 * 点击面板外部区域时取消编辑
 */
const registerOutsideClick = (): void => {
  if (outsideClickListener) return;
  outsideClickListener = (e: MouseEvent) => {
    if (!editingPath.value) return;
    const popoverBody = document.querySelector('.json-edit-popover-body');
    if (!popoverBody) return;
    if (popoverBody.contains(e.target as Node)) return;
    handleCancel();
  };
  document.addEventListener('mousedown', outsideClickListener);
};

/**
 * 注销编辑面板外部点击监听
 */
const unregisterOutsideClick = (): void => {
  if (outsideClickListener) {
    document.removeEventListener('mousedown', outsideClickListener);
    outsideClickListener = null;
  }
};

/**
 * 当前页面显示的命名
 */
const currentName = ref<string>(props.name);

/**
 * 当前 JSON 数据的 contentHash，用于关联历史记录
 */
const currentContentHash = ref<string | null>(null);

/**
 * 防抖定时器
 */
let debounceTimer: number | null = null;

// ====================================
// 按钮配置
// ====================================

/**
 * 输入面板按钮配置
 */
const inputPanelButtons = ref<ButtonConfig[]>([]);

/**
 * 初始化输入面板按钮
 */
const initInputPanelButtons = (): void => {
  inputPanelButtons.value = [
    {
      id: 'format',
      icon: '✨',
      label: '格式化',
      title: '格式化',
      action: formatInput
    },
    {
      id: 'compress',
      icon: '📦',
      label: '压缩',
      title: '压缩',
      action: compressInput
    },
    {
      id: 'unescape',
      icon: '🔓',
      label: '去转义',
      title: '去掉转义字符',
      action: unescapeJson
    },
    {
      id: 'escape',
      icon: '🔒',
      label: '转义',
      title: '添加转义字符',
      action: escapeJson
    },
    {
      id: 'copy',
      icon: '📋',
      label: '复制',
      title: '复制输入',
      action: copyInput
    },
    {
      id: 'paste',
      icon: '📋',
      label: '粘贴',
      title: '粘贴',
      action: pasteFromClipboard
    },
    {
      id: 'clear',
      icon: '🗑️',
      label: '清空',
      title: '清空输入',
      action: clearJson
    },
    {
      id: 'load',
      icon: '📁',
      label: '加载文件',
      title: '从文件加载',
      action: loadFile
    }
  ];
};

// ====================================
// 监听器
// ====================================

/**
 * 监听 JSON 输入变化，自动格式化
 */
watch(
  jsonInput,
  (newVal) => {
    if (isAutoFormatting.value) {
      return;
    }
    
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    debounceTimer = window.setTimeout(() => {
      if (newVal && newVal.trim()) {
        autoFormat(newVal);
      }
    }, 500);

    emit('update:modelValue', newVal);
  }
);

/**
 * 监听外部 modelValue 变化
 */
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal !== jsonInput.value) {
      isAutoFormatting.value = true;
      jsonInput.value = newVal;
      if (newVal && newVal.trim()) {
        autoFormat(newVal);
      }
      nextTick(() => {
        isAutoFormatting.value = false;
      });
    }
  }
);

/**
 * 监听外部 name 变化
 */
watch(
  () => props.name,
  (newVal) => {
    if (newVal !== currentName.value) {
      currentName.value = newVal;
    }
  }
);

// ====================================
// 生命周期钩子
// ====================================

/**
 * ResizeObserver 引用（智能模式面板高度调整）
 */
let compactResizeObserver: ResizeObserver | null = null;

/**
 * 组件挂载时执行
 */
onMounted(() => {
  setupEventListeners();
  initWorker();
  calculateVirtualHeight();
  window.addEventListener('resize', handleWindowResize);
  initInputPanelButtons();

  if (props.compact) {
    const splitViewEl = document.getElementById('splitView-' + props.panelId);
    if (splitViewEl) {
      applyCompactPanelHeight();
      compactResizeObserver = new ResizeObserver(() => {
        calculateVirtualHeight();
      });
      compactResizeObserver.observe(splitViewEl);
    }
  }
  
  if (jsonInput.value && jsonInput.value.trim()) {
    autoFormat(jsonInput.value);
  }
});

/**
 * 组件卸载前执行
 */
onBeforeUnmount(() => {
  if (worker.value) {
    worker.value.terminate();
  }
  document.removeEventListener('mousemove', handleResize);
  document.removeEventListener('mouseup', stopResize);
  window.removeEventListener('resize', handleWindowResize);
  if (compactResizeObserver) {
    compactResizeObserver.disconnect();
    compactResizeObserver = null;
  }
});

// ====================================
// 组件方法
// ====================================

/**
 * 检查是否为 URL
 * @param {any} value - 要检查的值
 * @returns {boolean} 是否为有效 URL
 */
const isUrl = (value: unknown): boolean => {
  if (typeof value !== 'string') {
    return false;
  }
  
  if (!value.startsWith('http://') && !value.startsWith('https://')) {
    return false;
  }

  try {
    const url = new URL(value);
    const isValid = url.protocol === 'http:' || url.protocol === 'https:';
    return isValid;
  } catch (error) {
    console.log('isUrl: 解析失败', error);
    return false;
  }
};

/**
 * 打开链接
 * @param {string} url - 链接地址
 */
const openLink = (url: string): void => {
  try {
    window.open(url, '_blank');
  } catch (error) {
    console.error('打开链接失败:', error);
  }
};

/**
 * 设置事件监听器
 */
const setupEventListeners = (): void => {
  document.addEventListener('click', (e) => {
    if (sortMenu.value && !sortMenu.value.contains(e.target as Node) && 
        !(e.target as Element).closest('.sample-btn-wrapper')) {
      showSortMenu.value = false;
    }
  });
  
  document.addEventListener('keydown', (e) => {
    if (!showSearchPanel.value || !hasResults.value) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handlePrevResult();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleNextResult();
    }
  });
};

/**
 * 初始化 Web Worker
 */
const initWorker = (): void => {
  try {
    const workerCode = `
      self.onmessage = function(e) {
        const { action, data } = e.data;
        if (action === 'format') {
          try {
            const startTime = performance.now();
            const parsed = JSON.parse(data);
            const formatted = JSON.stringify(parsed, null, 2);
            const endTime = performance.now();
            self.postMessage({
              success: true,
              result: formatted,
              time: endTime - startTime
            });
          } catch (error) {
            self.postMessage({
              success: false,
              error: error.message
            });
          }
        }
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    worker.value = new Worker(URL.createObjectURL(blob));
    
    worker.value.onmessage = (e) => {
      const { success, result, error, time } = e.data;
      if (success) {
        displayJsonResult(result);
        hideError();
        console.log('JSON格式化完成，用时：' + time.toFixed(2) + 'ms');
      } else {
        showError('JSON格式错误：' + error);
      }
    };
  } catch {
    console.warn('Web Worker不可用，将使用主线程处理JSON');
  }
};

/**
 * 显示 JSON 结果
 * @param {string} formatted - 格式化后的 JSON
 */
const displayJsonResult = (formatted: string): void => {
  console.time('渲染JSON树');
  console.log('开始渲染，数据长度:', formatted.length);
  
  isLoading.value = true;
  
  try {
    const parsed = JSON.parse(formatted);
    console.log('JSON解析完成');
    
    parsedData.value = parsed;
    isValidJson.value = true;
    
    const size = formatted.length;
    const lines = formatted.split('\n').length;
    lineCount.value = lines;
    formattedFileSize.value = formatFileSize(size);
    
    let objCount = 0, arrCount = 0;
    const countNodes = (obj: unknown) => {
      if (typeof obj === 'object' && obj !== null) {
        if (Array.isArray(obj)) arrCount++;
        else objCount++;
        for (let key in obj) countNodes((obj as Record<string, unknown>)[key]);
      }
    };
    countNodes(parsed);
    objectCount.value = objCount;
    arrayCount.value = arrCount;

    if (props.compact) {
      // 智能模式：按初始可见行数自适应面板高度；重新解析时清除手动拖拽值
      lastVisibleRows = countVisibleRows(parsed, jsonSettings.value.deep, jsonSettings.value.collapsedNodeLength);
      manualPanelHeight.value = null;
      updateAutoCompactHeight();
    }
    
    updateLastUpdateTime();
    const record = jsonStore.addHistoryRecord(formatted, currentName.value === '未命名记录' ? undefined : currentName.value);
    // 恢复操作期间跳过命名同步，避免 restoreFromHistory 设置的名称被 addHistoryRecord 覆盖
    if (record && !isRestoring) {
      currentContentHash.value = record.contentHash;
      currentName.value = record.name || '未命名记录';
      emit('update:name', currentName.value);
    }
    if (isRestoring) {
      isRestoring = false;
    }
    
    showSuccess('JSON格式化成功!');
    
    nextTick(() => {
      console.timeEnd('渲染JSON树');
      console.log('DOM更新完成');
      isLoading.value = false;
      calculateVirtualHeight();
    });
  } catch (e) {
    console.error('解析Worker返回的结果失败:', e);
    showError('解析失败：' + (e as Error).message);
    isValidJson.value = false;
    lineCount.value = 0;
    objectCount.value = 0;
    arrayCount.value = 0;
    formattedFileSize.value = '';
    isLoading.value = false;
  }
};

/**
 * 清空 JSON 数据
 * 同时清空命名和内容哈希，使状态栏 EditableLabel 进入禁用状态
 */
const clearJson = (): void => {
  jsonInput.value = '';
  parsedData.value = null;
  currentName.value = '';
  currentContentHash.value = null;
  emit('update:name', '');
};

/**
 * 复制结果到剪贴板
 */
const copyResult = async (): Promise<void> => {
  const output = JSON.stringify(parsedData.value, null, 2);
  if (!output) {
    showError('没有可复制的内容');
    return;
  }

  try {
    await navigator.clipboard.writeText(output);
    showSuccess('复制成功!');
  } catch (error) {
    console.log('复制结果失败:', error);
    showError('复制失败，请手动复制');
  }
};

/**
 * 加载文件
 */
const loadFile = (): void => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

/**
 * 处理文件上传
 * @param {Event} event - 上传事件
 */
const handleFileUpload = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (!file.name.endsWith('.json')) {
    showError('请选择JSON文件');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    jsonInput.value = e.target?.result as string;
    showSuccess('文件加载成功!');
  };
  reader.onerror = () => {
    showError('文件读取失败');
  };
  reader.readAsText(file);
};

/**
 * 切换排序菜单
 */
const toggleSortMenu = (): void => {
  showSortMenu.value = !showSortMenu.value;
};

/**
 * 格式化输入
 * 使用 Prettier 格式化 JSON，提供更友好的错误信息
 */
const formatInput = async (): Promise<void> => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }
    
    const result = await formatCode(input, 'json');
    console.log('格式化结果:', result);
    
    if (result.success && result.code) {
      jsonInput.value = result.code;
      updateLastUpdateTime();
      showSuccess('JSON格式化成功!');
      codeErrorConfig.value = null;
    } else if (result.error) {
      const error = result.error;
      codeErrorConfig.value = {
        title: 'JSON 格式化失败',
        message: error.message,
        errorLine: error.line,
        errorColumn: error.column,
        codeSnippet: error.codeSnippet,
        suggestion: error.suggestion,
        rawError: error.rawError,
        action: error.line ? {
          label: '定位错误',
          onClick: () => {
            scrollToErrorLine(error.line!, error.column);
          },
        } : undefined,
      };
    }
  } catch (e) {
    showError('JSON格式错误：' + (e as Error).message);
  }
};

/**
 * 滚动到错误位置
 * @param line - 行号
 * @param column - 列号（可选）
 */
const scrollToErrorLine = (line: number, column?: number): void => {
  const textarea = jsonTextarea.value;
  if (!textarea) return;

  const lines = jsonInput.value.split('\n');
  if (line < 1 || line > lines.length) return;

  // 计算目标行的起始位置
  let lineStartPosition = 0;
  for (let i = 0; i < line - 1; i++) {
    lineStartPosition += lines[i].length + 1; // +1 for newline
  }

  const lineContent = lines[line - 1];
  textarea.focus();

  // 如果有列号，选中错误位置附近的字符
  if (column && column > 0) {
    const selectRange = 20; // 选中错误位置前后各20个字符
    const errorPosition = lineStartPosition + column - 1;
    const startSelect = Math.max(lineStartPosition, errorPosition - selectRange);
    const endSelect = Math.min(lineStartPosition + lineContent.length, errorPosition + selectRange);
    
    textarea.setSelectionRange(startSelect, endSelect);
  } else {
    // 没有列号时，选中整行
    textarea.setSelectionRange(lineStartPosition, lineStartPosition + lineContent.length);
  }

  // 滚动到可见区域
  const lineHeight = 20; // 估计的行高
  const scrollTop = (line - 1) * lineHeight - textarea.clientHeight / 2;
  textarea.scrollTop = Math.max(0, scrollTop);
};

/**
 * 压缩输入
 */
const compressInput = (): void => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }
    
    const parsed = JSON.parse(input);
    jsonInput.value = JSON.stringify(parsed);
    updateLastUpdateTime();
    showSuccess('JSON压缩成功!');
  } catch (e) {
    showError('JSON格式错误：' + (e as Error).message);
  }
};

/**
 * 去转义
 */
const unescapeJson = (): void => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }
    
    let parsed;
    try {
      parsed = JSON.parse(input);
    } catch {
      const unescaped = input
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .replace(/\\\//g, '/')
        .replace(/\\b/g, '\b')
        .replace(/\\f/g, '\f')
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '\r')
        .replace(/\\t/g, '\t');
      parsed = JSON.parse(unescaped);
    }
    
    jsonInput.value = JSON.stringify(parsed, null, 2);
    updateLastUpdateTime();
    showSuccess('去转义成功!');
  } catch (e) {
    showError('去转义失败：' + (e as Error).message);
  }
};

/**
 * 转义
 */
const escapeJson = (): void => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }
    
    const parsed = JSON.parse(input);
    const jsonString = JSON.stringify(parsed);
    const escaped = jsonString.replace(/"/g, '\\"');
    skipAutoUnescape.value = true;
    jsonInput.value = escaped;
    updateLastUpdateTime();
    showSuccess('转义成功!');
  } catch (e) {
    showError('转义失败：' + (e as Error).message);
  }
};

/**
 * 自动格式化
 * @param {string} input - 输入内容
 */
const autoFormat = (input: string): void => {
  try {
    let trimmed = input.trim();
    if (!trimmed) return;
    
    const shouldAutoUnescape = props.autoUnescape !== undefined ? props.autoUnescape : jsonSettings.value.autoUnescape;

    if (shouldAutoUnescape && !skipAutoUnescape.value) {
      let parsed;
      let needsUnescape = false;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        needsUnescape = true;
        const unescaped = trimmed
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, '\\')
          .replace(/\\\//g, '/')
          .replace(/\\b/g, '\b')
          .replace(/\\f/g, '\f')
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t');
        parsed = JSON.parse(unescaped);
      }
      const formatted = JSON.stringify(parsed, null, 2);
      if (needsUnescape && formatted !== trimmed) {
        isAutoFormatting.value = true;
        jsonInput.value = formatted;
        nextTick(() => {
          isAutoFormatting.value = false;
        });
      }
      displayJsonResult(formatted);
    } else {
      skipAutoUnescape.value = false;
      const parsed = JSON.parse(trimmed);
      const formatted = JSON.stringify(parsed, null, 2);
      displayJsonResult(formatted);
    }
  } catch (e) {
    console.log('自动格式化失败，输入可能不完整:', (e as Error).message);
  }
};

/**
 * 开始调整大小
 */
const startResize = (): void => {
  isResizing.value = true;
  document.addEventListener('mousemove', handleResize);
  document.addEventListener('mouseup', stopResize);
};

/**
 * 处理调整大小
 * @param {MouseEvent} e - 鼠标事件
 */
const handleResize = (e: MouseEvent): void => {
  if (!isResizing.value) return;
  
  const container = document.getElementById('splitView-' + props.panelId);
  const leftPanel = document.getElementById('leftPanel-' + props.panelId);
  const rightPanel = document.getElementById('rightPanel-' + props.panelId);
  
  if (!container || !leftPanel || !rightPanel) return;
  
  const containerRect = container.getBoundingClientRect();
  const newWidth = e.clientX - containerRect.left;
  
  if (newWidth > 200 && newWidth < containerRect.width - 200) {
    leftPanel.style.flex = `0 0 ${newWidth}px`;
    rightPanel.style.flex = '1 1 auto';
  }
  
  calculateVirtualHeight();
};

/**
 * 停止调整大小
 */
const stopResize = (): void => {
  isResizing.value = false;
  document.removeEventListener('mousemove', handleResize);
  document.removeEventListener('mouseup', stopResize);
};

/**
 * 计算虚拟滚动高度
 */
const calculateVirtualHeight = (): void => {
  const rightPanel = document.getElementById('rightPanel-' + props.panelId);
  const jsonOutput = document.getElementById('jsonOutput-' + props.panelId);
  
  if (rightPanel && jsonOutput) {
    const panelHeader = jsonOutput.previousElementSibling as HTMLElement;
    const headerHeight = panelHeader ? panelHeader.offsetHeight : 0;
    const panelHeight = rightPanel.offsetHeight;
    const calculatedHeight = Math.max(panelHeight - headerHeight, 200);

    if (props.compact) {
      compactVirtualHeight.value = calculatedHeight;
    } else {
      jsonStore.settings.height = calculatedHeight;
    }
  }
};

/**
 * 开始拖拽调整面板高度（智能模式）
 * @param e
 */
const startPanelHeightResize = (e: MouseEvent): void => {
  e.preventDefault();
  const splitViewEl = document.getElementById('splitView-' + props.panelId);
  if (!splitViewEl) return;
  const startY = e.clientY;
  const startHeight = splitViewEl.offsetHeight;

  const handleMove = (e: MouseEvent): void => {
    const delta = e.clientY - startY;
    const newHeight = Math.max(200, startHeight + delta);
    splitViewEl.style.height = newHeight + 'px';
  };

  const handleUp = (): void => {
    document.removeEventListener('mousemove', handleMove);
    document.removeEventListener('mouseup', handleUp);
    // 记录手动高度，覆盖自适应；下次解析数据后自动清除
    manualPanelHeight.value = splitViewEl.offsetHeight;
    calculateVirtualHeight();
  };

  document.addEventListener('mousemove', handleMove);
  document.addEventListener('mouseup', handleUp);
};

/**
 * 显示错误信息
 * @param {string} message - 错误信息
 */
const showError = (message: string): void => {
  toastContainer.value?.showToast(message, 'error');
};

/**
 * 隐藏错误信息
 */
const hideError = (): void => {
};

/**
 * 显示成功信息
 * @param {string} message - 成功信息
 */
const showSuccess = (message: string): void => {
  toastContainer.value?.showToast(message, 'success');
};

/**
 * 从剪贴板粘贴
 */
const pasteFromClipboard = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    jsonInput.value = text;
    showSuccess('粘贴成功!');
  } catch (error) {
    console.log('粘贴失败:', error);
    showError('粘贴失败，请手动粘贴');
  }
};

/**
 * 对 JSON 进行排序
 * @param {SortOrder} order - 排序方式：default（默认）、asc（升序）、desc（降序）
 */
const sortJson = (order: SortOrder): void => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('没有可排序的内容');
      return;
    }
    
    const parsed = JSON.parse(input);
    
    const sortObject = (obj: unknown): unknown => {
      if (Array.isArray(obj)) {
        return obj.map(item => sortObject(item));
      } else if (obj && typeof obj === 'object') {
        let sortedObj: Record<string, unknown>;
        if (order === 'asc') {
          sortedObj = {};
          Object.keys(obj).sort().forEach(key => {
            sortedObj[key] = sortObject((obj as Record<string, unknown>)[key]);
          });
        } else if (order === 'desc') {
          sortedObj = {};
          Object.keys(obj).sort().reverse().forEach(key => {
            sortedObj[key] = sortObject((obj as Record<string, unknown>)[key]);
          });
        } else {
          sortedObj = {};
          Object.keys(obj).forEach(key => {
            sortedObj[key] = sortObject((obj as Record<string, unknown>)[key]);
          });
        }
        return sortedObj;
      }
      return obj;
    };
    
    isAutoFormatting.value = true;
    const sorted = sortObject(parsed);
    jsonInput.value = JSON.stringify(sorted, null, 2);
    currentSortOrder.value = order;
    nextTick(() => {
      isAutoFormatting.value = false;
    });
    showSuccess(`排序成功! (${order === 'asc' ? '升序' : order === 'desc' ? '降序' : '默认'})`);
    showSortMenu.value = false;
  } catch (error) {
    isAutoFormatting.value = false;
    showError('排序失败：' + (error as Error).message);
    showSortMenu.value = false;
  }
};

/**
 * 复制输入框内容
 */
const copyInput = async (): Promise<void> => {
  try {
    const input = jsonInput.value.trim();
    if (!input) {
      showError('没有可复制的内容');
      return;
    }
    await navigator.clipboard.writeText(input);
    showSuccess('复制成功!');
  } catch (error) {
    console.log('复制输入失败:', error);
    showError('复制失败，请手动复制');
  }
};

/**
 * 处理节点点击
 * @param {JsonNode} node - 节点数据
 */
const handleNodeClick = (node: JsonNode): void => {
  selectedNode.value = node.path;
  selectedNodeData.value = node;
  updateSelectedPathDisplay(node.path);
};

/**
 * 更新选中节点路径显示
 * @param {string} path - 节点路径
 */
const updateSelectedPathDisplay = (path: string): void => {
  if (!path || path === 'root') {
    selectedPathDisplay.value = '';
    return;
  }
  
  const pathParts = path.split('.').filter(part => part !== 'root');
  if (pathParts.length === 0) {
    selectedPathDisplay.value = '';
    return;
  }
  
  selectedPathDisplay.value = pathParts.join('.');
};

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的大小
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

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

/**
 * 复制节点 key
 * @param {JsonNode} node - 节点数据
 */
const copyNodeKey = async (node: JsonNode): Promise<void> => {
  try {
    await navigator.clipboard.writeText(node.key || '');
    showSuccess('复制字段名成功!');
  } catch (error) {
    console.log('复制字段名失败:', error);
    showError('复制失败，请手动复制');
  }
};

/**
 * 根据路径获取完整的节点内容
 * @param {string} path - 节点路径
 * @returns {unknown} 完整的节点内容
 */
const getNodeContentByPath = (path: string): unknown => {
  if (!path || !parsedData.value) return null;
  
  let pathParts = path.split('.').filter(part => part !== 'root');
  let content = parsedData.value;
  
  for (const part of pathParts) {
    if (content === null || typeof content !== 'object') {
      return null;
    }
    
    if (part.includes('[')) {
      const match = part.match(/^(\w+)\[(\d+)\]$/);
      if (match) {
        const arrayName = match[1];
        const index = parseInt(match[2]);
        content = content[arrayName][index];
      } else {
        return null;
      }
    } else {
      content = content[part];
    }
  }
  
  return content;
};

/**
 * 复制节点 value
 * @param {JsonNode} node - 节点数据
 */
const copyNodeValue = async (node: JsonNode): Promise<void> => {
  try {
    console.log('node:', node);
    let valueToCopy: string;
    
    if (node.type === 'arrayStart' || node.type === 'objectStart') {
      const fullContent = getNodeContentByPath(node.path);
      if (fullContent !== null) {
        valueToCopy = JSON.stringify(fullContent, null, 2);
      } else {
        valueToCopy = String(node.content);
      }
    } else if (typeof node.content === 'object' && node.content !== null) {
      valueToCopy = JSON.stringify(node.content, null, 2);
    } else {
      valueToCopy = String(node.content);
    }
    
    await navigator.clipboard.writeText(valueToCopy);
    showSuccess('复制值成功!');
  } catch (error) {
    console.log('复制值失败:', error);
    showError('复制失败，请手动复制');
  }
};

/**
 * 复制节点路径
 * @param {JsonNode} node - 节点数据
 */
const copyNodePath = async (node: JsonNode): Promise<void> => {
  try {
    if (node.path) {
      await navigator.clipboard.writeText(node.path);
      showSuccess('复制路径成功!');
    } else {
      showError('无法复制路径');
    }
  } catch (error) {
    console.log('复制路径失败:', error);
    showError('复制失败，请手动复制');
  }
};

/**
 * 删除节点
 * @param {JsonNode} node - 节点数据
 */
const deleteNode = (node: JsonNode): void => {
  try {
    if (!node.key || !node.path) {
      showError('无法删除根节点');
      return;
    }
    
    const pathParts = node.path.split('.').filter(part => part !== 'root');
    const keyToDelete = pathParts.pop();
    
    let parentPath = 'root';
    if (pathParts.length > 0) {
      parentPath = 'root.' + pathParts.join('.');
    }
    const parentNode = getNodeContentByPath(parentPath);
    
    if (!parentNode) {
      showError('无法找到父节点');
      return;
    }
    
    let key: string;
    let index: number;
    const arrayMatch = keyToDelete ? keyToDelete.match(/^(\w+)\[(\d+)\]$/) : null;
    
    if (arrayMatch && keyToDelete) {
      key = arrayMatch[1];
      index = parseInt(arrayMatch[2]);
      if (Array.isArray(parentNode[key])) {
        parentNode[key].splice(index, 1);
      } else {
        showError('删除失败：不是数组');
        return;
      }
    } else if (keyToDelete) {
      delete parentNode[keyToDelete];
    }
    
    jsonInput.value = JSON.stringify(parsedData.value, null, 2);
    showSuccess('删除节点成功!');
  } catch (error) {
    showError('删除失败：' + (error as Error).message);
  }
};

/**
 * 判断节点是否有可折叠的子节点
 * @param {JsonNode} node - 节点数据
 * @returns {boolean} 是否有可折叠的子节点
 */
const hasCollapsibleChildren = (node: JsonNode): boolean => {
  if (node.type !== 'objectStart' && node.type !== 'arrayStart') {
    return false;
  }
  
  if (!jsonPrettyRef.value) {
    return false;
  }
  
  try {
    const component = jsonPrettyRef.value as InstanceType<typeof VueJsonPretty> & {
      getChildrenPaths: (path: string, depth?: number) => string[];
    };
    const childrenPaths = component.getChildrenPaths(node.path, 1) || [];
    return childrenPaths.length > 0;
  } catch {
    return false;
  }
};

/**
 * 判断是否应该在当前节点显示操作栏
 * 只在节点的开始位置显示，不在结束位置显示
 * @param {JsonNode} node - 节点数据
 * @returns {boolean} 是否显示操作栏
 */
const shouldShowNodeActions = (node: JsonNode): boolean => {
  if (node.type === 'objectEnd' || node.type === 'arrayEnd') {
    return false;
  }
  
  return true;
};

/**
 * 获取折叠/展开菜单项配置
 * @param node
 * @param expandAll
 * @param collapseAll
 * @param expandToLevel
 * @returns 展开/折叠菜单项列表
 */
const getExpandCollapseMenuItems = (
  node: JsonNode,
  expandAll: (level?: number, cascade?: boolean) => void,
  collapseAll: (level?: number, cascade?: boolean) => void,
  expandToLevel: (level: number) => void
): DropdownMenuItem[] => {
  return [
    {
      id: 'expand-all',
      icon: '⏬',
      label: '展开所有',
      title: '展开所有子节点',
      action: () => expandAll()
    },
    {
      id: 'collapse-all',
      icon: '⏫',
      label: '折叠所有',
      title: '折叠所有子节点',
      action: () => collapseAll()
    },
    {
      id: 'divider-3',
      label: '',
      divider: true
    },
    {
      id: 'expand-level-1',
      icon: '🔽',
      label: '展开前1级',
      title: '展开前 1 级子节点',
      action: () => expandToLevel(1)
    },
    {
      id: 'collapse-level-1',
      icon: '🔼',
      label: '折叠第1级',
      title: '折叠第 1 级子节点',
      action: () => collapseAll(1, false)
    },
    {
      id: 'divider-1',
      label: '',
      divider: true
    },
    {
      id: 'expand-level-2',
      icon: '🔽',
      label: '展开前2级',
      title: '展开前 2 级子节点',
      action: () => expandToLevel(2)
    },
    {
      id: 'collapse-level-2',
      icon: '🔼',
      label: '折叠第2级',
      title: '折叠第 2 级子节点',
      action: () => collapseAll(2, false)
    },
    {
      id: 'divider-2',
      label: '',
      divider: true
    },
    {
      id: 'expand-level-3',
      icon: '🔽',
      label: '展开前3级',
      title: '展开前 3 级子节点',
      action: () => expandToLevel(3)
    },
    {
      id: 'collapse-level-3',
      icon: '🔼',
      label: '折叠第3级',
      title: '折叠第 3 级子节点',
      action: () => collapseAll(3, false)
    }
  ];
};

/**
 * 获取"更多"菜单项配置
 * @param node
 * @returns 更多菜单项列表
 */
const getMoreMenuItems = (node: JsonNode): DropdownMenuItem[] => {
  const items: DropdownMenuItem[] = [
    {
      id: 'copy-path',
      icon: '📋',
      label: '复制路径',
      title: '复制节点的完整路径',
      visible: true,
      action: () => copyNodePath(node)
    }
  ];
  
  if (node.key) {
    items.push(
      {
        id: 'divider',
        label: '',
        divider: true,
        visible: true
      },
      {
        id: 'delete',
        icon: '🗑️',
        label: '删除节点',
        title: '删除当前节点',
        danger: true,
        visible: true,
        action: () => deleteNode(node)
      }
    );
  }
  
  return items;
};

/**
 * 显示收藏对话框
 */
const showFavoriteInputDialog = (): void => {
  if (!isValidJson.value || !jsonInput.value.trim()) {
    showError('没有可收藏的 JSON 数据');
    return;
  }
  favoriteName.value = currentName.value === '未命名记录' ? '' : currentName.value;
  showFavoriteDialog.value = true;
};

/**
 * 确认收藏
 * 根据不同失败原因显示具体的错误提示
 * 支持重复收藏检测和二次确认
 */
const confirmFavorite = (): void => {
  if (!favoriteName.value.trim()) {
    showError('请输入收藏名称');
    return;
  }

  const data = jsonInput.value;

  if (!data || !data.trim()) {
    showError('收藏失败：没有可收藏的数据');
    return;
  }

  const dataSize = new Blob([data]).size;
  if (dataSize > 512 * 1024) {
    showError(`收藏失败：数据过大（${(dataSize / 1024).toFixed(1)} KB），超过上限（512 KB）`);
    return;
  }

  if (jsonStore.favoriteRecords.length >= 50) {
    showError('收藏失败：收藏数量已达上限（50条），请删除部分收藏后重试');
    return;
  }

  const result = jsonStore.addFavorite(favoriteName.value.trim(), data);
  
  if (!result.success) {
    showError('收藏失败：请检查输入数据');
    return;
  }

  if (result.isDuplicate) {
    duplicateOldName.value = result.duplicateName || '';
    showFavoriteDialog.value = false;
    showDuplicateConfirmDialog.value = true;
  } else {
    showSuccess('收藏成功!');
    showFavoriteDialog.value = false;
  }
};

/**
 * 确认覆盖重复收藏
 * 使用新名称更新已存在的收藏记录
 */
const confirmDuplicateFavorite = (): void => {
  const data = jsonInput.value;
  
  if (data && favoriteName.value.trim()) {
    jsonStore.updateExistingFavorite(favoriteName.value.trim(), data);
    showSuccess(`收藏已更新！旧名称："${duplicateOldName.value}" → 新名称："${favoriteName.value.trim()}"`);
  }
  
  showDuplicateConfirmDialog.value = false;
  duplicateOldName.value = '';
  favoriteName.value = '';
};

/**
 * 取消覆盖重复收藏
 * 保持原有的收藏不变
 */
const cancelDuplicateFavorite = (): void => {
  showDuplicateConfirmDialog.value = false;
  duplicateOldName.value = '';
};

/**
 * 取消收藏
 */
const cancelFavorite = (): void => {
  showFavoriteDialog.value = false;
  favoriteName.value = '';
};

/**
 * 处理命名修改
 * 名称未变化时跳过，避免 displayJsonResult 等场景触发不必要的 renameByContentHash 写入
 * 同步更新历史记录和收藏记录的命名
 * @param newName
 */
const handleNameChange = (newName: string): void => {
  if (newName === currentName.value) return;
  currentName.value = newName;
  emit('update:name', newName);
  if (currentContentHash.value) {
    jsonStore.renameByContentHash(currentContentHash.value, newName);
  }
};

/**
 * 切换搜索面板显示状态
 */
const toggleSearchPanel = (): void => {
  showSearchPanel.value = !showSearchPanel.value;
  if (!showSearchPanel.value) {
    clearSearch();
  } else {
    // 打开时自动聚焦到输入框
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
};

/**
 * 执行搜索
 */
const handleSearch = (): void => {
  if (!searchKeyword.value.trim()) {
    clearSearch();
    return;
  }
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  const results = component?.search({
    keyword: searchKeyword.value,
    caseSensitive: searchCaseSensitive.value,
    regex: searchUseRegex.value,
  });
  
  searchResults.value = results || [];
  currentSearchIndex.value = results && results.length > 0 ? 0 : -1;
};

/**
 * 下一个搜索结果
 */
const handleNextResult = (): void => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  const result = component?.scrollToNextResult();
  if (result) {
    currentSearchIndex.value = (currentSearchIndex.value + 1) % searchResults.value.length;
  }
};

/**
 * 上一个搜索结果
 */
const handlePrevResult = (): void => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  const result = component?.scrollToPrevResult();
  if (result) {
    currentSearchIndex.value = (currentSearchIndex.value - 1 + searchResults.value.length) % searchResults.value.length;
  }
};

/**
 * 清除搜索
 */
const clearSearch = (): void => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  component?.clearSearch();
  searchKeyword.value = '';
  searchResults.value = [];
  currentSearchIndex.value = -1;
};

/**
 * 搜索结果变化处理
 * @param newResults
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleSearchResultChange = (newResults: any[]): void => {
  searchResults.value = newResults;
  currentSearchIndex.value = newResults.length > 0 ? 0 : -1;
};

// ====================================
// 编辑功能
// ====================================

/**
 * 编辑面板键盘事件处理
 * 短值模式（≤20字符）：Enter 保存；长值模式：Enter 正常换行
 * @param event
 */
const handleEditKeydown = (event: KeyboardEvent): void => {
  if (editValue.value.length <= 20) {
    event.preventDefault();
    handleSave();
  }
};

/**
 * 点击编辑图标，进入编辑模式
 * 设置编辑路径和初始值，通知组件进入编辑状态，自动聚焦输入框
 * @param node
 */
const handleEditClick = (node: JsonNode): void => {
  editingPath.value = node.path;
  editValue.value =
    node.content === null
      ? 'null'
      : node.content === undefined
        ? 'undefined'
        : String(node.content);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  component?.startEdit(node.path);
  registerOutsideClick();
  nextTick(() => {
    editInputRef.value?.focus();
  });
};

/**
 * 保存编辑
 * 智能解析值类型（null/undefined/boolean/number/string），调用组件 API 更新值
 * 使用 isSavingEdit 防止 blur 和 enter 重复触发
 */
const handleSave = (): void => {
  console.log("进入了保存编辑")
  if (!editingPath.value || isSavingEdit.value) return;
  isSavingEdit.value = true;
  console.log("进入了保存编辑2")
  let value: unknown = editValue.value;
  if (value === 'null') value = null;
  else if (value === 'undefined') value = undefined;
  else if (value === 'true') value = true;
  else if (value === 'false') value = false;
  else if (!isNaN(Number(value)) && String(value).trim() !== '') value = Number(value);
  else if (
    (String(value).startsWith('"') && String(value).endsWith('"')) ||
    (String(value).startsWith("'") && String(value).endsWith("'"))
  ) {
    value = String(value).slice(1, -1);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  component?.updateValue(editingPath.value, value);
  handleCancel();
  isSavingEdit.value = false;
};

/**
 * 取消编辑
 * 通知组件退出编辑状态，清空本地编辑数据
 */
const handleCancel = (): void => {
  unregisterOutsideClick();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = jsonPrettyRef.value as any;
  component?.stopEdit();
  editingPath.value = '';
  editValue.value = '';
};

/**
 * 数据更新事件处理
 * 编辑保存后组件通过 update:data 事件通知数据变更，同步更新左侧输入框和本地数据
 * @param newData
 */
const handleDataUpdate = (newData: unknown): void => {
  const formatted = JSON.stringify(newData, null, 2);
  isAutoFormatting.value = true;
  jsonInput.value = formatted;
  parsedData.value = newData as string | number | boolean | unknown[] | Record<string, unknown>;
  nextTick(() => {
    isAutoFormatting.value = false;
  });
  updateLastUpdateTime();
};

// ====================================
// Expose 方法
// ====================================



/** 恢复操作标志，防止 displayJsonResult 中的命名同步覆盖恢复时设置的名称 */
let isRestoring = false;

/**
 * 从历史记录恢复数据
 * @param data - 恢复的 JSON 数据
 * @param contentHash - 数据的内容哈希
 * @param name - 记录名称
 */
const restoreFromHistory = (data: string, contentHash: string, name: string): void => {
  isRestoring = true;
  isAutoFormatting.value = true;
  jsonInput.value = data;
  currentContentHash.value = contentHash;
  currentName.value = name;
  emit('update:name', name);
  nextTick(() => {
    isAutoFormatting.value = false;
    autoFormat(data);
  });
};

/**
 * 获取当前内容哈希
 * @returns 当前内容哈希，未加载内容时为 null
 */
const getContentHash = (): string | null => {
  return currentContentHash.value;
};

defineExpose<JsonEditorPanelExposed>({
  restoreFromHistory,
  getContentHash,
  clearData: clearJson,
});
</script>

<style lang="scss">
@use 'index' as *;
</style>
