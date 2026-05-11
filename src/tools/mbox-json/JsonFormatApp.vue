<template>
  <div class="json-format-container">
    <div class="header">
      <div class="title-section">
        <div class="logo-icon-sm" />
        <div class="title-text">
          <div class="title-main">
            JSON Formatter
            <span class="version-badge">v{{ metadata.version }}</span>
          </div>
          <div class="title-sub">
            格式化 · 压缩 · 树形视图
          </div>
        </div>
      </div>
      <div class="actions">
        <div class="btn-group mode-switch-group">
          <button 
            class="btn" 
            :class="{ 'active': mode === 'standard' }"
            @click="mode = 'standard'"
          >
            📝 标准
          </button>
          <button 
            class="btn" 
            :class="{ 'active': mode === 'smart' }"
            @click="mode = 'smart'"
          >
            🧠 智能
          </button>
        </div>
        <div class="btn-group">
          <button class="btn" @click="openInNewTab">
            🔗 新窗口
          </button>
          <button class="btn" @click="toggleHistoryPanel">
            📚 历史
          </button>
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleSampleMenu">
              📄 示例数据
            </button>
            <div v-show="showSampleMenu" ref="sampleMenu" class="sample-menu">
              <div class="sample-menu-header">
                选择示例数据
              </div>
              <!-- 标准模式示例 -->
              <template v-if="mode === 'standard'">
                <div class="sample-menu-item" @click="loadSampleData('simple')">
                  简单 JSON
                </div>
                <div class="sample-menu-item" @click="loadSampleData('nested')">
                  嵌套 JSON
                </div>
              </template>
              <!-- 智能模式示例 -->
              <template v-else>
                <div class="sample-menu-item" @click="loadSampleData('log-simple')">
                  简单日志
                </div>
                <div class="sample-menu-item" @click="loadSampleData('log-complex')">
                  复杂日志
                </div>
                <div class="sample-menu-item" @click="loadSampleData('log-multiline')">
                  多行日志
                </div>
              </template>
            </div>
          </div>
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
          <button class="btn" title="设置" @click="toggleSettings">
            ⚙️ 设置
          </button>
        </div>
      </div>
    </div>

    <!-- 标准模式 -->
    <JsonEditorPanel
      v-if="mode === 'standard'"
      ref="standardPanelRef"
      v-model="standardJsonInput"
      :name="standardName"
      panel-id="standard"
      @update:name="standardName = $event"
    />

    <!-- 智能模式 -->
    <div v-if="mode === 'smart'" class="smart-mode-container" @scroll="handleSmartModeScroll">
      <CollapsePanel v-model:open="logInputOpen" animated class="log-input-section">
        <template #header="{ open }">
          <div class="log-input-header">
            <span style="cursor: pointer">
              <span>📋</span> 日志输入
            </span>
            <div class="log-input-header-actions">
              <button class="icon-btn" @click.stop="parseLogInput">🔍 解析</button>
              <button class="icon-btn" @click.stop="clearLogInput">🗑 清空</button>
              <button class="icon-btn" @click.stop="pasteLogInput">📋 粘贴</button>
              <button class="icon-btn" @click.stop="copyLogInput">📋 复制</button>
            </div>
          </div>
        </template>
        <template #default>
          <textarea
            v-model="logInput"
            class="log-textarea"
            spellcheck="false"
            placeholder="粘贴包含 JSON 的日志文本，例如：请求={&quot;name&quot;: &quot;test&quot;},用户上下文={&quot;role&quot;: &quot;admin&quot;}；或包含 JSON 的文本、支持任意行"
            @input="handleLogInput"
          />
        </template>
      </CollapsePanel>

      <div v-if="extractedJsons.length > 0" class="extracted-nav">
        <span class="extracted-nav-label">已识别 {{ extractedJsons.length }} 段 ·</span>
        <button
          v-for="(item, idx) in extractedJsons"
          :key="idx"
          class="extracted-nav-tag"
          :class="{ active: openPanelValues.includes(String(idx)) }"
          @click="scrollToPanel(idx)"
        >
          {{ item.key || `JSON ${idx + 1}` }}
        </button>
      </div>
      <div v-else-if="logInput.trim() && hasParsedLog" class="extracted-nav">
        <span class="extracted-nav-label">未识别到有效的 JSON 数据</span>
      </div>

      <CollapseGroup v-model="openPanelValues" type="multiple" class="smart-panels-list">
        <CollapsePanel
          v-for="(item, idx) in extractedJsons"
          :key="idx"
          :value="String(idx)"
          :animated="false"
          :id="`smart-panel-${idx}`"
          class="smart-panel-wrapper"
        >
          <template #header>
            <div class="smart-panel-header">
              <span class="smart-panel-index">{{ item.key || `JSON #${idx + 1}` }}</span>
              <Tooltip content="从日志中提取的键名（来源标识）" />
            </div>
          </template>
          <template #default>
            <div class="smart-panel-content">
              <JsonEditorPanel
                v-model="extractedJsons[idx].json"
                :name="item.key || `JSON #${idx + 1}`"
                :panel-id="`smart-${idx}`"
                :auto-unescape="false"
                compact
                @update:name="handleSmartPanelNameUpdate()"
              />
            </div>
          </template>
        </CollapsePanel>
      </CollapseGroup>

      <button
        v-if="showScrollTopBtn"
        class="scroll-top-btn"
        @click="scrollToTop"
      >
        ⬆ 顶部
      </button>
    </div>

    <settings-panel 
      v-model="jsonStore.settings" 
      :is-open="showSettings"
      @close="toggleSettings"
    />
    <div class="settings-overlay" :class="{ 'open': showSettings }" @click="toggleSettings" />

    <!-- 历史记录面板 -->
    <HistoryPanel 
      :is-open="showHistoryPanel" 
      @close="showHistoryPanel = false"
      @restore="handleRestoreFromHistory"
    />

    <WhatsNew ref="whatsNewRef" :tool-metadata="metadata" />

    <!-- 智能模式下历史恢复的二次确认对话框 -->
    <div
      v-if="showModeSwitchConfirmDialog"
      class="favorite-dialog-overlay duplicate-confirm-overlay"
      :class="{ 'open': showModeSwitchConfirmDialog }"
      @click="cancelModeSwitchRestore"
    >
      <div class="favorite-dialog duplicate-confirm-dialog" @click.stop>
        <h3>⚠️ 切换模式提醒</h3>
        <p class="duplicate-warning-text">
          恢复历史记录将切换到标准模式，当前智能模式下的面板数据将被保留。
        </p>
        <div class="dialog-actions">
          <button class="btn btn-cancel" @click="cancelModeSwitchRestore">
            取消
          </button>
          <button class="btn btn-confirm" @click="confirmModeSwitchRestore">
            确认切换
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue';
import SettingsPanel from './SettingsPanel.vue';
import HistoryPanel from './HistoryPanel.vue';
import WhatsNew from '../../components/WhatsNew/index.vue';
import Tooltip from '../../components/Tooltip/index.vue';
import CollapsePanel from '../../components/CollapsePanel/index.vue';
import CollapseGroup from '../../components/CollapsePanel/CollapseGroup.vue';
import JsonEditorPanel from './components/JsonEditorPanel/index.vue';
import type { JsonEditorPanelExposed } from './components/JsonEditorPanel/types';
import { generateSampleData, generateLogSampleData } from './utils/sampleDataGenerator';
import { extractJsonFromLog } from './utils/jsonExtractor';
import type { JsonToolMode, ExtractedJson } from './types';
import { useJsonStore } from '../../stores/jsonStore';
import { useThemeStore } from '../../stores/themeStore';
import { metadata } from './metadata';
import { trackPageView } from '../../utils/analytics';
import { USER_GUIDE_URL } from '../../config/constants';

