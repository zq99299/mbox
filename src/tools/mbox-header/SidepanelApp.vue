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
      <button class="btn" @click="openEditor">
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
        ○ 未激活 Profile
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
      <div v-else-if="monitorEntries.length > 0" class="sp-status-line ok">
        ● 本页生效中
      </div>
      <div v-else class="sp-status-line muted">
        ○ 本页暂无请求命中
      </div>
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

    <!-- 生效 Profile：下拉框即切换，选中项就是当前生效项（Profile 再多也不占纵向空间） -->
    <div class="sp-profile-row">
      <span class="sp-profile-label">生效 Profile</span>
      <select v-model="activeProfileSelect" class="input sp-profile-select" title="切换生效 Profile">
        <option value="">
          未激活
        </option>
        <option v-for="profile in headerStore.profiles" :key="profile.id" :value="profile.id">
          {{ profile.name }}
        </option>
      </select>
    </div>
    <template v-if="activeTab === 'groups'">
      <div v-if="headerStore.profiles.length === 0" class="sp-empty">
        暂无 Profile，请先在规则编辑页创建
      </div>

      <!-- 生效 Profile 的规则组：点一下即启用 / 停用（与工具页同一份数据） -->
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
          <span class="sp-group-meta">{{ group.headers.length }} 条</span>
          <button
            class="sp-group-toggle"
            :class="{ 'is-off': !isGroupEnabled(group) }"
            :title="isGroupEnabled(group) ? '停用该规则组' : '启用该规则组'"
            @click="toggleGroup(group)"
          >
            {{ isGroupEnabled(group) ? '✓ 启用' : '⏸ 停用' }}
          </button>
        </div>
        <div v-if="activeProfile.ruleGroups.length === 0" class="sp-empty">
          该 Profile 暂无规则组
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
        @start="startMonitor"
        @stop="stopMonitor"
        @clear="clearMonitor"
      />

      <!-- 设置：只影响侧边栏自身行为，与 DNR 无关 -->
      <label class="sp-monitor-setting">
        <input
          type="checkbox"
          :checked="headerStore.autoStartMonitor"
          @change="toggleAutoStartMonitor"
        >
        打开侧边栏时自动开始监测
      </label>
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
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useThemeStore } from '../../stores/themeStore';
import { isGroupEnabled } from './core/compile';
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

/** 当前窗口激活标签页 ID（状态卡与监测都按 tab 走） */
const currentTabId = ref<number | null>(null);

// ========== 监测会话（状态卡与监测面板共用同一份数据） ==========

/** 监测会话是否进行中 */
const monitorRunning = ref(false);
/** onRuleMatchedDebug 是否可用（打包后的扩展不可用） */
const monitorAvailable = ref(true);
/** 当前 tab 的命中记录 */
const monitorEntries = ref<MonitorEntry[]>([]);

const monitorClient = createMonitorClient();
monitorClient.onSnapshot((snapshot) => {
  monitorEntries.value = snapshot.entries;
});
monitorClient.onUnavailable(() => {
  monitorAvailable.value = false;
  monitorRunning.value = false;
});

/** 开始监测当前 tab */
const startMonitor = (): void => {
  monitorClient.start(currentTabId.value);
  monitorRunning.value = true;
};

/** 停止监测并清空展示 */
const stopMonitor = (): void => {
  monitorClient.stop();
  monitorRunning.value = false;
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
    startMonitor();
  } else {
    stopMonitor();
  }
};

// 切标签页：只统计当前激活 tab，旧 tab 的记录留在 service worker 里，切回来还能看到
watch(currentTabId, (nextTabId) => {
  monitorClient.setTab(nextTabId);
});

/** 生效 Profile 中启用的规则组数 */
const enabledGroupCount = computed(
  () => activeProfile.value?.ruleGroups.filter((group) => isGroupEnabled(group)).length ?? 0
);

/**
 * 启用 / 停用规则组
 * @param {RuleGroup} group - 目标规则组
 */
const toggleGroup = (group: RuleGroup): void => {
  group.enabled = !isGroupEnabled(group);
};

/** 刷新当前窗口激活标签页 */
const refreshTab = async (): Promise<void> => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTabId.value = tab?.id ?? null;
  } catch {
    currentTabId.value = null;
  }
};

const onTabActivated = (): void => {
  void refreshTab();
};

const onTabUpdated = (
  _tabId: number,
  changeInfo: chrome.tabs.OnUpdatedInfo,
  tab: chrome.tabs.Tab
): void => {
  if (tab.active && (changeInfo.url || changeInfo.status === 'complete')) {
    void refreshTab();
  }
};

onMounted(async () => {
  await refreshTab();
  chrome.tabs.onActivated.addListener(onTabActivated);
  chrome.tabs.onUpdated.addListener(onTabUpdated);
  // 默认开启监测：拿到 tabId 后自动开始（取不到 tabId 时不启动，避免空转保活）
  if (headerStore.autoStartMonitor && currentTabId.value !== null) {
    startMonitor();
  }
});

onUnmounted(() => {
  chrome.tabs.onActivated.removeListener(onTabActivated);
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
  monitorClient.stop();
});

/** 打开规则编辑页 */
const openEditor = (): void => {
  chrome.tabs.create({ url: chrome.runtime.getURL('pages/tools/mbox-header.html') });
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
