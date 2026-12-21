<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="header-tool">
    <!-- 顶部状态栏 -->
    <div class="header-tool-status">
      <div class="status-text">
        <template v-if="!headerStore.enabled">
          ⏸ 已暂停，请求头修改不生效
        </template>
        <template v-else-if="headerStore.activeProfile">
          <span class="status-on">● 已开启</span>
          · 方案「{{ headerStore.activeProfile.name }}」· {{ headerStore.effectiveRuleCount }} 条规则生效中
        </template>
        <template v-else>
          ○ 未激活方案
        </template>
      </div>
      <div class="btn-group">
        <button
          class="btn"
          :class="{ active: !headerStore.enabled }"
          @click="toggleEnabled"
        >
          {{ headerStore.enabled ? '⏸ 暂停' : '▶ 恢复' }}
        </button>
        <button
          class="btn"
          :class="{ active: sidePanelOpen }"
          @click="toggleSidePanel"
        >
          {{ sidePanelOpen ? '📌 收起侧边栏' : '📌 侧边栏' }}
        </button>
      </div>
    </div>

    <!-- 空条件警告条 -->
    <div
      v-if="editingProfile && editingProfile.baseCondition.domains.length === 0 && editingRuleCount > 0"
      class="header-tool-banner banner-warning"
    >
      ⚠ 此方案的域名条件为空，启用后将作用于你访问的所有网站（含外部站点）
    </div>

    <!-- Profile 级诊断 -->
    <div v-if="profileDiagnostics.length" class="diagnostic-list">
      <div
        v-for="(item, index) in profileDiagnostics"
        :key="index"
        class="diagnostic-item level-warning"
      >
        ⚠ {{ item.message }}
      </div>
    </div>

    <!-- 主体两栏 -->
    <div class="header-tool-body">
      <aside class="profile-panel">
        <div
          v-for="profile in headerStore.profiles"
          :key="profile.id"
          class="profile-item"
          :class="{
            active: profile.id === editingProfileId,
            'is-effective': profile.id === headerStore.activeProfileId
          }"
          @click="editingProfileId = profile.id"
        >
          <span class="profile-name">{{ profile.name }}</span>
          <span class="profile-meta">
            <Tooltip
              v-if="profile.id === headerStore.activeProfileId"
              content="当前生效"
            >
              <span class="profile-dot">●</span>
            </Tooltip>
            {{ profile.ruleGroups.length }} 组
            <Tooltip content="删除该方案">
              <button class="profile-remove" @click.stop="removeProfile(profile.id)">
                ×
              </button>
            </Tooltip>
          </span>
        </div>
        <button class="btn btn-primary btn-sm" @click="createProfile">
          ＋ 新建方案
        </button>
      </aside>

      <main v-if="editingProfile" class="header-editor">
        <!-- 基础条件 -->
        <section class="card">
          <div class="panel-header">
            <h2>基础条件</h2>
            <span v-if="isEditingActive" class="effective-badge">● 生效中</span>
            <button v-else class="btn btn-sm btn-primary" @click="activateEditingProfile">
              ▶ 启用此方案
            </button>
          </div>
          <div class="form-row">
            <label>方案名称</label>
            <input
              v-model="editingProfile.name"
              class="input"
              type="text"
              placeholder="方案名称"
            >
          </div>
          <div class="form-row">
            <label>请求域名（含子域，留空 = 全部域名）</label>
            <TagInput
              :values="editingProfile.baseCondition.domains"
              placeholder="api.example.com，回车添加"
              @add="addDomain(editingProfile.baseCondition, $event)"
              @remove="removeDomain(editingProfile.baseCondition, $event)"
            />
          </div>
          <div class="form-row">
            <label>排除域名</label>
            <TagInput
              :values="editingProfile.baseCondition.excludedDomains"
              placeholder="static.example.com，回车添加"
              @add="addExcludedDomain(editingProfile.baseCondition, $event)"
              @remove="removeExcludedDomain(editingProfile.baseCondition, $event)"
            />
          </div>
          <div class="form-row">
            <label>origin 域名（请求发起方，留空 = 不限）</label>
            <TagInput
              :values="editingProfile.baseCondition.originDomains ?? []"
              placeholder="www.example.com，回车添加"
              @add="addOriginDomain(editingProfile.baseCondition, $event)"
              @remove="removeOriginDomain(editingProfile.baseCondition, $event)"
            />
            <span class="form-hint">按请求发起方的域名判断（origin 的 host，不含协议与端口）；地址栏直接打开的导航请求没有发起方，不会命中</span>
          </div>
          <div class="form-row">
            <label>排除 origin 域名</label>
            <TagInput
              :values="editingProfile.baseCondition.excludedOriginDomains ?? []"
              placeholder="留空 = 不排除"
              @add="addExcludedOriginDomain(editingProfile.baseCondition, $event)"
              @remove="removeExcludedOriginDomain(editingProfile.baseCondition, $event)"
            />
          </div>
          <div class="form-row">
            <label>资源类型</label>
            <div class="resource-type-list">
              <label v-for="option in RESOURCE_TYPE_OPTIONS" :key="option.value">
                <input
                  type="checkbox"
                  :checked="editingProfile.baseCondition.resourceTypes.includes(option.value)"
                  @change="toggleResourceType(editingProfile.baseCondition, option.value)"
                >
                {{ option.label }}
              </label>
            </div>
            <span class="form-hint">不勾选任何项 = 全部资源类型</span>
          </div>
        </section>

        <!-- 规则组列表 -->
        <div class="rule-groups-head">
          <span>规则组</span>
          <Tooltip content="顺序仅影响展示与维护，不影响规则执行；用组内 ↑ / ↓ 调整顺序" />
        </div>
        <section
          v-for="(group, groupIndex) in editingProfile.ruleGroups"
          :key="group.id"
          class="card rule-group"
          :class="{ 'is-disabled': !isGroupEnabled(group) }"
        >
          <div class="rule-group-header">
            <input
              v-model="group.name"
              class="input rule-group-name"
              type="text"
              placeholder="规则组名称"
            >
            <select v-model="group.mode" class="input header-op">
              <option value="inherit">
                叠加基础条件
              </option>
              <option value="standalone">
                仅用自身条件
              </option>
            </select>
            <Tooltip
              :content="isGroupEnabled(group) ? '停用该规则组（不参与生效）' : '启用该规则组'"
            >
              <button
                class="btn btn-sm group-toggle"
                :class="{ 'is-off': !isGroupEnabled(group) }"
                @click.stop="toggleGroup(group)"
              >
                {{ isGroupEnabled(group) ? '✓ 已启用' : '⏸ 已停用' }}
              </button>
            </Tooltip>
            <div class="btn-group rule-group-actions">
              <Tooltip content="上移该规则组（仅调整展示顺序）">
                <button
                  class="btn btn-sm"
                  :disabled="groupIndex === 0"
                  @click.stop="moveGroup(groupIndex, -1)"
                >
                  ↑
                </button>
              </Tooltip>
              <Tooltip content="下移该规则组（仅调整展示顺序）">
                <button
                  class="btn btn-sm"
                  :disabled="groupIndex === editingProfile.ruleGroups.length - 1"
                  @click.stop="moveGroup(groupIndex, 1)"
                >
                  ↓
                </button>
              </Tooltip>
              <button class="btn btn-sm btn-quiet-danger" @click.stop="removeGroup(group.id)">
                删除
              </button>
            </div>
          </div>

          <div class="form-row">
            <label>自身请求域名（叠加模式下与基础条件取交集）</label>
            <TagInput
              :values="group.condition.domains"
              placeholder="留空 = 不限定，回车添加"
              @add="addDomain(group.condition, $event)"
              @remove="removeDomain(group.condition, $event)"
            />
          </div>
          <div class="form-row">
            <label>自身 origin 域名（可选，叠加模式下与基础条件取交集）</label>
            <TagInput
              :values="group.condition.originDomains ?? []"
              placeholder="留空 = 不限定，回车添加"
              @add="addOriginDomain(group.condition, $event)"
              @remove="removeOriginDomain(group.condition, $event)"
            />
          </div>
          <div class="form-row">
            <label>URL 匹配（可选）</label>
            <div class="pattern-row">
              <select v-model="group.condition.urlPattern.type" class="input">
                <option value="wildcard">
                  通配符
                </option>
                <option value="regex">
                  正则
                </option>
              </select>
              <input
                v-model="group.condition.urlPattern.value"
                class="input pattern-value"
                type="text"
                :placeholder="group.condition.urlPattern.type === 'regex' ? '^/api/v2/.*$（RE2）' : '/v2/*'"
              >
            </div>
            <span class="form-hint">通配符 * 匹配任意串；正则不支持 lookahead 与反向引用</span>
          </div>
          <div class="form-row">
            <label>资源类型（可选，叠加模式下与基础条件取交集）</label>
            <div class="resource-type-list">
              <label v-for="option in RESOURCE_TYPE_OPTIONS" :key="option.value">
                <input
                  type="checkbox"
                  :checked="group.condition.resourceTypes.includes(option.value)"
                  @change="toggleResourceType(group.condition, option.value)"
                >
                {{ option.label }}
              </label>
            </div>
          </div>

          <div class="form-row">
            <label>Headers</label>
            <div class="header-rows">
              <div
                v-for="(header, index) in group.headers"
                :key="index"
                class="header-row"
                :class="{ 'is-off': header.enabled === false }"
              >
                <Tooltip
                  :content="header.enabled === false ? '启用该 header' : '停用该 header（不参与生效）'"
                >
                  <label class="header-enable">
                    <input
                      type="checkbox"
                      :checked="header.enabled !== false"
                      @change="toggleHeader(header)"
                    >
                    <span class="header-enable-track" />
                  </label>
                </Tooltip>
                <input
                  v-model="header.label"
                  class="input"
                  placeholder="中文名称（可选）"
                  @change="rememberHeader(header)"
                >
                <select v-model="header.op" class="input header-op">
                  <option value="set">
                    设置
                  </option>
                  <option value="remove">
                    删除
                  </option>
                </select>
                <div class="input-group">
                  <input
                    v-model="header.name"
                    class="input"
                    placeholder="请求头，如 X-Gray"
                    @change="rememberHeader(header)"
                  >
                  <Tooltip content="复制请求头名">
                    <button class="input-group-btn" @click="copyField(header.name)">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <rect
                          x="9"
                          y="9"
                          width="12"
                          height="12"
                          rx="2"
                          ry="2"
                        />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip content="粘贴到请求头名">
                    <button class="input-group-btn" @click="pasteField(header, 'name')">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <rect
                          x="8"
                          y="2"
                          width="8"
                          height="4"
                          rx="1"
                          ry="1"
                        />
                      </svg>
                    </button>
                  </Tooltip>
                </div>
                <div class="input-group">
                  <input
                    v-model="header.value"
                    class="input"
                    :disabled="header.op === 'remove'"
                    :placeholder="header.op === 'remove' ? '删除操作无需值' : '值'"
                    @change="rememberHeader(header)"
                  >
                  <Tooltip content="复制值">
                    <button
                      class="input-group-btn"
                      :disabled="header.op === 'remove'"
                      @click="copyField(header.value)"
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <rect
                          x="9"
                          y="9"
                          width="12"
                          height="12"
                          rx="2"
                          ry="2"
                        />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip content="粘贴到值">
                    <button
                      class="input-group-btn"
                      :disabled="header.op === 'remove'"
                      @click="pasteField(header, 'value')"
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <rect
                          x="8"
                          y="2"
                          width="8"
                          height="4"
                          rx="1"
                          ry="1"
                        />
                      </svg>
                    </button>
                  </Tooltip>
                </div>
                <Tooltip content="移除此行">
                  <button class="header-remove" @click="removeHeader(group, index)">
                    ×
                  </button>
                </Tooltip>
              </div>
              <div class="header-actions">
                <button class="btn btn-sm" @click="addGroupHeader(group)">
                  ＋ 添加 header
                </button>
                <Tooltip content="从历史添加（选择后立即添加）">
                  <select
                    v-if="headerStore.headerHistory.length"
                    class="input header-history-select"
                    @change="applyHistoryToGroup(group, $event)"
                  >
                    <option value="">
                      ＋ 从历史添加
                    </option>
                    <option
                      v-for="item in headerStore.headerHistory"
                      :key="item.name"
                      :value="item.name"
                    >
                      {{ item.label ? `${item.label} · ` : '' }}{{ item.name }}: {{ item.value || '(空)' }}
                    </option>
                  </select>
                </Tooltip>
              </div>
            </div>
          </div>

          <!-- 组内诊断 -->
          <div v-if="groupDiagnostics(group.id).length" class="diagnostic-list">
            <div
              v-for="(item, index) in groupDiagnostics(group.id)"
              :key="index"
              class="diagnostic-item"
              :class="`level-${item.level}`"
            >
              {{ item.level === 'error' ? '⛔' : '⚠' }} {{ item.message }}
            </div>
          </div>
        </section>

        <button class="btn" @click="addGroup">
          ＋ 新增规则组
        </button>
      </main>

      <main v-else class="header-editor">
        <div class="card editor-empty">
          选择或新建一个方案开始配置
        </div>
      </main>
    </div>

    <ToastContainer ref="toastRef" />
  </div>
