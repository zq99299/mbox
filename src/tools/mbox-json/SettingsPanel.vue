<template>
  <div class="settings-drawer" :class="{ 'open': isOpen }">
    <div class="settings-header">
      <div class="settings-title">
        <h3>显示设置</h3>
        <Tooltip content="自定义 JSON 数据的显示方式和交互行为，设置会自动保存" />
      </div>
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
      <CollapseGroup
        v-model="openGroups"
        type="multiple"
        :default-value="['layout', 'collapse', 'virtual', 'other']"
      >
        <CollapsePanel value="layout" animated class="settings-group">
          <template #header>
            <div class="settings-group-header">
              <span class="group-title">布局和显示相关</span>
            </div>
          </template>
          <template #default>
            <div class="settings-group-content">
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
                <div class="setting-hint">在键名和值之间绘制连接线，方便对齐查看嵌套结构</div>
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
                <div class="setting-hint">折叠对象或数组时，在后面显示包含的子项数量</div>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <span>可点击链接</span>
                </label>
                <label class="setting-toggle">
                  <input v-model="jsonStore.settings.clickableLinks" type="checkbox">
                  <span class="toggle-slider" />
                </label>
                <div class="setting-hint">自动识别 JSON 值中的 URL，点击可在新标签页打开</div>
              </div>
            </div>
          </template>
        </CollapsePanel>

        <CollapsePanel value="collapse" animated class="settings-group">
          <template #header>
            <div class="settings-group-header">
              <span class="group-title">折叠和展开控制</span>
            </div>
          </template>
          <template #default>
            <div class="settings-group-content">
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
                <div class="setting-hint">当对象或数组的子项数量超过此值时，自动折叠显示</div>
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
          </template>
        </CollapsePanel>

        <CollapsePanel value="virtual" animated class="settings-group">
          <template #header>
            <div class="settings-group-header">
              <span class="group-title">虚拟滚动（大数据性能）</span>
            </div>
          </template>
          <template #default>
            <div class="settings-group-content">
              <div class="setting-item">
                <label class="setting-label">
                  <span>启用虚拟滚动</span>
                </label>
                <label class="setting-toggle">
                  <input v-model="jsonStore.settings.virtual" type="checkbox">
                  <span class="toggle-slider" />
                </label>
                <div class="setting-hint">仅渲染可见区域的 DOM 节点，大幅提升大数据量时的滚动性能</div>
              </div>
              <div v-if="jsonStore.settings.virtual" class="setting-item">
                <label class="setting-label">
                  <span>📝 标准模式容器高度</span>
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
                <div class="setting-hint">虚拟滚动中每行预估高度，影响滚动条精度</div>
              </div>
              <div v-if="jsonStore.settings.virtual" class="setting-item">
                <label class="setting-label">
                  <span>动态高度</span>
                </label>
                <label class="setting-toggle">
                  <input v-model="jsonStore.settings.dynamicHeight" type="checkbox">
                  <span class="toggle-slider" />
                </label>
                <div class="setting-hint">自动根据父容器计算可视区域高度</div>
              </div>
              <div v-if="jsonStore.settings.virtual" class="setting-item" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-light);">
                <label class="setting-label">
                  <span>🧠 智能模式面板高度</span>
                  <span class="setting-value">{{ jsonStore.settings.smartHeight }}px</span>
                </label>
                <input
                  v-model.number="jsonStore.settings.smartHeight"
                  type="range"
                  min="200"
                  max="2000"
                  step="50"
                  class="setting-range"
                >
                <div class="setting-hint">控制智能模式下每个 JSON 面板的初始高度，可拖拽面板底部单独调整</div>
              </div>
            </div>
          </template>
        </CollapsePanel>

        <CollapsePanel value="other" animated class="settings-group">
          <template #header>
            <div class="settings-group-header">
              <span class="group-title">其他设置</span>
            </div>
          </template>
          <template #default>
            <div class="settings-group-content">
              <div class="setting-item">
                <label class="setting-label">
                  <span>默认模式</span>
                </label>
                <div class="setting-radio-group">
                  <label class="setting-radio">
                    <input v-model="jsonStore.settings.defaultMode" type="radio" value="standard">
                    <span>标准</span>
                  </label>
                  <label class="setting-radio">
                    <input v-model="jsonStore.settings.defaultMode" type="radio" value="smart">
                    <span>智能</span>
                  </label>
                </div>
                <div class="setting-hint">打开本工具页面时，默认打开的模式；标准模式：单个 JSON 视图；智能模式：智能提取日志中的 JSON 片段，展示多个 JSON 视图</div>
              </div>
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
                <div class="setting-hint">自动移除 JSON 字符串中的转义字符，如 \&quot; → &quot;</div>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <span>支持可编辑</span>
                </label>
                <label class="setting-toggle">
                  <input v-model="jsonStore.settings.editable" type="checkbox">
                  <span class="toggle-slider" />
                </label>
                <div class="setting-hint">开启后可直接点击 JSON 值进行编辑修改</div>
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
          </template>
        </CollapsePanel>
      </CollapseGroup>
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
import Tooltip from '../../components/Tooltip/index.vue';
import CollapsePanel from '../../components/CollapsePanel/index.vue';
import CollapseGroup from '../../components/CollapsePanel/CollapseGroup.vue';

defineOptions({
  name: 'SettingsPanel'
});

const jsonStore = useJsonStore();
const themeStore = useThemeStore();

interface SettingsPanelProps {
  isOpen: boolean;
}

interface SettingsPanelEmits {
  (e: 'close'): void;
}

defineProps<SettingsPanelProps>();

const emit = defineEmits<SettingsPanelEmits>();

const openGroups = ref<string[]>(['layout', 'collapse', 'virtual', 'other']);

const resetSettings = (): void => {
  jsonStore.resetSettings();
};
</script>

<style lang="scss">
@use 'SettingsPanel' as *;
</style>
