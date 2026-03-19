<template>
  <div class="json-format-container">
    <header>
      <div class="header-title">mbox · JSON格式化工具</div>
      <div class="header-actions">
        <button id="settings-toggle" class="btn-outline" title="显示设置" @click="toggleSettings">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        <button id="theme-toggle" class="btn-outline" title="切换主题" @click="toggleTheme">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon">
            <path v-if="theme === 'dark'" d="M12 3a6 6 0 0 0-6 6v12a6 6 0 0 0 6 6 6 6 0 0 0-6-6V9a6 6 0 0 0-6-6z"></path>
            <line v-if="theme === 'dark'" x1="12" y1="1" x2="12" y2="3"></line>
            <line v-if="theme === 'dark'" x1="12" y1="21" x2="12" y2="23"></line>
            <line v-if="theme === 'dark'" x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line v-if="theme === 'dark'" x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line v-if="theme === 'dark'" x1="1" y1="12" x2="3" y2="12"></line>
            <line v-if="theme === 'dark'" x1="21" y1="12" x2="23" y2="12"></line>
            <line v-if="theme === 'dark'" x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line v-if="theme === 'dark'" x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            <path v-else d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>
      </div>
    </header>
  
    <div class="container">
      <div class="controls">
        <button class="btn-muted" id="clear-btn" @click="clearJson">
          <svg class="btn-icon" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
          清空
        </button>
        <button class="btn-secondary" id="copy-btn" @click="copyResult">
          <svg class="btn-icon" viewBox="0 0 24 24">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          复制结果
        </button>
        <button class="btn-outline" id="load-btn" @click="loadFile">
          <svg class="btn-icon" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          加载文件
        </button>
        <button class="btn-outline" id="layout-btn" title="切换布局" @click="toggleLayout">
          <svg class="btn-icon" viewBox="0 0 24 24">
            <template v-if="layout === 'horizontal'">
              <rect x="3" y="3" width="18" height="7"></rect>
              <rect x="3" y="14" width="18" height="7"></rect>
            </template>
            <template v-else>
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </template>
          </svg>
          切换布局
        </button>

        <div class="sample-btn-wrapper">
          <button class="btn-outline" id="sample-btn" title="示例数据" @click="toggleSampleMenu">
            <svg class="btn-icon" viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            示例数据
          </button>
          
          <!-- 示例数据下拉菜单 -->
          <div id="sample-menu" class="sample-menu" v-show="showSampleMenu" ref="sampleMenu">
            <div class="sample-menu-header">选择示例数据</div>
            <div class="sample-menu-item" @click="loadSampleData('simple')">简单 JSON</div>
            <div class="sample-menu-item" @click="loadSampleData('nested')">嵌套 JSON</div>
            <div class="sample-menu-item" @click="loadSampleData('large')">大于 1M 的 JSON</div>
            <div class="sample-menu-item" @click="loadSampleData('extra-large')">大于 10M 的 JSON</div>
          </div>
        </div>
        <input type="file" id="file-input" accept=".json" style="display: none;" ref="fileInput" @change="handleFileUpload">
      </div>
      
      <div class="layout-container" id="layout-container" :class="layout">
        <div class="input-section">
          <div class="section-header">
            <h3>输入JSON</h3>
            <div class="section-actions">
              <button class="btn-outline" id="format-input-btn" title="格式化输入" @click="formatInput">
                <svg class="btn-icon" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
                格式化
              </button>
              <button class="btn-outline" id="compress-input-btn" title="压缩输入" @click="compressInput">
                <svg class="btn-icon" viewBox="0 0 24 24">
                  <polyline points="4 14 10 14 10 20"></polyline>
                  <polyline points="20 10 14 10 14 4"></polyline>
                  <line x1="14" y1="10" x2="21" y2="3"></line>
                </svg>
                压缩
              </button>
            </div>
          </div>
          <textarea id="json-input" v-model="jsonInput" placeholder="在此粘贴JSON数据..."></textarea>
        </div>
        
        <div class="resize-handle" id="resize-handle" v-show="layout === 'horizontal'" @mousedown="startResize"></div>
        
        <div class="output-section">
          <div class="section-header">
            <h3>格式化结果</h3>
            <div class="section-actions">
              <button class="btn-outline" id="copy-output-btn" title="复制结果" @click="copyResult">
                <svg class="btn-icon" viewBox="0 0 24 24">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                复制
              </button>
              <button class="btn-outline" id="view-toggle-btn" title="切换视图" @click="toggleView">
                <svg class="btn-icon" viewBox="0 0 24 24">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
                {{ getViewName() }}
              </button>
            </div>
          </div>
          <div v-if="currentView === 'tree'" ref="jsonOutput" class="json-tree">
            <div v-if="isLoading" class="loading-indicator">
              <div class="spinner"></div>
              <div class="loading-text">正在渲染JSON树...</div>
            </div>
            <vue-json-pretty
              v-if="parsedData && !isLoading"
              :data="parsedData"
              :indent="jsonSettings.indent"
              :show-line="jsonSettings.showLine"
              :show-line-number="jsonSettings.showLineNumber"
              :show-icon="jsonSettings.showIcon"
              :show-double-quotes="jsonSettings.showDoubleQuotes"
              :show-length="jsonSettings.showLength"
              :deep="jsonSettings.deep"
              :collapsed-node-length="jsonSettings.collapsedNodeLength"
              :collapsed-on-click-brackets="jsonSettings.collapsedOnClickBrackets"
              :virtual="jsonSettings.virtual"
              :height="jsonSettings.height"
              :item-height="jsonSettings.itemHeight"
              :dynamic-height="jsonSettings.dynamicHeight"
              :theme="jsonSettings.theme"
              :editable="jsonSettings.editable"
              :editable-trigger="jsonSettings.editableTrigger"
            >
              <template #renderNodeValue="{ node, defaultValue }">
                <span v-if="jsonSettings.clickableLinks && isUrl(node.content)" class="json-url-link" @click="openLink(node.content)" title="点击打开链接">
                  {{ defaultValue }}
                </span>
                <span v-else>{{ defaultValue }}</span>
              </template>
            </vue-json-pretty>
          </div>
          <pre v-else-if="currentView === 'metadata'" id="json-metadata">{{ jsonMetadata }}</pre>
          <pre v-else-if="currentView === 'formatted'" id="json-formatted">{{ formattedJson }}</pre>
        </div>
      </div>
      
      <div class="error-section" id="error-message" v-if="errorMessage">{{ errorMessage }}</div>
      <div class="success-message" id="success-message" v-if="successMessage">{{ successMessage }}</div>
    </div>

    <div class="settings-drawer" :class="{ 'open': showSettings }">
      <div class="settings-header">
        <h3>显示设置</h3>
        <button class="close-btn" @click="toggleSettings">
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
                <span class="setting-value">{{ jsonSettings.indent }}</span>
              </label>
              <input type="range" v-model.number="jsonSettings.indent" min="1" max="8" step="1" class="setting-range">
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>显示标识线</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.showLine">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>显示行号</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.showLineNumber">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>显示图标</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.showIcon">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>显示双引号</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.showDoubleQuotes">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>折叠时显示长度</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.showLength">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>可点击链接</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.clickableLinks">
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
                <span class="setting-value">{{ jsonSettings.deep === Infinity ? '∞' : jsonSettings.deep }}</span>
              </label>
              <input type="range" v-model.number="jsonSettings.deep" min="1" max="10" step="1" class="setting-range">
              <label class="setting-checkbox">
                <input type="checkbox" v-model="deepInfinity">
                <span>无限</span>
              </label>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>自动折叠阈值</span>
                <span class="setting-value">{{ jsonSettings.collapsedNodeLength === Infinity ? '∞' : jsonSettings.collapsedNodeLength }}</span>
              </label>
              <input type="range" v-model.number="jsonSettings.collapsedNodeLength" min="10" max="1000" step="10" class="setting-range">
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
                <input type="checkbox" v-model="jsonSettings.collapsedOnClickBrackets">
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
                <input type="checkbox" v-model="jsonSettings.virtual">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item" v-if="jsonSettings.virtual">
              <label class="setting-label">
                <span>容器高度</span>
                <span class="setting-value">{{ jsonSettings.height }}px</span>
              </label>
              <input type="range" v-model.number="jsonSettings.height" min="200" max="2000" step="50" class="setting-range">
            </div>
            <div class="setting-item" v-if="jsonSettings.virtual">
              <label class="setting-label">
                <span>节点高度</span>
                <span class="setting-value">{{ jsonSettings.itemHeight }}px</span>
              </label>
              <input type="range" v-model.number="jsonSettings.itemHeight" min="10" max="50" step="1" class="setting-range">
            </div>
            <div class="setting-item" v-if="jsonSettings.virtual">
              <label class="setting-label">
                <span>动态高度</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.dynamicHeight">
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
                  <input type="radio" v-model="jsonSettings.theme" value="light">
                  <span>亮色</span>
                </label>
                <label class="setting-radio">
                  <input type="radio" v-model="jsonSettings.theme" value="dark">
                  <span>暗色</span>
                </label>
              </div>
            </div>
            <div class="setting-item">
              <label class="setting-label">
                <span>支持可编辑</span>
              </label>
              <label class="setting-toggle">
                <input type="checkbox" v-model="jsonSettings.editable">
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="setting-item" v-if="jsonSettings.editable">
              <label class="setting-label">
                <span>触发编辑时机</span>
              </label>
              <div class="setting-radio-group">
                <label class="setting-radio">
                  <input type="radio" v-model="jsonSettings.editableTrigger" value="click">
                  <span>单击</span>
                </label>
                <label class="setting-radio">
                  <input type="radio" v-model="jsonSettings.editableTrigger" value="dblclick">
                  <span>双击</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="settings-footer">
        <button class="btn-outline" @click="resetSettings">重置默认</button>
        <button class="btn-secondary" @click="toggleSettings">完成</button>
      </div>
    </div>

    <div class="settings-overlay" :class="{ 'open': showSettings }" @click="toggleSettings"></div>
  </div>