</template>

<script setup lang="ts">
/**
 * 请求头工具主应用（完整编辑器）
 *
 * 编辑即时保存：所有修改直接写入 store → storage → service worker 同步 DNR，
 * 下一个请求即生效，无需刷新页面
 */
import { computed, onMounted, ref } from 'vue';
import { useThemeStore } from '../../stores/themeStore';
import { trackAction } from '../../utils/analytics';
import ToastContainer from '../../components/ToastContainer/index.vue';
import Tooltip from '../../components/Tooltip/index.vue';
import { RESOURCE_TYPE_OPTIONS } from './constants';
import { compileProfile, isGroupEnabled } from './core/compile';
import { applyHistoryEntry } from './core/history';
import { normalizeDomain } from './core/normalize';
import { moveRuleGroup } from './core/ruleGroups';
import { probeSidePanel } from './sidepanelBridge';
import { useHeaderToolStore } from './stores/headerToolStore';
import type { CompileDiagnostic, HeaderEntry, Profile, RuleCondition, RuleGroup } from './types';
import TagInput from './TagInput.vue';

defineOptions({ name: 'HeaderApp' });

const headerStore = useHeaderToolStore();
// 实例化以应用主题 class 到 body
useThemeStore();

// ====================================
// Toast
// ====================================

const toastRef = ref<{ showToast: (message: string, type?: 'success' | 'error', duration?: number) => void } | null>(null);

