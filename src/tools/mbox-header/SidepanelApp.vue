<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="header-sidepanel">
    <!-- 顶部：标题 + 总开关 + 操作按钮组 -->
    <header class="sp-header">
      <h1>请求头工具</h1>
      <label class="sp-switch">
        <input
          type="checkbox"
          :checked="headerStore.enabled"
          @change="headerStore.setEnabled(!headerStore.enabled)"
        >
        总开关
      </label>
    </header>

    <div class="btn-group sp-actions">
      <button
        class="btn"
        :disabled="activeIsEditor"
        :title="activeIsEditor ? '当前已在规则编辑页' : '打开规则编辑页'"
        @click="openEditor"
      >
        ⚙ 规则编辑
      </button>
      <button class="btn" title="关闭侧边栏" @click="closePanel">
        ✕ 关闭侧边栏
      </button>
    </div>

    <!-- 生效状态：紧贴操作栏，一眼看到「本页到底生不生效」 -->
    <div class="sp-status">
      <div v-if="!headerStore.enabled" class="sp-status-line muted">
        ⏸ 已暂停
      </div>
      <div v-else-if="!activeProfile" class="sp-status-line muted">
        ○ 未激活方案
      </div>
      <div v-else-if="!monitorAvailable" class="sp-status-line muted">
        监测不可用（需重新加载扩展）
      </div>
      <div v-else-if="!monitorRunning" class="sp-status-line muted sp-status-off">
        <span>监测未启用，无法探测是否生效</span>
        <button class="sp-status-start" :disabled="currentTabId === null" @click="startMonitor">
          开启
        </button>
      </div>
      <div v-else-if="monitorPaused" class="sp-status-line muted">
        <span>⏸ 已暂停检测（编辑页不统计）</span>
        <span class="sp-status-sub">
          {{ sourceClosed ? '数据来源标签页已关闭，以下为关闭前的记录' : '以下为切换前的记录' }}
        </span>
      </div>
      <div v-else-if="monitorEntries.length > 0" class="sp-status-line ok">
        ● 本页生效中
      </div>
      <div v-else class="sp-status-line muted">
        ○ 本页暂无请求命中
      </div>
    </div>

    <!-- 生效方案：全局上下文，放在段切换之前（先看「用哪套」，再看「看哪块」） -->
    <div class="sp-profile-row">
      <span class="sp-profile-label">生效方案</span>
      <select v-model="activeProfileSelect" class="input sp-profile-select" title="切换生效方案">
        <option value="">
          未激活
        </option>
        <option v-for="profile in headerStore.profiles" :key="profile.id" :value="profile.id">
          {{ profile.name }}
        </option>
      </select>
    </div>

    <!-- 段切换：规则组（启停）| 监测（浏览器回执的真实命中） -->
    <div class="btn-group sp-tabs">
      <button class="btn" :class="{ active: activeTab === 'groups' }" @click="activeTab = 'groups'">
        规则组
      </button>
      <button class="btn" :class="{ active: activeTab === 'monitor' }" @click="activeTab = 'monitor'">
        监测
      </button>
    </div>

    <template v-if="activeTab === 'groups'">
      <div v-if="headerStore.profiles.length === 0" class="sp-empty">
        暂无方案，请先在规则编辑页创建
      </div>

      <!-- 生效方案的规则组：点一下即启用 / 停用（与工具页同一份数据） -->
      <div v-if="activeProfile" class="sp-groups">
        <div class="sp-groups-head">
          <span>规则组</span>
          <span class="sp-groups-hint">{{ enabledGroupCount }}/{{ activeProfile.ruleGroups.length }} 启用</span>
        </div>
        <div
          v-for="group in activeProfile.ruleGroups"
          :key="group.id"
          class="sp-group"
          :class="{ 'is-off': !isGroupEnabled(group) }"
        >
          <span class="sp-group-name" :title="group.name">{{ group.name }}</span>
          <span class="sp-group-meta">{{ enabledHeaderCount(group) }} 条</span>
          <button
            class="sp-group-toggle"
            :class="{ 'is-off': !isGroupEnabled(group) }"
            :title="isGroupEnabled(group) ? '停用该规则组' : '启用该规则组'"
            @click="toggleGroup(group)"
          >
            {{ isGroupEnabled(group) ? '✓ 已启用' : '⏸ 已停用' }}
          </button>
        </div>
        <div v-if="activeProfile.ruleGroups.length === 0" class="sp-empty">
          该方案暂无规则组
        </div>
      </div>
    </template>

    <!-- 监测：只统计当前窗口激活标签页的真实命中 -->
    <template v-else>
      <MonitorPanel
        :tab-id="currentTabId"
        :running="monitorRunning"
        :available="monitorAvailable"
        :entries="monitorEntries"
        :paused="monitorPaused"
        :target-host="sourceHost"
        :target-closed="sourceClosed"
        :aggregate="headerStore.aggregateMonitor"
        @start="startMonitor"
        @stop="stopMonitor"
        @clear="clearMonitor"
      />

      <!-- 设置：只影响侧边栏自身行为，与 DNR 无关 -->
      <div class="sp-monitor-settings">
        <label class="sp-monitor-setting">
          <input
            type="checkbox"
            :checked="headerStore.autoStartMonitor"
            @change="toggleAutoStartMonitor"
          >
          打开侧边栏时自动开始监测
        </label>
        <label class="sp-monitor-setting">
          <input
            type="checkbox"
            :checked="headerStore.aggregateMonitor"
            @change="headerStore.setAggregateMonitor(!headerStore.aggregateMonitor)"
          >
          按请求聚合展示（同一请求命中多个规则组合并一行）
        </label>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * 请求头工具侧边栏
 *
 * 只读监控当前窗口激活标签页的生效状态 + Profile 快速切换
 * + 生效 Profile 的规则组启停（与工具页同一份数据，经 storage 同步）
 *
 * 侧边栏按浏览器窗口存在，多实例经 storage 同步（store 内处理）
 */
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useThemeStore } from '../../stores/themeStore';
import { trackAction } from '../../utils/analytics';
import { isGroupEnabled } from './core/compile';
import { EDITOR_PAGE_PATH, isEditorUrl } from './core/editorTab';
import { hostOf } from './core/monitor';
import { createMonitorClient } from './core/monitorClient';
import { useHeaderToolStore } from './stores/headerToolStore';
import type { MonitorEntry, RuleGroup } from './types';
import MonitorPanel from './MonitorPanel.vue';