/**
 * JSON 格式化应用组件
 * 提供 JSON 格式化、压缩、树形视图等功能
 * 支持标准模式和智能模式
 * @component
 */
defineOptions({
  name: 'JsonFormatApp'
});

// ====================================
// Store 实例
// ====================================

const jsonStore = useJsonStore();
const themeStore = useThemeStore();

// ====================================
// 组件引用
// ====================================

/**
 * WhatsNew 组件引用
 */
const whatsNewRef = ref<InstanceType<typeof WhatsNew> | null>(null);

/**
 * 标准模式 JsonEditorPanel 组件引用
 */
const standardPanelRef = ref<InstanceType<typeof JsonEditorPanel> & JsonEditorPanelExposed | null>(null);

// ====================================
// 响应式状态
// ====================================

/**
 * 当前模式
 */
const mode = ref<JsonToolMode>(jsonStore.settings.defaultMode);

watch(mode, (newMode) => {
  trackPageView(`/json-format/${newMode}`, `${newMode === 'standard' ? '标准' : '智能'}模式`);
}, { immediate: true });

/**
 * 标准模式 JSON 输入内容
 */
const standardJsonInput = ref<string>('');

/**
 * 标准模式记录名称
 */
const standardName = ref<string>('未命名记录');

/**
 * 是否显示示例数据菜单
 */