const toast = (message: string, type: 'success' | 'error' = 'success'): void => {
  toastRef.value?.showToast(message, type);
};

// ====================================
// 派生状态
// ====================================

/**
 * 编辑器当前编辑的 Profile
 *
 * 与「生效中」的 Profile 解耦：点左侧列表只切换编辑对象，不会立即生效
 */
const editingProfileId = ref<string | null>(headerStore.activeProfileId);

const editingProfile = computed<Profile | null>(() => {
  const list = headerStore.profiles;
  return (
    list.find((profile) => profile.id === editingProfileId.value) ??
    headerStore.activeProfile ??
    list[0] ??
    null
  );
});

/** 正在编辑的是否就是生效中的 Profile */
const isEditingActive = computed(
  () => !!editingProfile.value && editingProfile.value.id === headerStore.activeProfileId
);

/** 编辑中 Profile 的生效规则组数（启用且填了 header 才算） */
const editingRuleCount = computed(
  () =>
    editingProfile.value?.ruleGroups.filter(
      (group) =>
        isGroupEnabled(group) &&
        group.headers.some((header) => header.enabled !== false && header.name.trim())
    ).length ?? 0
);

/** 编译诊断（随编辑实时刷新） */
const compiled = computed(() => (editingProfile.value ? compileProfile(editingProfile.value) : null));