defineOptions({ name: 'SidepanelApp' });

const headerStore = useHeaderToolStore();
// 实例化以应用主题 class 到 body
useThemeStore();

const activeProfile = computed(() => headerStore.activeProfile);

/** 侧边栏当前段：规则组启停 / 命中监测 */
const activeTab = ref<'groups' | 'monitor'>('groups');

/** 生效 Profile 下拉框：选中即切换生效（空串 = 未激活） */
const activeProfileSelect = computed<string>({
  get: () => headerStore.activeProfileId ?? '',
  set: (value: string) => headerStore.setActiveProfile(value || null)
});

/** 规则编辑页完整 URL（判断激活标签页是否为编辑页） */
const editorUrl = chrome.runtime.getURL(EDITOR_PAGE_PATH);

/** 当前窗口激活标签页 ID（状态卡与监测都按 tab 走） */
const currentTabId = ref<number | null>(null);
/** 激活标签页是否规则编辑页（编辑页只暂停记录，不切换数据来源） */
const activeIsEditor = ref(false);
/** 数据来源标签页 ID（暂停期间保持不变，用于判断「已关闭」） */
const sourceTabId = ref<number | null>(null);
/** 数据来源标签页 host，仅用于展示 */
const sourceHost = ref('');
/** 数据来源标签页是否已关闭（暂停期间被关掉） */
const sourceClosed = ref(false);

// ========== 监测会话（状态卡与监测面板共用同一份数据） ==========

/** 监测会话是否进行中 */
const monitorRunning = ref(false);
/** 是否因切到规则编辑页而暂停记录（数据保留） */
const monitorPaused = ref(false);
/** onRuleMatchedDebug 是否可用（商店打包版本不可用，需开发者模式安装） */
const monitorAvailable = ref(true);
/** 当前 tab 的命中记录 */
const monitorEntries = ref<MonitorEntry[]>([]);

const monitorClient = createMonitorClient();
monitorClient.onSnapshot((snapshot) => {
  monitorEntries.value = snapshot.entries;
  monitorPaused.value = snapshot.paused === true;
});
monitorClient.onUnavailable(() => {
  monitorAvailable.value = false;
  monitorRunning.value = false;
  monitorPaused.value = false;
});

/**
 * 开始监测当前 tab
 *
 * @param source - 触发来源，manual 为用户点击「开启」，auto 为自动启动（不埋点，避免切标签虚高）
 */
const startMonitor = (source: 'manual' | 'auto' = 'manual'): void => {
  if (source === 'manual') {
    trackAction('mbox-header/monitor-start');
  }
  monitorClient.start(currentTabId.value);
  monitorRunning.value = true;
  monitorPaused.value = false;
};

/** 停止监测并清空展示 */
const stopMonitor = (): void => {
  monitorClient.stop();
  monitorRunning.value = false;
  monitorPaused.value = false;
  monitorEntries.value = [];
};

/** 清空当前 tab 的记录 */
const clearMonitor = (): void => {
  monitorClient.clear();
  monitorEntries.value = [];
};

/**
 * 切换「打开侧边栏时自动开始监测」
 *
 * 开启即立刻开始、关闭即停止：与文案语义一致，避免「勾了没反应」
 */
const toggleAutoStartMonitor = (): void => {
  const next = !headerStore.autoStartMonitor;
  headerStore.setAutoStartMonitor(next);
  if (next) {
    startMonitor('auto');
  } else {
    stopMonitor();
  }
};

/** 生效 Profile 中启用的规则组数 */
const enabledGroupCount = computed(
  () => activeProfile.value?.ruleGroups.filter((group) => isGroupEnabled(group)).length ?? 0
);