</template>

<script>
import VueJsonPretty from 'vue-json-pretty';
import 'vue-json-pretty/lib/styles.css';

export default {
  name: 'JsonFormatApp',
  components: {
    VueJsonPretty
  },
  data() {
    return {
      jsonInput: '',
      jsonOutput: '',
      jsonMetadata: '',
      formattedJson: '',
      theme: 'light',
      layout: 'horizontal',
      currentView: 'tree',
      errorMessage: '',
      successMessage: '',
      showSampleMenu: false,
      worker: null,
      parsedData: null,
      isResizing: false,
      isLoading: false,
      showSettings: false,
      expandedGroups: {
        layout: true,
        collapse: true,
        virtual: true,
        other: true
      },
      deepInfinity: false,
      collapsedNodeLengthInfinity: false,
      jsonSettings: {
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
      }
    };
  },
  watch: {
    jsonInput: {
      handler(newVal) {
        if (newVal && newVal.trim()) {
          this.autoFormat(newVal);
        }
      },
      debounce: 500
    },
    'jsonSettings.theme'(newVal) {
      this.theme = newVal;
      this.updateThemeUI();
    },
    deepInfinity(newVal) {
      this.jsonSettings.deep = newVal ? Infinity : 3;
    },
    collapsedNodeLengthInfinity(newVal) {
      this.jsonSettings.collapsedNodeLength = newVal ? Infinity : 100;
    },
    jsonSettings: {
      handler(newVal) {
        this.saveSettings();
      },
      deep: true
    }
  },
  mounted() {
    this.loadTheme();
    this.loadLayout();
    this.loadSettings();
    this.setupEventListeners();
    this.initWorker();
    this.loadUrlData();
  },
  beforeUnmount() {
    if (this.worker) {
      this.worker.terminate();
    }
    document.removeEventListener('mousemove', this.handleResize);
    document.removeEventListener('mouseup', this.stopResize);
  },
  methods: {
    loadUrlData() {
      const urlParams = new URLSearchParams(window.location.search);
      const dataParam = urlParams.get('data');
      if (dataParam) {
        try {
          const decodedData = decodeURIComponent(dataParam);
          this.jsonInput = decodedData;
        } catch (e) {
          this.showError('无法解析URL参数中的JSON数据');
        }
      }
    },
    loadSettings() {
      try {
        const savedSettings = localStorage.getItem('jsonSettings');
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          this.jsonSettings = { ...this.jsonSettings, ...parsed };
          this.theme = this.jsonSettings.theme;
          this.updateThemeUI();
          
          this.deepInfinity = this.jsonSettings.deep === Infinity;
          this.collapsedNodeLengthInfinity = this.jsonSettings.collapsedNodeLength === Infinity;
        }
      } catch (error) {
        console.warn('加载设置失败:', error);
      }
    },
    saveSettings() {
      try {
        localStorage.setItem('jsonSettings', JSON.stringify(this.jsonSettings));
      } catch (error) {
        console.warn('保存设置失败:', error);
      }
    },
    resetSettings() {
      this.jsonSettings = {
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
      };
      this.deepInfinity = false;
      this.collapsedNodeLengthInfinity = true;
      this.theme = 'light';
      this.updateThemeUI();
      this.saveSettings();
    },
    toggleSettings() {
      this.showSettings = !this.showSettings;
    },
    toggleGroup(groupName) {
      this.expandedGroups[groupName] = !this.expandedGroups[groupName];
    },
    isUrl(value) {
      if (typeof value !== 'string') {
        console.log('isUrl: 不是字符串类型', value, typeof value);
        return false;
      }
      
      if (!value.startsWith('http://') && !value.startsWith('https://')) {
        return false;
      }
      
      console.log('isUrl: 检查 URL', value);
      try {
        const url = new URL(value);
        const isValid = url.protocol === 'http:' || url.protocol === 'https:';
        console.log('isUrl: 结果', isValid);
        return isValid;
      } catch (error) {
        console.log('isUrl: 解析失败', error);
        return false;
      }
    },
    openLink(url) {
      try {
        window.open(url, '_blank');
      } catch (error) {
        console.error('打开链接失败:', error);
      }
    },
    loadTheme() {
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get('theme', (result) => {
            this.theme = result.theme || 'light';
            this.updateThemeUI();
          });
        } else {
          this.theme = localStorage.getItem('theme') || 'light';
          this.updateThemeUI();
        }
      } catch (error) {
        this.theme = 'light';
        this.updateThemeUI();
      }
    },
    updateThemeUI() {
      if (this.theme === 'dark') {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
    },
    toggleTheme() {
      const newTheme = this.theme === 'light' ? 'dark' : 'light';
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.set({ 'theme': newTheme }, () => {
            this.theme = newTheme;
            this.updateThemeUI();
          });
        } else {
          localStorage.setItem('theme', newTheme);
          this.theme = newTheme;
          this.updateThemeUI();
        }
      } catch (error) {
        this.theme = newTheme;
        this.updateThemeUI();
      }
    },
    loadLayout() {
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get('layout', (result) => {
            this.layout = result.layout || 'horizontal';
          });
        } else {
          this.layout = localStorage.getItem('layout') || 'horizontal';
        }
      } catch (error) {
        this.layout = 'horizontal';
      }
    },
    toggleLayout() {
      const newLayout = this.layout === 'horizontal' ? 'vertical' : 'horizontal';
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.set({ 'layout': newLayout }, () => {
            this.layout = newLayout;
          });
        } else {
          localStorage.setItem('layout', newLayout);
          this.layout = newLayout;
        }
      } catch (error) {
        this.layout = newLayout;
      }
    },
    setupEventListeners() {
      document.addEventListener('click', (e) => {
        if (!this.$refs.sampleMenu?.contains(e.target) && 
            !e.target.closest('#sample-btn')) {
          this.showSampleMenu = false;
        }
      });
    },
    initWorker() {
      try {
        const workerCode = `
          self.onmessage = function(e) {
            const { action, data } = e.data;
            if (action === 'format') {
              try {
                const startTime = performance.now();
                const parsed = JSON.parse(data);
                const formatted = JSON.stringify(parsed, null, 2);
                const endTime = performance.now();
                self.postMessage({
                  success: true,
                  result: formatted,
                  time: endTime - startTime
                });
              } catch (error) {
                self.postMessage({
                  success: false,
                  error: error.message
                });
              }
            }
          };
        `;
        const blob = new Blob([workerCode], { type: 'application/javascript' });
        this.worker = new Worker(URL.createObjectURL(blob));
        
        this.worker.onmessage = (e) => {
          const { success, result, error, time } = e.data;
          if (success) {
            this.displayJsonResult(result);
            this.hideError();
            console.log('JSON格式化完成，用时：' + time.toFixed(2) + 'ms');
          } else {
            this.showError('JSON格式错误：' + error);
          }
        };
      } catch (e) {
        console.warn('Web Worker不可用，将使用主线程处理JSON');
      }
    },
    displayJsonResult(formatted) {
      console.time('渲染JSON树');
      console.log('开始渲染，数据长度:', formatted.length);
      
      this.isLoading = true;
      
      try {
        const parsed = JSON.parse(formatted);
        console.log('JSON解析完成');
        
        // this.parsedData = Object.freeze(parsed);
        this.parsedData = parsed;
        this.formattedJson = formatted;
        this.updateMetadata(formatted);
        this.showSuccess('JSON格式化成功!');
        
        this.$nextTick(() => {
          console.timeEnd('渲染JSON树');
          console.log('DOM更新完成');
          this.isLoading = false;
        });
      } catch (e) {
        console.error('解析Worker返回的结果失败:', e);
        this.showError('解析失败：' + e.message);
        this.isLoading = false;
      }
    },
    formatJson() {
      const input = this.jsonInput.trim();
      if (!input) {
        this.showError('请输入JSON数据');
        return;
      }

      if (input.length > 1024 * 1024 && this.worker) {
        this.worker.postMessage({ action: 'format', data: input });
      } else {
        try {
          const startTime = performance.now();
          const parsed = JSON.parse(input);
          const formatted = JSON.stringify(parsed, null, 2);
          const endTime = performance.now();
          
          this.displayJsonResult(formatted);
          console.log('JSON格式化完成，用时：' + (endTime - startTime).toFixed(2) + 'ms');
        } catch (e) {
          this.showError('JSON格式错误：' + e.message);
        }
      }
    },
    clearJson() {
      this.jsonInput = '';
      this.jsonOutput = '';
      this.jsonMetadata = '';
      this.parsedData = null;
      this.hideError();
      this.hideSuccess();
    },
    async copyResult() {
      const output = this.jsonOutput || JSON.stringify(this.parsedData, null, 2);
      if (!output) {
        this.showError('没有可复制的内容');
        return;
      }

      try {
        await navigator.clipboard.writeText(output);
        this.showSuccess('复制成功!');
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    loadFile() {
      this.$refs.fileInput.click();
    },
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      if (!file.name.endsWith('.json')) {
        this.showError('请选择JSON文件');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        this.jsonInput = e.target.result;
        this.showSuccess('文件加载成功!');
      };
      reader.onerror = () => {
        this.showError('文件读取失败');
      };
      reader.readAsText(file);
    },
    toggleSampleMenu() {
      this.showSampleMenu = !this.showSampleMenu;
    },
    formatInput() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        const parsed = JSON.parse(input);
        this.jsonInput = JSON.stringify(parsed, null, 2);
        this.showSuccess('JSON格式化成功!');
      } catch (e) {
        this.showError('JSON格式错误：' + e.message);
      }
    },
    compressInput() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        const parsed = JSON.parse(input);
        this.jsonInput = JSON.stringify(parsed);
        this.showSuccess('JSON压缩成功!');
      } catch (e) {
        this.showError('JSON格式错误：' + e.message);
      }
    },
    autoFormat(input) {
      try {
        const trimmed = input.trim();
        if (!trimmed) return;
        
        const parsed = JSON.parse(trimmed);
        const formatted = JSON.stringify(parsed, null, 2);
        
        this.displayJsonResult(formatted);
      } catch (e) {
        console.log('自动格式化失败，输入可能不完整:', e.message);
      }
    },
    loadSampleData(type) {
      console.time('生成示例数据');
      const sampleData = this.generateSampleData(type);
      console.timeEnd('生成示例数据');
      
      this.jsonInput = sampleData;
      this.showSampleMenu = false;
      this.showSuccess('示例数据已加载!');
    },
    generateSampleData(type) {
      switch (type) {
        case 'simple':
          return JSON.stringify({
            BigIntSupported: 995815895020119788889,
            date: '20180322',
            url: 'https://www.baidu.com?wd=fehelper',
            img: 'http://gips0.baidu.com/it/u=1490237218,4115737545&fm=3028&app=3028&f=JPEG&fmt=auto?w=1280&h=720',
            message: 'Success !',
            status: 200,
            city: '北京',
            count: 632,
            isActive: true,
            isAdmin: false,
            nullable: null,
            negativeNumber: -123,
            decimalNumber: 3.14159,
            emptyArray: [],
            emptyObject: {},
            hobbies: ['reading', 'gaming', 'hiking'],
            specialChars: 'Hello\nWorld\t!@#$%^&*()',
            longString: 'This is a very long string that demonstrates how JSON tree handles long text content. It should wrap properly and be easy to read.',
            address: {
              street: '123 Main St',
              city: 'New York',
              country: 'USA',
              coordinates: {
                latitude: 40.7128,
                longitude: -74.0060
              }
            }
          }, null, 2);
        
        case 'nested':
          return JSON.stringify({
            company: 'Tech Corp',
            established: 2010,
            isPublic: true,
            annualRevenue: 1500000000,
            negativeRevenue: -1000000,
            decimalRevenue: 1500000000.50,
            employees: [
              {
                id: 1,
                name: 'Alice Smith',
                position: 'Software Engineer',
                department: 'Engineering',
                salary: 120000,
                hourlyRate: 58.67,
                isFullTime: true,
                isRemote: false,
                contact: {
                  email: 'alice@techcorp.com',
                  phone: '555-1234',
                  address: {
                    street: '456 Oak Ave',
                    city: 'San Francisco',
                    country: 'USA',
                    zipCode: '94107',
                    coordinates: {
                      latitude: 37.7749,
                      longitude: -122.4194
                    }
                  }
                },
                skills: ['JavaScript', 'React', 'Node.js'],
                certifications: null,
                emptyCertifications: [],
                projects: [
                  {
                    name: 'Website Redesign',
                    status: 'completed',
                    budget: 50000,
                    timeline: {
                      start: '2023-01-01',
                      end: '2023-03-15'
                    },
                    metadata: {}
                  },
                  {
                    name: 'Mobile App Development',
                    status: 'in-progress',
                    budget: 100000,
                    timeline: {
                      start: '2023-04-01',
                      end: '2023-09-30'
                    }
                  }
                ]
              }
            ],
            departments: ['Engineering', 'Marketing', 'Finance', 'HR'],
            emptyDepartments: [],
            headquarters: {
              location: 'San Francisco',
              building: 'Tech Tower',
              floors: 20,
              capacity: 1500,
              isHeadquarters: true,
              address: {
                street: '100 Market St',
                city: 'San Francisco',
                country: 'USA',
                zipCode: '94105',
                coordinates: {
                  latitude: 37.7937,
                  longitude: -122.3952
                }
              }
            }
          }, null, 2);
        
        case 'large':
          const largeData = { items: [] };
          for (let i = 0; i < 10000; i++) {
            largeData.items.push({
              id: i,
              name: `Item ${i}`,
              description: `This is a description for item ${i}. It contains some sample text to increase the size of JSON data.`,
              price: Math.random() * 1000,
              discountPrice: Math.random() * 500,
              quantity: Math.floor(Math.random() * 100),
              category: `Category ${i % 10}`,
              tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`],
              sku: `SKU${i.toString().padStart(8, '0')}`,
              brand: `Brand ${i % 8}`,
              url: `https://example.com/item/${i}`,
              imageUrl: `https://example.com/images/item${i}.jpg`,
              isInStock: Math.random() > 0.3,
              isFeatured: Math.random() > 0.7,
              rating: (Math.random() * 5).toFixed(1),
              reviewCount: Math.floor(Math.random() * 1000),
              seller: {
                id: i % 100,
                name: `Seller ${i % 100}`,
                email: `seller${i % 100}@example.com`,
                rating: (Math.random() * 5).toFixed(1)
              },
              createdAt: new Date(Date.now() - i * 86400000).toISOString(),
              updatedAt: new Date(Date.now() - i * 43200000).toISOString()
            });
          }
          return JSON.stringify(largeData, null, 2);
        
        case 'extra-large':
          const extraLargeData = { items: [] };
          for (let i = 0; i < 70000; i++) {
            extraLargeData.items.push({
              id: i,
              name: `Item ${i}`,
              description: `This is a description for item ${i}. It contains some sample text to increase the size of JSON data. This is additional text to make each item larger.`,
              price: Math.random() * 1000,
              discountPrice: Math.random() * 500,
              quantity: Math.floor(Math.random() * 100),
              category: `Category ${i % 10}`,
              tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`, `tag${(i + 3) % 5}`],
              sku: `SKU${i.toString().padStart(8, '0')}`,
              brand: `Brand ${i % 8}`,
              url: `https://example.com/item/${i}`,
              imageUrl: `https://example.com/images/item${i}.jpg`,
              isInStock: Math.random() > 0.3,
              isFeatured: Math.random() > 0.7,
              rating: (Math.random() * 5).toFixed(1),
              reviewCount: Math.floor(Math.random() * 1000),
              seller: {
                id: i % 100,
                name: `Seller ${i % 100}`,
                email: `seller${i % 100}@example.com`,
                rating: (Math.random() * 5).toFixed(1),
                website: `https://example.com/seller/${i % 100}`
              },
              shipping: {
                freeShipping: Math.random() > 0.5,
                estimatedDays: Math.floor(Math.random() * 7) + 1,
                cost: Math.random() * 20
              },
              createdAt: new Date(Date.now() - i * 86400000).toISOString(),
              updatedAt: new Date(Date.now() - i * 43200000).toISOString(),
              metadata: {
                source: `Source ${i % 3}`,
                priority: i % 5,
                status: ['active', 'inactive', 'pending'][i % 3]
              }
            });
          }
          return JSON.stringify(extraLargeData, null, 2);
        
        default:
          return '';
      }
    },
    toggleView() {
      const views = ['tree', 'metadata', 'formatted'];
      const currentIndex = views.indexOf(this.currentView);
      this.currentView = views[(currentIndex + 1) % views.length];
    },
    getViewName() {
      const viewNames = {
        'tree': 'JSON 树',
        'metadata': '统计信息',
        'formatted': '格式化字符串'
      };
      return viewNames[this.currentView] || '切换视图';
    },
    updateMetadata(formatted) {
      try {
        const obj = JSON.parse(formatted);
        const stats = this.analyzeJson(obj);
        this.jsonMetadata = 'JSON统计信息:\n' +
               '- 类型：' + typeof obj + '\n' +
               '- 键数量：' + stats.keys + '\n' +
               '- 数组长度：' + stats.arrays + '\n' +
               '- 嵌套深度：' + stats.depth + '\n' +
               '- 总字符数：' + formatted.length + '\n' +
               '- 格式化后行数：' + formatted.split('\n').length + '\n';
      } catch (e) {
        this.jsonMetadata = '无法生成元数据：' + e.message;
      }
    },
    analyzeJson(obj, depth = 0) {
      let keys = 0;
      let arrays = 0;
      let maxDepth = depth;
      
      const traverse = (item, currentDepth) => {
        if (Array.isArray(item)) {
          arrays += item.length;
          item.forEach(subItem => traverse(subItem, currentDepth + 1));
        } else if (item && typeof item === 'object') {
          const objKeys = Object.keys(item);
          keys += objKeys.length;
          maxDepth = Math.max(maxDepth, currentDepth);
          objKeys.forEach(key => traverse(item[key], currentDepth + 1));
        }
      };
      
      traverse(obj, depth);
      
      return {
        keys,
        arrays,
        depth: maxDepth
      };
    },
    startResize(e) {
      this.isResizing = true;
      document.addEventListener('mousemove', this.handleResize);
      document.addEventListener('mouseup', this.stopResize);
    },
    handleResize(e) {
      if (!this.isResizing) return;
      
      const container = document.getElementById('layout-container');
      const inputSection = container.querySelector('.input-section');
      const outputSection = container.querySelector('.output-section');
      
      const containerRect = container.getBoundingClientRect();
      const newWidth = e.clientX - containerRect.left;
      
      if (newWidth > 200 && newWidth < containerRect.width - 200) {
        inputSection.style.flex = `0 0 ${newWidth}px`;
        outputSection.style.flex = '1 1 auto';
      }
    },
    stopResize() {
      this.isResizing = false;
      document.removeEventListener('mousemove', this.handleResize);
      document.removeEventListener('mouseup', this.stopResize);
    },
    showError(message) {
      this.errorMessage = message;
      this.successMessage = '';
      setTimeout(() => {
        this.errorMessage = '';
      }, 3000);
    },
    hideError() {
      this.errorMessage = '';
    },
    showSuccess(message) {
      this.successMessage = message;
      this.errorMessage = '';
      setTimeout(() => {
        this.successMessage = '';
      }, 3000);
    },
    hideSuccess() {
      this.successMessage = '';
    }
  }
};
</script>