const profileDiagnostics = computed<CompileDiagnostic[]>(
  () => compiled.value?.diagnostics.filter((item) => !item.groupId) ?? []
);

const groupDiagnostics = (groupId: string): CompileDiagnostic[] =>
  compiled.value?.diagnostics.filter((item) => item.groupId === groupId) ?? [];

// ====================================
// Profile 操作
// ====================================

const toggleEnabled = (): void => {
  headerStore.setEnabled(!headerStore.enabled);
  toast(headerStore.enabled ? '✅ 已开启，下一个请求将使用新规则' : '⏸ 已暂停，规则已清空');
};

const createProfile = (): void => {
  const profile = headerStore.createProfile();
  editingProfileId.value = profile.id;
  toast('已新建方案，点「启用此方案」后生效');
};

/** 把当前编辑的 Profile 设为生效（与侧边栏点击切换语义一致） */
const activateEditingProfile = (): void => {
  if (!editingProfile.value) {
    return;
  }
  headerStore.setActiveProfile(editingProfile.value.id);
  toast(`✅ 已启用「${editingProfile.value.name}」，下一个请求生效`);
};

const removeProfile = (id: string): void => {
  const profile = headerStore.profiles.find((item) => item.id === id);
  if (profile && window.confirm(`确定删除方案「${profile.name}」？`)) {
    headerStore.deleteProfile(id);
    if (editingProfileId.value === id) {
      editingProfileId.value = null;
    }
    toast('方案已删除');
  }
};

