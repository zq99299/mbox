<template>
  <div class="settings-drawer" :class="{ 'open': isOpen }">
    <div class="settings-header">
      <h3>显示设置</h3>
      <button class="btn icon-btn close-btn" @click="emit('close')">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line
            x1="18"
            y1="6"
            x2="6"
            y2="18"
          />
          <line
            x1="6"
            y1="6"
            x2="18"
            y2="18"
          />
        </svg>
      </button>
    </div>
    <div class="settings-content">
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('layout')">
          <span class="group-title">布局和显示相关</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.layout }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <div v-show="expandedGroups.layout" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>缩进大小</span>
              <span class="setting-value">{{ jsonStore.settings.indent }}</span>
            </label>
            <input
              v-model.number="jsonStore.settings.indent"
              type="range"
              min="1"
              max="8"
              step="1"
              class="setting-range"
            >
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示标识线</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.showLine" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示行号</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.showLineNumber" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示图标</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.showIcon" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示双引号</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.showDoubleQuotes" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>折叠时显示长度</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.showLength" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>可点击链接</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.clickableLinks" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('collapse')">
          <span class="group-title">折叠和展开控制</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.collapse }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <div v-show="expandedGroups.collapse" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>默认展开深度</span>
              <span class="setting-value">{{ jsonStore.deepDisplay }}</span>
            </label>
            <input
              v-model.number="jsonStore.settings.deep"
              type="range"
              min="1"
              max="10"
              step="1"
              class="setting-range"
            >
            <label class="setting-checkbox">
              <input v-model="jsonStore.settings.deepInfinity" type="checkbox">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动折叠阈值</span>
              <span class="setting-value">{{ jsonStore.collapsedNodeLengthDisplay }}</span>
            </label>
            <input
              v-model.number="jsonStore.settings.collapsedNodeLength"
              type="range"
              min="10"
              max="1000"
              step="10"
              class="setting-range"
            >
            <label class="setting-checkbox">
              <input v-model="jsonStore.settings.collapsedNodeLengthInfinity" type="checkbox">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>点击括号折叠</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.collapsedOnClickBrackets" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('virtual')">
          <span class="group-title">虚拟滚动（大数据性能）</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.virtual }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <div v-show="expandedGroups.virtual" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>启用虚拟滚动</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.virtual" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div v-if="jsonStore.settings.virtual" class="setting-item">
            <label class="setting-label">
              <span>容器高度</span>
              <span class="setting-value">{{ jsonStore.settings.height }}px</span>
            </label>
            <input
              v-model.number="jsonStore.settings.height"
              type="range"
              min="200"
              max="2000"
              step="50"
              class="setting-range"
            >
          </div>
          <div v-if="jsonStore.settings.virtual" class="setting-item">
            <label class="setting-label">
              <span>节点高度</span>
              <span class="setting-value">{{ jsonStore.settings.itemHeight }}px</span>
            </label>
            <input
              v-model.number="jsonStore.settings.itemHeight"
              type="range"
              min="10"
              max="50"
              step="1"
              class="setting-range"
            >
          </div>
          <div v-if="jsonStore.settings.virtual" class="setting-item">
            <label class="setting-label">
              <span>动态高度</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.dynamicHeight" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('other')">
          <span class="group-title">其他设置</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.other }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        <div v-show="expandedGroups.other" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>主题色</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input v-model="themeStore.theme" type="radio" value="light">
                <span>亮色</span>
              </label>
              <label class="setting-radio">
                <input v-model="themeStore.theme" type="radio" value="dark">
                <span>暗色</span>
              </label>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动去掉转义</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.autoUnescape" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>支持可编辑</span>
            </label>
            <label class="setting-toggle">
              <input v-model="jsonStore.settings.editable" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div v-if="jsonStore.settings.editable" class="setting-item">
            <label class="setting-label">
              <span>触发编辑时机</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input v-model="jsonStore.settings.editableTrigger" type="radio" value="click">
                <span>单击</span>
              </label>
              <label class="setting-radio">
                <input v-model="jsonStore.settings.editableTrigger" type="radio" value="dblclick">
                <span>双击</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="settings-footer">
      <button class="btn" @click="resetSettings">
        重置默认
      </button>
      <button class="btn btn-primary" @click="emit('close')">
        完成
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useJsonStore } from '../../stores/jsonStore';
import { useThemeStore } from '../../stores/themeStore';

/**
 * 设置面板组件
 * 用于配置 JSON 显示和行为选项
 * @component
 */
defineOptions({
  name: 'SettingsPanel'
});

// ====================================
// Store 实例
// ====================================

const jsonStore = useJsonStore();
const themeStore = useThemeStore();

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
}

/**
 * 组件事件接口
 * 定义组件触发的事件
 */
interface SettingsPanelEmits {
  /**
   * 关闭面板
   */
  (e: 'close'): void;
}

/**
 * 组件属性
 */
defineProps<SettingsPanelProps>();

/**
 * 组件事件
 */
const emit = defineEmits<SettingsPanelEmits>();

// ====================================
// 响应式状态
// ====================================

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
 * 重置设置为默认值
 */
const resetSettings = (): void => {
  jsonStore.resetSettings();
};
</script>

<!--工具样式，不需要 scope-->
<style lang="scss">
@use 'SettingsPanel' as *;
</style>