<style>
:root {
  --primary-color: #3182ce;
  --primary-dark: #2c5282;
  --secondary-color: #38a169;
  --secondary-dark: #2f855a;
  --accent-color: #f6ad55;
  --accent-dark: #dd6b20;
  --background-color: #f7fafc;
  --card-background: #ffffff;
  --text-primary: #1a202c;
  --text-secondary: #4a5568;
  --text-muted: #718096;
  --border-color: #e2e8f0;
  --error-color: #e53e3e;
  --success-color: #38a169;
  
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  
  --border-radius-sm: 4px;
  --border-radius-md: 8px;
  --border-radius-lg: 12px;
  
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
}

body.dark-theme {
  --background-color: #1a202c;
  --card-background: #2d3748;
  --text-primary: #f7fafc;
  --text-secondary: #e2e8f0;
  --text-muted: #a0aec0;
  --border-color: #4a5568;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.3);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-primary);
  background-color: var(--background-color);
}
</style>

<style scoped>
.json-format-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--card-background);
  box-shadow: var(--shadow-sm);
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.controls {
  padding: var(--spacing-md);
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
  background-color: var(--card-background);
  border-bottom: 1px solid var(--border-color);
  position: relative;
}

.layout-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.layout-container.horizontal {
  flex-direction: row;
}