// ====================================
// 侧边栏开合
// ====================================

/** 侧边栏是否已打开（无查询 API，靠 ping 探测 + 开合事件同步） */
const sidePanelOpen = ref(false);

/** 重新探测侧边栏状态 */
const syncSidePanelState = async (): Promise<void> => {
  sidePanelOpen.value = await probeSidePanel();
};

/** 打开 / 收起侧边栏 */
const toggleSidePanel = async (): Promise<void> => {
  const tab = await chrome.tabs.getCurrent();
  if (tab?.id === undefined) {
    return;
  }
  const wasOpen = sidePanelOpen.value;
  try {
    if (wasOpen) {
      await chrome.sidePanel.close({ windowId: tab.windowId });
    } else {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      trackAction('mbox-header/sidepanel-open', 'from-tool');
    }
    sidePanelOpen.value = !wasOpen;
  } catch (error) {
    console.error('[mbox-header] Failed to toggle side panel:', error);
    toast(wasOpen ? '收起侧边栏失败' : '打开侧边栏失败', 'error');
    await syncSidePanelState();
  }
};

onMounted(() => {
  void syncSidePanelState();
  // 用户点侧边栏的 × 或从工具栏打开时，同步按钮状态
  chrome.sidePanel.onOpened?.addListener(() => {
    sidePanelOpen.value = true;
  });
  chrome.sidePanel.onClosed?.addListener(() => {
    sidePanelOpen.value = false;
  });
});

// ====================================
// 条件编辑
// ====================================

const addDomain = (condition: RuleCondition, value: string): void => {
  const normalized = normalizeDomain(value);
  if (!normalized) {
    toast(`「${value}」不是合法域名`, 'error');
    return;
  }
  if (!condition.domains.includes(normalized)) {
    condition.domains.push(normalized);
  }
};

const removeDomain = (condition: RuleCondition, value: string): void => {
  condition.domains = condition.domains.filter((domain) => domain !== value);
};

const addExcludedDomain = (condition: RuleCondition, value: string): void => {
  const normalized = normalizeDomain(value);
  if (!normalized) {
    toast(`「${value}」不是合法域名`, 'error');
    return;
  }
  if (!condition.excludedDomains.includes(normalized)) {
    condition.excludedDomains.push(normalized);
  }
};

const removeExcludedDomain = (condition: RuleCondition, value: string): void => {
  condition.excludedDomains = condition.excludedDomains.filter((domain) => domain !== value);
};

const addOriginDomain = (condition: RuleCondition, value: string): void => {
  const normalized = normalizeDomain(value);
  if (!normalized) {
    toast(`「${value}」不是合法域名`, 'error');
    return;
  }
  condition.originDomains ??= [];
  if (!condition.originDomains.includes(normalized)) {
    condition.originDomains.push(normalized);
  }
};

const removeOriginDomain = (condition: RuleCondition, value: string): void => {
  condition.originDomains = (condition.originDomains ?? []).filter((domain) => domain !== value);
};

const addExcludedOriginDomain = (condition: RuleCondition, value: string): void => {
  const normalized = normalizeDomain(value);
  if (!normalized) {
    toast(`「${value}」不是合法域名`, 'error');
    return;
  }
  condition.excludedOriginDomains ??= [];
  if (!condition.excludedOriginDomains.includes(normalized)) {
    condition.excludedOriginDomains.push(normalized);
  }
};

const removeExcludedOriginDomain = (condition: RuleCondition, value: string): void => {
  condition.excludedOriginDomains = (condition.excludedOriginDomains ?? []).filter(
    (domain) => domain !== value
  );
};

const toggleResourceType = (condition: RuleCondition, type: string): void => {
  condition.resourceTypes = condition.resourceTypes.includes(type)
    ? condition.resourceTypes.filter((item) => item !== type)
    : [...condition.resourceTypes, type];
};

// ====================================
// 规则组与 header 编辑
// ====================================

const addGroup = (): void => {
  if (!editingProfile.value) {
    return;
  }
  const group: RuleGroup = {
    id: crypto.randomUUID(),
    name: `规则组 ${editingProfile.value.ruleGroups.length + 1}`,
    enabled: true,
    mode: 'inherit',
    condition: {
      domains: [],
      excludedDomains: [],
      originDomains: [],
      excludedOriginDomains: [],
      resourceTypes: [],
      urlPattern: { type: 'wildcard', value: '' }
    },
    headers: []
  };
  editingProfile.value.ruleGroups.push(group);
};

