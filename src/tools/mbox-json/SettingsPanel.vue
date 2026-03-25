<template>
  <div class="settings-drawer" :class="{ 'open': isOpen }">
    <div class="settings-header">
      <h3>显示设置</h3>
      <button class="btn icon-btn close-btn" @click="emit('close')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="settings-content">
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('layout')">
          <span class="group-title">布局和显示相关</span>
          <svg class="group-toggle" :class="{ 'expanded': expandedGroups.layout }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
        <div class="settings-group-content" v-show="expandedGroups.layout">
          <div class="setting-item">
            <label class="setting-label">
              <span>缩进大小</span>
              <span class="setting-value">{{ uiSettings.indent }}</span>
            </label>
            <input type="range" v-model.number="uiSettings.indent" min="1" max="8" step="1" class="setting-range">
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示标识线</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.showLine">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示行号</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.showLineNumber">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示图标</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.showIcon">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示双引号</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.showDoubleQuotes">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>折叠时显示长度</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.showLength">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>可点击链接</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.clickableLinks">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('collapse')">
          <span class="group-title">折叠和展开控制</span>
          <svg class="group-toggle" :class="{ 'expanded': expandedGroups.collapse }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
        <div class="settings-group-content" v-show="expandedGroups.collapse">
          <div class="setting-item">
            <label class="setting-label">
              <span>默认展开深度</span>
              <span class="setting-value">{{ uiSettings.deepInfinity ? '∞' : uiSettings.deep }}</span>
            </label>
            <input type="range" v-model.number="uiSettings.deep" min="1" max="10" step="1" class="setting-range">
            <label class="setting-checkbox">
              <input type="checkbox" v-model="uiSettings.deepInfinity">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动折叠阈值</span>
              <span class="setting-value">{{ uiSettings.collapsedNodeLengthInfinity ? '∞' : uiSettings.collapsedNodeLength }}</span>
            </label>
            <input type="range" v-model.number="uiSettings.collapsedNodeLength" min="10" max="1000" step="10" class="setting-range">
            <label class="setting-checkbox">
              <input type="checkbox" v-model="uiSettings.collapsedNodeLengthInfinity">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>点击括号折叠</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.collapsedOnClickBrackets">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('virtual')">
          <span class="group-title">虚拟滚动（大数据性能）</span>
          <svg class="group-toggle" :class="{ 'expanded': expandedGroups.virtual }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
        <div class="settings-group-content" v-show="expandedGroups.virtual">
          <div class="setting-item">
            <label class="setting-label">
              <span>启用虚拟滚动</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.virtual">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item" v-if="uiSettings.virtual">
            <label class="setting-label">
              <span>容器高度</span>
              <span class="setting-value">{{ uiSettings.height }}px</span>
            </label>
            <input type="range" v-model.number="uiSettings.height" min="200" max="2000" step="50" class="setting-range">
          </div>
          <div class="setting-item" v-if="uiSettings.virtual">
            <label class="setting-label">
              <span>节点高度</span>
              <span class="setting-value">{{ uiSettings.itemHeight }}px</span>
            </label>
            <input type="range" v-model.number="uiSettings.itemHeight" min="10" max="50" step="1" class="setting-range">
          </div>
          <div class="setting-item" v-if="uiSettings.virtual">
            <label class="setting-label">
              <span>动态高度</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.dynamicHeight">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('other')">
          <span class="group-title">其他设置</span>
          <svg class="group-toggle" :class="{ 'expanded': expandedGroups.other }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
        <div class="settings-group-content" v-show="expandedGroups.other">
          <div class="setting-item">
            <label class="setting-label">
              <span>主题色</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input type="radio" v-model="uiSettings.theme" value="light">
                <span>亮色</span>
              </label>
              <label class="setting-radio">
                <input type="radio" v-model="uiSettings.theme" value="dark">
                <span>暗色</span>
              </label>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动去掉转义</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.autoUnescape">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>支持可编辑</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="uiSettings.editable">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item" v-if="uiSettings.editable">
            <label class="setting-label">
              <span>触发编辑时机</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input type="radio" v-model="uiSettings.editableTrigger" value="click">
                <span>单击</span>
              </label>
              <label class="setting-radio">
                <input type="radio" v-model="uiSettings.editableTrigger" value="dblclick">
                <span>双击</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="settings-footer">
      <button class="btn" @click="resetSettings">重置默认</button>
      <button class="btn btn-primary" @click="emit('close')">完成</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { uiSettingsToModelValue, modelValueToUiSettings, getDefaultUiSettings } from './utils/settingsConverter';