.layout-container.vertical {
  flex-direction: column;
}

.input-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: var(--spacing-md);
}

.input-section .section-header {
  flex-shrink: 0;
}

#json-input {
  flex: 1;
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  padding: var(--spacing-md);
  font-family: 'Courier New', monospace;
  font-size: 14px;
  resize: none;
  background-color: #f7fafc;
  color: var(--text-primary);
}

body.dark-theme #json-input {
  background-color: #2d3748;
}

.resize-handle {
  width: 5px;
  background-color: var(--border-color);
  cursor: col-resize;
  transition: background-color 0.2s;
}

.resize-handle:hover {
  background-color: var(--primary-color);
}

.output-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: var(--spacing-md);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-sm);
}

.section-header h3 {
  margin: 0;
  color: var(--text-primary);
}

.section-actions {
  display: flex;
  gap: var(--spacing-xs);
}

.json-tree {
  flex: 1;
  overflow-y: auto;
  background-color: var(--card-background);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
}

.loading-indicator {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl);
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  margin-top: var(--spacing-md);
  font-size: 14px;
  color: var(--text-secondary);
}

.tree-info {
  padding: var(--spacing-sm);
  background-color: rgba(49, 130, 206, 0.1);
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-sm);
}

.info-text {
  font-size: 12px;
  color: var(--text-secondary);
}