const showSampleMenu = ref<boolean>(false);

/**
 * 示例数据菜单引用
 */
const sampleMenu = ref<HTMLElement | null>(null);

/**
 * 是否显示设置面板
 */
const showSettings = ref<boolean>(false);

/**
 * 是否显示历史记录面板
 */
const showHistoryPanel = ref<boolean>(false);

/**
 * 智能模式：日志输入内容
 */
const logInput = ref<string>('');

/**
 * 智能模式：从日志中提取的 JSON 列表
 */
const extractedJsons = ref<ExtractedJson[]>([]);

/**
 * 智能模式：是否已经解析过日志
 */
const hasParsedLog = ref<boolean>(false);

/**
 * 智能模式：展开的面板 value 列表
 */
const openPanelValues = ref<string[]>([]);

/**
 * 日志输入区是否展开
 */
const logInputOpen = ref<boolean>(true);

/**
 * 当前活跃的面板索引（用于锚点高亮）
 */
const activePanelIndex = ref<number>(0);

/**
 * 是否显示回到顶部按钮
 */
const showScrollTopBtn = ref<boolean>(false);

/**
 * 智能模式滚动监听
 */
const handleSmartModeScroll = (e: Event): void => {
  const target = e.target as HTMLElement;
  showScrollTopBtn.value = target.scrollTop > 200;
};

/**
 * 滚动到顶部
 */
const scrollToTop = (): void => {
  const container = document.querySelector('.smart-mode-container');
  if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * 复制日志输入内容到剪贴板
 */
const copyLogInput = async (): Promise<void> => {
  if (!logInput.value) return;
  try {
    await navigator.clipboard.writeText(logInput.value);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = logInput.value;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
};

/**
 * 粘贴剪贴板内容到日志输入区
 */
const pasteLogInput = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      logInput.value = text;
      parseLogInput();
    }
  } catch {
    // 剪贴板权限被拒绝
  }
};

/**
 * 智能模式下历史恢复的二次确认对话框
 */
const showModeSwitchConfirmDialog = ref<boolean>(false);

/**
 * 待恢复的历史记录数据（用于二次确认后执行）
 */
const pendingRestoreData = ref<{ data: string; contentHash: string; name: string } | null>(null);

/**
 * 防抖定时器
 */
let logDebounceTimer: number | null = null;

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载时执行
 */
onMounted(() => {
  setupEventListeners();
  loadUrlData();
});

// ====================================
// 组件方法
// ====================================

/**
 * 从 URL 参数加载 JSON 数据
 */
const loadUrlData = (): void => {
  const urlParams = new URLSearchParams(window.location.search);
  const dataParam = urlParams.get('data');
  if (dataParam) {
    try {
      const decodedData = decodeURIComponent(dataParam);
      standardJsonInput.value = decodedData;
    } catch (e) {
      console.log('解析URL参数失败:', e);
    }
  }
};

/**
 * 设置事件监听器
 */
const setupEventListeners = (): void => {
  document.addEventListener('click', (e) => {
    if (sampleMenu.value && !sampleMenu.value.contains(e.target as Node) && 
        !(e.target as Element).closest('.sample-btn-wrapper')) {
      showSampleMenu.value = false;
    }
  });
};

/**
 * 切换设置面板显示状态
 */
