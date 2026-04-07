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
      <!-- 布局和显示相关 -->
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('display')">
          <span class="group-title">布局和显示相关</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.display }"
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
        <div v-show="expandedGroups.display" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>字体大小</span>
              <span class="setting-value">{{ codeDiffStore.editorSettings.fontSize }}</span>
            </label>
            <input
              v-model.number="codeDiffStore.editorSettings.fontSize"
              type="range"
              min="10"
              max="24"
              step="1"
              class="setting-range"
            >
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示行号</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input v-model="codeDiffStore.editorSettings.lineNumbers" type="radio" value="on">
                <span>显示</span>
              </label>
              <label class="setting-radio">
                <input v-model="codeDiffStore.editorSettings.lineNumbers" type="radio" value="off">
                <span>隐藏</span>
              </label>
              <label class="setting-radio">
                <input v-model="codeDiffStore.editorSettings.lineNumbers" type="radio" value="relative">
                <span>相对</span>
              </label>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动换行</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.wordWrap" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示小地图</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.minimap" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示差异指示器</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.renderIndicators" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <!-- 编辑功能 -->
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('edit')">
          <span class="group-title">编辑功能</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.edit }"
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
        <div v-show="expandedGroups.edit" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>启用代码折叠</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.folding" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>Tab 大小</span>
              <span class="setting-value">{{ codeDiffStore.editorSettings.tabSize }}</span>
            </label>
            <input
              v-model.number="codeDiffStore.editorSettings.tabSize"
              type="range"
              min="1"
              max="8"
              step="1"
              class="setting-range"
            >
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动闭合括号</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.autoClosingBrackets" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>快速建议</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.quickSuggestions" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <!-- 差异显示 -->
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('diff')">
          <span class="group-title">差异显示</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.diff }"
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
        <div v-show="expandedGroups.diff" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>显示模式</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input v-model="codeDiffStore.editorSettings.renderSideBySide" type="radio" :value="true">
                <span>并排</span>
              </label>
              <label class="setting-radio">
                <input v-model="codeDiffStore.editorSettings.renderSideBySide" type="radio" :value="false">
                <span>行内</span>
              </label>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>折叠未改变区域</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.hideUnchangedRegions" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示差异概览</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.renderOverviewRuler" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>允许调整宽度</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.enableSplitViewResizing" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

      <!-- 滚动和导航 -->
      <div class="settings-group">
        <div class="settings-group-header" @click="toggleGroup('scroll')">
          <span class="group-title">滚动和导航</span>
          <svg
            class="group-toggle"
            :class="{ 'expanded': expandedGroups.scroll }"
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
        <div v-show="expandedGroups.scroll" class="settings-group-content">
          <div class="setting-item">
            <label class="setting-label">
              <span>平滑滚动</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.smoothScrolling" type="checkbox">
              <span class="toggle-slider" />
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>滚动到最后一行之后</span>
            </label>
            <label class="setting-toggle">
              <input v-model="codeDiffStore.editorSettings.scrollBeyondLastLine" type="checkbox">
              <span class="toggle-slider" />
            </label>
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
import { useCodeDiffStore } from '../../stores/codeDiffStore';

/**
 * CodeDiff 设置面板组件
 *
 * 提供 CodeDiff 工具的可视化配置界面
 * 支持布局、编辑、差异显示、滚动等多维度配置
 */
defineOptions({
  name: 'CodeDiffSettingsPanel'
});

/**
 * 组件 Props 接口
 */
interface SettingsPanelProps {
  /**
   * 是否打开设置面板
   */
  isOpen: boolean;
}

/**
 * 组件 Emits 接口
 */
interface SettingsPanelEmits {
  /**
   * 关闭设置面板事件
   */
  (e: 'close'): void;
}

defineProps<SettingsPanelProps>();
const emit = defineEmits<SettingsPanelEmits>();

// ====================================
// Store 引用
// ====================================

/**
 * CodeDiff Store
 */
const codeDiffStore = useCodeDiffStore();

// ====================================
// 响应式状态
// ====================================

/**
 * 展开的分组状态
 */
const expandedGroups = ref<{
  display: boolean;
  edit: boolean;
  diff: boolean;
  scroll: boolean;
}>({
  display: true,
  edit: true,
  diff: true,
  scroll: true
});

// ====================================
// 组件方法
// ====================================

/**
 * 切换分组展开状态
 * @param groupName - 分组名称
 */
const toggleGroup = (groupName: keyof typeof expandedGroups.value): void => {
  expandedGroups.value[groupName] = !expandedGroups.value[groupName];
};

/**
 * 重置设置为默认值
 */
const resetSettings = (): void => {
  codeDiffStore.resetEditorSettings();
};
</script>

<style lang="scss">
@use 'CodeDiffSettingsPanel' as *;
</style>