#json-metadata {
  flex: 1;
  overflow-y: auto;
  background-color: var(--card-background);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: var(--text-primary);
  white-space: pre-wrap;
}

#json-formatted {
  flex: 1;
  overflow-y: auto;
  background-color: var(--card-background);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md);
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: var(--text-primary);
  white-space: pre-wrap;
  line-height: 1.5;
}

.error-section {
  padding: var(--spacing-md);
  background-color: rgba(229, 62, 62, 0.1);
  color: var(--error-color);
  text-align: center;
  border-left: 4px solid var(--error-color);
}

.success-message {
  padding: var(--spacing-md);
  background-color: rgba(56, 161, 105, 0.1);
  color: var(--success-color);
  text-align: center;
  border-left: 4px solid var(--success-color);
}

.sample-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: auto;
  background-color: var(--card-background);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-md);
  z-index: 1000;
  min-width: 200px;
}

.sample-menu-header {
  padding: var(--spacing-sm) var(--spacing-md);
  font-weight: bold;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-primary);
}

.sample-menu-item {
  padding: var(--spacing-sm) var(--spacing-md);
  cursor: pointer;
  color: var(--text-primary);
}

.sample-menu-item:hover {
  background-color: rgba(49, 130, 206, 0.1);
}

.btn-primary, .btn-secondary, .btn-muted, .btn-outline {
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--card-background);
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.btn-primary:hover {
  background-color: var(--primary-dark);
}