const toggleSettings = (): void => {
  showSettings.value = !showSettings.value;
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
 * 在新标签页中打开语雀在线文档
 */
const openUserGuide = (): void => {
  window.open(USER_GUIDE_URL, '_blank');
};

/**
 * 切换示例数据菜单
 */
const toggleSampleMenu = (): void => {
  showSampleMenu.value = !showSampleMenu.value;
};

/**
 * 加载示例数据
 * @param {string} type - 示例数据类型
 */
const loadSampleData = (type: string): void => {
  if (type.startsWith('log-')) {
    logInput.value = generateLogSampleData(type);
    parseLogInput();
  } else {
    standardJsonInput.value = generateSampleData(type);
  }
  showSampleMenu.value = false;
};

/**
 * 切换历史记录面板
 */
const toggleHistoryPanel = (): void => {
  showHistoryPanel.value = !showHistoryPanel.value;
};

/**
 * 在新标签页打开工具
 */
const openInNewTab = (): void => {
  chrome.tabs.create({
    url: chrome.runtime.getURL('pages/tools/mbox-json.html')
  });
};

/**
 * 处理从历史记录恢复数据
 * 标准模式：直接恢复
 * 智能模式：弹出二次确认，确认后切换到标准模式恢复
 * @param data - JSON 数据
 * @param contentHash - 内容哈希
 * @param name - 记录名称
 */
const handleRestoreFromHistory = (data: string, contentHash: string, name: string): void => {
  if (mode.value === 'smart') {
    pendingRestoreData.value = { data, contentHash, name };
    showModeSwitchConfirmDialog.value = true;
    showHistoryPanel.value = false;
  } else {
    standardPanelRef.value?.restoreFromHistory(data, contentHash, name);
    showHistoryPanel.value = false;
  }
};

/**
 * 确认切换模式恢复历史记录
 */
const confirmModeSwitchRestore = (): void => {
  if (pendingRestoreData.value) {
    mode.value = 'standard';
    const { data, contentHash, name } = pendingRestoreData.value;
    // 等待模式切换和组件渲染后再恢复
    setTimeout(() => {
      standardPanelRef.value?.restoreFromHistory(data, contentHash, name);
    }, 100);
    pendingRestoreData.value = null;
  }
  showModeSwitchConfirmDialog.value = false;
};

/**
 * 取消切换模式恢复
 */
const cancelModeSwitchRestore = (): void => {
  pendingRestoreData.value = null;
  showModeSwitchConfirmDialog.value = false;
};

// ====================================
// 智能模式方法
// ====================================

/**
 * 处理日志输入（防抖自动解析）
 */
const handleLogInput = (): void => {
  if (logDebounceTimer) {
    clearTimeout(logDebounceTimer);
  }
  logDebounceTimer = window.setTimeout(() => {
    parseLogInput();
  }, 800);
};

/**
 * 解析日志输入，提取 JSON
 */
const parseLogInput = (): void => {
  hasParsedLog.value = true;
  if (!logInput.value.trim()) {
    extractedJsons.value = [];
    openPanelValues.value = [];
    return;
  }
  extractedJsons.value = extractJsonFromLog(logInput.value);
  openPanelValues.value = extractedJsons.value.map((_, i) => String(i));
  activePanelIndex.value = 0;
  if (extractedJsons.value.length > 0) {
    logInputOpen.value = false;
    nextTick(() => {
      const container = document.querySelector('.smart-mode-container');
      if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
};

/**
 * 清空日志输入
 */
const clearLogInput = (): void => {
  logInput.value = '';
  extractedJsons.value = [];
  hasParsedLog.value = false;
  openPanelValues.value = [];
  logInputOpen.value = true;
};

/**
 * 切换面板折叠状态
 * @param idx - 面板索引
 */
const scrollToPanel = (idx: number): void => {
  activePanelIndex.value = idx;
  const value = String(idx);
  if (!openPanelValues.value.includes(value)) {
    openPanelValues.value = [...openPanelValues.value, value];
  }
  nextTick(() => {
    const el = document.getElementById(`smart-panel-${idx}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
};

/**
 * 处理智能模式面板名称更新
 * @param idx - 面板索引
 * @param newName - 新名称
 */
const handleSmartPanelNameUpdate = (): void => {
};
</script>

<!--工具样式，不需要 scope-->
<style lang="scss">
@use 'JsonFormatApp' as *;
</style>