/**
 * 规则组内启用的 header 条数（停用的不计入）
 * @param {RuleGroup} group - 目标规则组
 * @returns {number} 启用条数
 */
const enabledHeaderCount = (group: RuleGroup): number =>
  group.headers.filter((header) => header.enabled !== false).length;

/**
 * 启用 / 停用规则组
 * @param {RuleGroup} group - 目标规则组
 */
const toggleGroup = (group: RuleGroup): void => {
  group.enabled = !isGroupEnabled(group);
  trackAction('mbox-header/toggle-rule', isGroupEnabled(group) ? 'on' : 'off');
};

/**
 * 查找已打开的规则编辑页标签页
 * @param {string} url - 编辑页完整 URL
 * @returns {Promise<number | null>} 标签页 ID，未找到为 null
 */
const findEditorTabId = async (url: string): Promise<number | null> => {
  try {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['TAB'],
      documentUrls: [url]
    });
    const tabId = contexts[0]?.tabId;
    if (typeof tabId === 'number') {
      return tabId;
    }
  } catch {
    // getContexts 不可用（Chrome < 116）时退化为 tabs.query
  }
  try {
    const tabs = await chrome.tabs.query({ url });
    return tabs[0]?.id ?? null;
  } catch {
    return null;
  }
};

/**
 * 应用激活标签页
 *
 * 普通页面：跟随切换统计目标（旧 tab 的记录留在 service worker 里，切回来还能看到）
 * 规则编辑页：只暂停记录，保留切换前的数据继续展示
 * @param {chrome.tabs.Tab | undefined} tab - 激活标签页
 */
const applyTab = async (tab: chrome.tabs.Tab | undefined): Promise<void> => {
  const tabId = tab?.id ?? null;
  currentTabId.value = tabId;
  let editor = isEditorUrl(tab?.url, editorUrl);
  // 少数情况下拿不到 tab.url：用 getContexts 兜底确认是否为编辑页
  if (!editor && !tab?.url && tabId !== null) {
    editor = (await findEditorTabId(editorUrl)) === tabId;
  }
  activeIsEditor.value = editor;

  if (editor) {
    monitorClient.pause();
    return;
  }

  sourceTabId.value = tabId;
  sourceHost.value = hostOf(tab?.url);
  sourceClosed.value = false;
  monitorClient.setTab(tabId);
};

/** 刷新当前窗口激活标签页 */
const refreshTab = async (): Promise<void> => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await applyTab(tab);
  } catch {
    currentTabId.value = null;
  }
};

const onTabActivated = (): void => {
  void refreshTab();
};

const onTabUpdated = (
  tabId: number,
  changeInfo: chrome.tabs.OnUpdatedInfo,
  tab: chrome.tabs.Tab
): void => {
  if (tab.active && (changeInfo.url || changeInfo.status === 'complete')) {
    void refreshTab();
    return;
  }
  // 后台标签页导航：只刷新展示用的 host，不切换统计目标
  if (tabId === sourceTabId.value && changeInfo.url) {
    sourceHost.value = hostOf(tab.url);
  }
};

/**
 * 数据来源标签页被关闭：保留数据，只标记来源已失效
 * @param {number} tabId - 被关闭的标签页 ID
 */
const onTabRemoved = (tabId: number): void => {
  if (tabId === sourceTabId.value) {
    sourceClosed.value = true;
  }
};

onMounted(async () => {
  await refreshTab();
  chrome.tabs.onActivated.addListener(onTabActivated);
  chrome.tabs.onUpdated.addListener(onTabUpdated);
  chrome.tabs.onRemoved.addListener(onTabRemoved);
  // 默认开启监测：拿到 tabId 后自动开始（取不到 tabId 时不启动，避免空转保活）
  if (headerStore.autoStartMonitor && currentTabId.value !== null) {
    startMonitor('auto');
  }
});

onUnmounted(() => {
  chrome.tabs.onActivated.removeListener(onTabActivated);
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
  chrome.tabs.onRemoved.removeListener(onTabRemoved);
  monitorClient.stop();
});

/** 打开规则编辑页（已打开则复用该标签页，避免开出多个副本） */
const openEditor = async (): Promise<void> => {
  const url = editorUrl;
  const existingTabId = await findEditorTabId(url);
  if (existingTabId !== null) {
    try {
      await chrome.tabs.update(existingTabId, { active: true });
      const tab = await chrome.tabs.get(existingTabId);
      if (tab.windowId !== undefined) {
        await chrome.windows.update(tab.windowId, { focused: true });
      }
      return;
    } catch {
      // 标签页刚被关闭，继续走新建
    }
  }
  chrome.tabs.create({ url });
};

/** 关闭当前窗口的侧边栏 */
const closePanel = async (): Promise<void> => {
  try {
    const win = await chrome.windows.getCurrent();
    if (win.id !== undefined) {
      await chrome.sidePanel.close({ windowId: win.id });
    }
  } catch (error) {
    console.error('[mbox-header] Failed to close side panel:', error);
  }
};
</script>