.btn-secondary {
  background-color: var(--secondary-color);
  color: white;
  border-color: var(--secondary-color);
}

.btn-muted {
  background-color: var(--border-color);
  color: var(--text-secondary);
}

.btn-outline:hover {
  background-color: rgba(49, 130, 206, 0.1);
}

.btn-icon {
  width: 16px;
  height: 16px;
}

.btn-clicked {
  transform: scale(0.95);
}

.sample-btn-wrapper {
  position: relative;
}

.settings-drawer {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  height: 100%;
  background: var(--card-background);
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;
}

.settings-drawer.open {
  right: 0;
}

.settings-header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.settings-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: var(--border-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--border-color);
  color: var(--text-primary);
}

.settings-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md);
}

.settings-group {
  margin-bottom: var(--spacing-md);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  overflow: hidden;
}

.settings-group-header {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--background-color);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  user-select: none;
  transition: background 0.2s;
}

.settings-group-header:hover {
  background: var(--border-color);
}

.group-title {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 14px;
}

.group-toggle {
  transition: transform 0.2s;
  color: var(--text-secondary);
}

.group-toggle.expanded {
  transform: rotate(180deg);
}

.settings-group-content {
  padding: var(--spacing-md);
  background: var(--card-background);
}

.setting-item {
  margin-bottom: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: var(--text-secondary);
}