const removeGroup = (id: string): void => {
  if (editingProfile.value) {
    editingProfile.value.ruleGroups = editingProfile.value.ruleGroups.filter((group) => group.id !== id);
  }
};

/**
 * 上移 / 下移规则组（顺序仅影响展示，storage 自动持久化并同步侧边栏）
 * @param {number} index - 当前下标
 * @param {-1 | 1} direction - -1 上移 / 1 下移
 */
const moveGroup = (index: number, direction: -1 | 1): void => {
  if (!editingProfile.value) {
    return;
  }
  editingProfile.value.ruleGroups = moveRuleGroup(editingProfile.value.ruleGroups, index, direction);
};

/**
 * 启用 / 停用单个规则组（停用后立即从 DNR 规则中移除）
 * @param {RuleGroup} group - 目标规则组
 */
const toggleGroup = (group: RuleGroup): void => {
  group.enabled = !isGroupEnabled(group);
  trackAction('mbox-header/toggle-rule', isGroupEnabled(group) ? 'on' : 'off');
  toast(isGroupEnabled(group) ? `已启用「${group.name}」` : `已停用「${group.name}」`);
};

const addGroupHeader = (group: RuleGroup): void => {
  group.headers.push({ name: '', value: '', op: 'set', label: '', enabled: true });
};

/**
 * 启用 / 停用单条 header（停用后该条不参与 DNR 编译，下一个请求即生效）
 * @param {HeaderEntry} header - 目标 header
 */
const toggleHeader = (header: HeaderEntry): void => {
  header.enabled = header.enabled === false;
};

/**
 * 复制输入框内容到剪贴板
 * @param {string} text - 要复制的内容
 */
const copyField = async (text: string): Promise<void> => {
  if (!text.trim()) {
    toast('没有可复制的内容');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('✅ 已复制');
  } catch {
    toast('复制失败，请手动复制');
  }
};

/**
 * 从剪贴板粘贴到目标字段
 *
 * 请求头名只取首行（从 curl / 文档整段复制时不会带进换行）；值保留整段
 * @param {HeaderEntry} header - 目标行
 * @param {'name' | 'value'} field - 目标字段
 */
const pasteField = async (header: HeaderEntry, field: 'name' | 'value'): Promise<void> => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) {
      toast('剪贴板为空');
      return;
    }
    header[field] = field === 'name' ? text.split('\n')[0].trim() : text;
    rememberHeader(header);
    toast('✅ 已粘贴');
  } catch {
    toast('粘贴失败，请手动粘贴');
  }
};

const removeHeader = (group: RuleGroup, index: number): void => {
  group.headers.splice(index, 1);
};

/**
 * header 编辑完成（change 而非 input）后写入历史
 * @param {HeaderEntry} header - 当前编辑的 header
 */
const rememberHeader = (header: HeaderEntry): void => {
  if (header.name.trim()) {
    headerStore.addHistory(header.name, header.value, header.label);
  }
};

// ====================================
// 历史填充
// ====================================

// 早期历史条目没记备注：用当前 Profile 里同名 header 的备注补齐（只补空值）
onMounted(() => {
  const labels = new Map<string, string>();
  for (const profile of headerStore.profiles) {
    for (const group of profile.ruleGroups) {
      for (const header of group.headers) {
        const key = header.name.trim().toLowerCase();
        const label = header.label?.trim();
        if (key && label && !labels.has(key)) {
          labels.set(key, label);
        }
      }
    }
  }
  headerStore.backfillHistoryLabels(labels);
});

/**
 * 从历史下拉框选择后立即添加到该规则组
 * 同名 header 已存在则覆盖值，否则追加一行
 * @param {RuleGroup} group - 目标规则组
 * @param {Event} event - 下拉框 change 事件
 */
const applyHistoryToGroup = (group: RuleGroup, event: Event): void => {
  const select = event.target as HTMLSelectElement;
  const name = select.value;
  // 复位为占位项，方便再次选择同一条
  select.value = '';
  if (!name) {
    return;
  }
  const item = headerStore.headerHistory.find((history) => history.name.toLowerCase() === name.toLowerCase());
  if (!item) {
    return;
  }
  const added = applyHistoryEntry(group, item);
  toast(added ? `已从历史添加「${item.name}」` : `已用历史值覆盖「${item.name}」`);
};
</script>
