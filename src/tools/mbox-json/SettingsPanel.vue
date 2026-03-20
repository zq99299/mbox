<template>
  <div class="settings-drawer" :class="{ 'open': isOpen }">
    <div class="settings-header">
      <h3>显示设置</h3>
      <button class="btn icon-btn close-btn" @click="$emit('close')">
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
              <span class="setting-value">{{ settings.indent }}</span>
            </label>
            <input type="range" v-model.number="settings.indent" min="1" max="8" step="1" class="setting-range">
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示标识线</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.showLine">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示行号</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.showLineNumber">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示图标</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.showIcon">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>显示双引号</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.showDoubleQuotes">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>折叠时显示长度</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.showLength">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>可点击链接</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.clickableLinks">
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
              <span class="setting-value">{{ settings.deep === Infinity ? '∞' : settings.deep }}</span>
            </label>
            <input type="range" v-model.number="settings.deep" min="1" max="10" step="1" class="setting-range">
            <label class="setting-checkbox">
              <input type="checkbox" v-model="deepInfinity">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>自动折叠阈值</span>
              <span class="setting-value">{{ settings.collapsedNodeLength === Infinity ? '∞' : settings.collapsedNodeLength }}</span>
            </label>
            <input type="range" v-model.number="settings.collapsedNodeLength" min="10" max="1000" step="10" class="setting-range">
            <label class="setting-checkbox">
              <input type="checkbox" v-model="collapsedNodeLengthInfinity">
              <span>无限</span>
            </label>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>点击括号折叠</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.collapsedOnClickBrackets">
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
              <input type="checkbox" v-model="settings.virtual">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item" v-if="settings.virtual">
            <label class="setting-label">
              <span>容器高度</span>
              <span class="setting-value">{{ settings.height }}px</span>
            </label>
            <input type="range" v-model.number="settings.height" min="200" max="2000" step="50" class="setting-range">
          </div>
          <div class="setting-item" v-if="settings.virtual">
            <label class="setting-label">
              <span>节点高度</span>
              <span class="setting-value">{{ settings.itemHeight }}px</span>
            </label>
            <input type="range" v-model.number="settings.itemHeight" min="10" max="50" step="1" class="setting-range">
          </div>
          <div class="setting-item" v-if="settings.virtual">
            <label class="setting-label">
              <span>动态高度</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.dynamicHeight">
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
                <input type="radio" v-model="settings.theme" value="light">
                <span>亮色</span>
              </label>
              <label class="setting-radio">
                <input type="radio" v-model="settings.theme" value="dark">
                <span>暗色</span>
              </label>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-label">
              <span>支持可编辑</span>
            </label>
            <label class="setting-toggle">
              <input type="checkbox" v-model="settings.editable">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item" v-if="settings.editable">
            <label class="setting-label">
              <span>触发编辑时机</span>
            </label>
            <div class="setting-radio-group">
              <label class="setting-radio">
                <input type="radio" v-model="settings.editableTrigger" value="click">
                <span>单击</span>
              </label>
              <label class="setting-radio">
                <input type="radio" v-model="settings.editableTrigger" value="dblclick">
                <span>双击</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="settings-footer">
      <button class="btn" @click="resetSettings">重置默认</button>
      <button class="btn btn-primary" @click="$emit('close')">完成</button>
    </div>
  </div>
</template>

<script>
/**
 * 设置面板组件
 * 用于配置 JSON 显示和行为选项
 * @component
 */
export default {
  name: 'SettingsPanel',
  /**
   * 组件属性
   */
  props: {
    /**
     * 是否打开设置面板
     * @type {boolean}
     * @default false
     */
    isOpen: {
      type: Boolean,
      default: false
    },
    /**
     * 模型值，用于双向绑定设置
     * @type {Object}
     * @required
     */
    modelValue: {
      type: Object,
      required: true
    }
  },
  /**
   * 组件事件
   */
  emits: ['update:modelValue', 'close', 'theme-change'],
  /**
   * 组件数据
   */
  data() {
    return {
      /**
       * 展开的设置组
       * @type {Object}
       */
      expandedGroups: {
        layout: true,
        collapse: true,
        virtual: true,
        other: true
      },
      /**
       * 是否无限深度
       * @type {boolean}
       */
      deepInfinity: false,
      /**
       * 是否无限折叠节点长度
       * @type {boolean}
       */
      collapsedNodeLengthInfinity: false
    };
  },
  /**
   * 计算属性
   */
  computed: {
    /**
     * 设置对象，用于双向绑定
     * @type {Object}
     */
    settings: {
      get() {
        return this.modelValue;
      },
      set(value) {
        this.$emit('update:modelValue', value);
      }
    }
  },
  /**
   * 监听器
   */
  watch: {
    /**
     * 监听主题变化，触发主题变更事件
     */
    'settings.theme'(newVal) {
      this.$emit('theme-change', newVal);
    },
    /**
     * 监听无限深度变化
     */
    deepInfinity(newVal) {
      this.settings.deep = newVal ? Infinity : 3;
    },
    /**
     * 监听无限折叠节点长度变化
     */
    collapsedNodeLengthInfinity(newVal) {
      this.settings.collapsedNodeLength = newVal ? Infinity : 100;
    },
    /**
     * 监听设置变化，保存到本地存储
     */
    settings: {
      handler(newVal) {
        this.saveSettings();
      },
      deep: true
    }
  },
  /**
   * 组件方法
   */
  methods: {
    /**
     * 切换设置组展开/折叠状态
     * @param {string} groupName - 组名称
     */
    toggleGroup(groupName) {
      this.expandedGroups[groupName] = !this.expandedGroups[groupName];
    },
    /**
     * 保存设置到本地存储
     */
    saveSettings() {
      try {
        localStorage.setItem('jsonSettings', JSON.stringify(this.settings));
      } catch (error) {
        console.warn('保存设置失败:', error);
      }
    },
    /**
     * 重置设置为默认值
     */
    resetSettings() {
      this.$emit('update:modelValue', {
        indent: 2,
        showLine: true,
        showLineNumber: true,
        showIcon: true,
        showDoubleQuotes: true,
        showLength: true,
        deep: 3,
        collapsedNodeLength: Infinity,
        collapsedOnClickBrackets: true,
        virtual: true,
        height: 600,
        itemHeight: 20,
        dynamicHeight: true,
        theme: 'light',
        editable: false,
        editableTrigger: 'click',
        clickableLinks: true
      });
      this.deepInfinity = false;
      this.collapsedNodeLengthInfinity = true;
    }
  }
};
</script>

<style src="./SettingsPanel.css"></style>