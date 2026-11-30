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

    <div class="sp-status">
      <div v-if="!headerStore.enabled" class="sp-status-line muted">
        ⏸ 已暂停
      </div>
      <template v-else-if="activeProfile">
        <div class="sp-status-line" :class="pageStatus && pageStatus.matchedCount > 0 ? 'ok' : 'muted'">
          {{ pageStatus && pageStatus.matchedCount > 0
            ? `● 本页生效中 · ${pageStatus.matchedCount} 条规则`
            : '○ 本页无规则生效' }}
        </div>
        <div v-if="pageStatus && pageStatus.apiCount > 0" class="sp-status-line api">
          ◌ 接口域规则 {{ pageStatus.apiCount }} 条（取决于本页请求）
        </div>
      </template>
      <div v-else class="sp-status-line muted">
        ○ 未激活 Profile
      </div>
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
import { isGroupEnabled } from './core/compile';
import { computePageStatus, type PageStatus } from './core/match';
import { useHeaderToolStore } from './stores/headerToolStore';
import type { RuleGroup } from './types';

defineOptions({ name: 'SidepanelApp' });

const headerStore = useHeaderToolStore();
// 实例化以应用主题 class 到 body
useThemeStore();

const activeProfile = computed(() => headerStore.activeProfile);

/** 生效 Profile 下拉框：选中即切换生效（空串 = 未激活） */
const activeProfileSelect = computed<string>({
  get: () => headerStore.activeProfileId ?? '',
  set: (value: string) => headerStore.setActiveProfile(value || null)
});

/** 当前窗口激活标签页 URL */
const currentUrl = ref<URL | null>(null);

const pageStatus = computed<PageStatus | null>(() =>
  activeProfile.value && currentUrl.value ? computePageStatus(currentUrl.value, activeProfile.value) : null
);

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
    currentUrl.value = tab?.url ? new URL(tab.url) : null;
  } catch {
    currentUrl.value = null;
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

onMounted(() => {
  void refreshTab();
  chrome.tabs.onActivated.addListener(onTabActivated);
  chrome.tabs.onUpdated.addListener(onTabUpdated);
});

onUnmounted(() => {
  chrome.tabs.onActivated.removeListener(onTabActivated);
  chrome.tabs.onUpdated.removeListener(onTabUpdated);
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