.setting-value {
  font-weight: 600;
  color: var(--primary-color);
  background: var(--background-color);
  padding: 2px 8px;
  border-radius: var(--border-radius-sm);
  font-size: 12px;
}

.setting-range {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: var(--border-color);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.setting-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
  transition: transform 0.2s;
}

.setting-range::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.setting-range::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
  border: none;
  transition: transform 0.2s;
}

.setting-range::-moz-range-thumb:hover {
  transform: scale(1.2);
}

.setting-toggle {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  cursor: pointer;
}

.setting-toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border-color);
  transition: 0.3s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.setting-toggle input:checked + .toggle-slider {
  background-color: var(--primary-color);
}

.setting-toggle input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.setting-checkbox {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
}

.setting-checkbox input {
  cursor: pointer;
}

.setting-radio-group {
  display: flex;
  gap: var(--spacing-md);
}

.setting-radio {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
}

.setting-radio input {
  cursor: pointer;
}

.settings-footer {
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
  display: flex;
  gap: var(--spacing-sm);
  justify-content: flex-end;
}

.settings-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s;
}

.settings-overlay.open {
  opacity: 1;
  visibility: visible;
}

.json-url-link {
  color: var(--primary-color);
  text-decoration: underline;
  cursor: pointer;
  transition: all 0.2s;
  padding: 0 2px;
  border-radius: 2px;
}

.json-url-link:hover {
  background-color: var(--primary-color);
  color: white;
  text-decoration: none;
}

.json-url-link:active {
  transform: scale(0.98);
}

@media (max-width: 768px) {
  .settings-drawer {
    width: 100%;
    right: -100%;
  }
}
</style>