import type { UiSettings, ModelValue } from './types';

/**
 * 设置面板组件
 * 用于配置 JSON 显示和行为选项
 * @component
 */
defineOptions({
  name: 'SettingsPanel'
});

// ====================================
// 组件属性
// ====================================

/**
 * 组件属性接口
 * 定义组件接收的 props
 */
interface SettingsPanelProps {
  /**
   * 是否打开设置面板
   */
  isOpen: boolean;
  /**
   * 模型值，用于双向绑定设置
   */
  modelValue: ModelValue;
}

/**
 * 组件事件接口
 * 定义组件触发的事件
 */
interface SettingsPanelEmits {
  /**
   * 更新模型值
   */
  (e: 'update:modelValue', value: ModelValue): void;
  /**
   * 关闭面板
   */
  (e: 'close'): void;
  /**
   * 主题变化
   */
  (e: 'theme-change', value: 'light' | 'dark'): void;
}

/**
 * 组件属性
 */
const props = defineProps<SettingsPanelProps>();

/**
 * 组件事件
 */
const emit = defineEmits<SettingsPanelEmits>();

// ====================================
// 响应式状态
// ====================================

/**
 * UI 设置
 */
const uiSettings = ref<UiSettings>(getDefaultUiSettings());

/**
 * 是否正在从 modelValue 更新
 */
const isUpdatingFromModelValue = ref<boolean>(false);

/**
 * 展开的分组
 */
const expandedGroups = ref<{layout: boolean, collapse: boolean, virtual: boolean, other: boolean}>({
  layout: true,
  collapse: true,
  virtual: true,
  other: true
});

// ====================================
// 监听器
// ====================================

/**
 * 监听 modelValue 变化，转换为 uiSettings
 */
watch(
  () => props.modelValue,
  (newVal) => {
    isUpdatingFromModelValue.value = true;
    uiSettings.value = modelValueToUiSettings(newVal);
    nextTick(() => {
      isUpdatingFromModelValue.value = false;
    });
  },
  { deep: true }
);

/**
 * 监听 UI 设置变化
 * @description 当 uiSettings 变化时，转换为 ModelValue 并触发更新事件，同时保存设置
 */
watch(
  uiSettings,
  (newVal) => {
    if (!isUpdatingFromModelValue.value) {
      const modelValue = uiSettingsToModelValue(newVal);
      emit('update:modelValue', modelValue);
      saveSettings();
    }
  },
  { deep: true }
);

/**
 * 监听主题变化，触发主题变化事件
 */
watch(
  () => uiSettings.value.theme,
  (newVal) => {
    emit('theme-change', newVal);
  }
);

// ====================================
// 组件方法
// ====================================

/**
 * 切换分组展开状态
 * @param {keyof typeof expandedGroups.value} groupName - 分组名称
 */
const toggleGroup = (groupName: keyof typeof expandedGroups.value): void => {
  expandedGroups.value[groupName] = !expandedGroups.value[groupName];
};

/**
 * 保存设置到本地存储
 */
const saveSettings = (): void => {
  try {
    localStorage.setItem('jsonSettings', JSON.stringify(uiSettings.value));
  } catch (error) {
    console.warn('保存设置失败:', error);
  }
};

/**
 * 重置设置为默认值
 */
const resetSettings = (): void => {
  uiSettings.value = getDefaultUiSettings();
};
</script>

<!--工具样式，不需要 scope-->
<style lang="scss">
@use 'SettingsPanel' as *;
</style>
