<template>
  <div class="json-format-container">
    <div class="header">
      <div class="title-section">
        <span class="logo-icon">⚡</span>
        <div class="title-text">
          <div class="title-main">JSON Formatter</div>
          <div class="title-sub">格式化 · 压缩 · 树形视图</div>
        </div>
      </div>
      <div class="actions">
        <div class="btn-group">
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleSampleMenu">
              📄 示例数据
            </button>
            <div class="sample-menu" v-show="showSampleMenu" ref="sampleMenu">
              <div class="sample-menu-header">选择示例数据</div>
              <div class="sample-menu-item" @click="loadSampleData('simple')">简单 JSON</div>
              <div class="sample-menu-item" @click="loadSampleData('nested')">嵌套 JSON</div>
            </div>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn" @click="toggleTheme">
            <span v-if="theme === 'dark'">☀️ 亮色</span>
            <span v-else>🌙 深色</span>
          </button>
          <button class="btn" @click="toggleSettings" title="设置">
            ⚙️
          </button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <div class="status-left">
        <div class="status-item status-item-main">
          <span class="status-badge" :class="{ 'status-valid': isValidJson, 'status-invalid': !isValidJson && jsonInput.trim() }">
            {{ isValidJson ? '✅ 有效' : (jsonInput.trim() ? '❌ 无效' : '就绪') }}
          </span>
          <span v-if="formattedFileSize" class="status-text">{{ formattedFileSize }}</span>
        </div>
        <div class="status-item">
          <span class="status-text">{{ lineCount }} 行</span>
        </div>
        <div class="status-item">
          <span class="status-text">对象: {{ objectCount }}</span>
        </div>
        <div class="status-item">
          <span class="status-text">数组: {{ arrayCount }}</span>
        </div>
      </div>
      <div class="status-right">
        <div class="status-item" v-if="selectedPathDisplay" title="选中节点路径">
          <span class="status-icon">🔗</span>
          <span class="status-text status-path">{{ selectedPathDisplay }}</span>
        </div>
        <div class="status-item" v-if="lastUpdateTime" title="最后更新时间">
          <span class="status-icon">🕐</span>
          <span class="status-text">{{ lastUpdateTime }}</span>
        </div>
      </div>
    </div>

    <div class="split-view" id="splitView">
      <div class="panel" id="leftPanel">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>📝</span> 输入 JSON
          </div>
          <div class="panel-header-right" ref="inputPanelHeaderRightRef">
            <responsive-button-group :buttons="inputPanelButtons" :min-visible-buttons="2" :parent-container-ref="$refs.inputPanelHeaderRightRef" />
          </div>
          <input type="file" ref="fileInput" accept=".json" @change="handleFileUpload" style="display: none;" />
        </div>
        <textarea id="json-input" v-model="jsonInput" placeholder='例如：{"name": "example", "version": "1.0"}'></textarea>
      </div>
      <div class="resizer" id="resizer" @mousedown="startResize"></div>
      <div class="panel" id="rightPanel">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>🌲</span> 树形视图
          </div>
          <div class="panel-actions">
            <div class="sample-btn-wrapper">
              <button class="icon-btn" @click="toggleSortMenu" title="排序">
                🔄 排序
                <span v-if="currentSortOrder !== 'default'" style="font-size: 10px; margin-left: 4px;">
                  {{ currentSortOrder === 'asc' ? '🔼' : '🔽' }}
                </span>
              </button>
              <div class="sample-menu" v-show="showSortMenu" ref="sortMenu">
                <div class="sample-menu-header">选择排序方式</div>
                <div class="sample-menu-item" @click="sortJson('default')" :class="{ 'active': currentSortOrder === 'default' }">默认</div>
                <div class="sample-menu-item" @click="sortJson('asc')" :class="{ 'active': currentSortOrder === 'asc' }">升序</div>
                <div class="sample-menu-item" @click="sortJson('desc')" :class="{ 'active': currentSortOrder === 'desc' }">降序</div>
              </div>
            </div>
            <button class="icon-btn" @click="copyResult" title="复制树形为JSON">📋 复制JSON</button>
          </div>
        </div>
        <div class="json-output" id="jsonOutput">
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
            :selected-value="selectedNode"
            :selectable-type="'single'"
            :show-select-controller="false"
            @node-click="handleNodeClick"
          >
            <template #renderNodeValue="{ node, defaultValue }">
              <span v-if="jsonSettings.clickableLinks && isUrl(node.content)" class="json-url-link" @click="openLink(node.content)" title="点击打开链接">
                {{ defaultValue }}
              </span>
              <span v-else>{{ defaultValue }}</span>
            </template>
            <template #renderNodeActions="{ node }">
              <div v-if="selectedNode === node.path" class="node-actions-container">
                <div class="btn-group" style="margin-left: 12px;">
                  <button v-if="node.key" class="icon-btn" @click.stop="copyNodeKey(node)" title="复制字段名">
                    📋 复制字段
                  </button>
                  <button class="icon-btn" @click.stop="copyNodeValue(node)" title="复制值">
                    📋 复制值
                  </button>
                  <button class="icon-btn" @click.stop="copyNodePath(node)" title="复制路径">
                    📋 复制路径
                  </button>
                  <button v-if="node.key" class="icon-btn" @click.stop="deleteNode(node)" title="删除节点">
                    🗑️ 删除节点
                  </button>
                </div>
              </div>
            </template>
          </vue-json-pretty>
        </div>
      </div>
    </div>

    <settings-panel 
      :is-open="showSettings" 
      v-model="jsonSettings"
      @close="toggleSettings"
      @theme-change="handleThemeChange"
    />
    <div class="settings-overlay" :class="{ 'open': showSettings }" @click="toggleSettings"></div>

    <toast-container ref="toastContainer" />
  </div>
</template>

<script>
import VueJsonPretty from 'vue-json-pretty';
import 'vue-json-pretty/lib/styles.css';
import SettingsPanel from './SettingsPanel.vue';
import ToastContainer from '../../components/ToastContainer.vue';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup.vue';
import { uiSettingsToModelValue, getDefaultModelValue } from './utils/settingsConverter.js';

/**
 * JSON 格式化应用组件
 * 提供 JSON 格式化、压缩、树形视图等功能
 * @component
 */
export default {
  name: 'JsonFormatApp',
  components: {
    VueJsonPretty,
    SettingsPanel,
    ToastContainer,
    ResponsiveButtonGroup
  },
  data() {
    return {
      /**
       * JSON 输入内容
       * @type {string}
       */
      jsonInput: '',

      /**
       * 是否显示示例数据菜单
       * @type {boolean}
       */
      showSampleMenu: false,
      /**
       * 是否显示排序菜单
       * @type {boolean}
       */
      showSortMenu: false,
      /**
       * 当前排序方式
       * @type {string}
       */
      currentSortOrder: 'default',
      /**
       * Web Worker 实例
       * @type {Worker|null}
       */
      worker: null,
      /**
       * 解析后的 JSON 数据
       * @type {Object|null}
       */
      parsedData: null,
      /**
       * 当前主题
       * @type {string}
       */
      theme: 'light',
      /**
       * 是否正在加载
       * @type {boolean}
       */
      isLoading: false,
      /**
       * 是否显示设置面板
       * @type {boolean}
       */
      showSettings: false,
      /**
       * 是否正在调整大小
       * @type {boolean}
       */
      isResizing: false,
      /**
       * 最后更新时间
       * @type {string}
       */
      lastUpdateTime: '',
      /**
       * 选中节点路径显示
       * @type {string}
       */
      selectedPathDisplay: '',
      /**
       * 文件大小（格式化后）
       * @type {string}
       */
      formattedFileSize: '',
      /**
       * JSON 是否有效
       * @type {boolean}
       */
      isValidJson: false,
      /**
       * 行数
       * @type {number}
       */
      lineCount: 0,
      /**
       * 对象数量
       * @type {number}
       */
      objectCount: 0,
      /**
       * 数组数量
       * @type {number}
       */
      arrayCount: 0,
      /**
       * JSON 设置选项
       * @type {Object}
       */
      jsonSettings: getDefaultModelValue(),
      /**
       * 选中的节点路径
       * @type {string}
       */
      selectedNode: null,
      /**
       * 选中的节点数据
       * @type {Object}
       */
      selectedNodeData: null,
      /**
       * 是否跳过自动去转义（用于手动操作）
       * @type {boolean}
       */
      skipAutoUnescape: false,
      inputPanelHeaderRef: null,
      inputPanelHeaderRightRef: null,
      inputPanelButtons: [
        {
          id: 'format',
          icon: '✨',
          label: '格式化',
          title: '格式化',
          action: this.formatInput
        },
        {
          id: 'compress',
          icon: '📦',
          label: '压缩',
          title: '压缩',
          action: this.compressInput
        },
        {
          id: 'unescape',
          icon: '🔓',
          label: '去转义',
          title: '去掉转义字符',
          action: this.unescapeJson
        },
        {
          id: 'escape',
          icon: '🔒',
          label: '转义',
          title: '添加转义字符',
          action: this.escapeJson
        },
        {
          id: 'copy',
          icon: '📋',
          label: '复制',
          title: '复制输入',
          action: this.copyInput
        },
        {
          id: 'paste',
          icon: '📋',
          label: '粘贴',
          title: '粘贴',
          action: this.pasteFromClipboard
        },
        {
          id: 'clear',
          icon: '🗑️',
          label: '清空',
          title: '清空输入',
          action: this.clearJson
        },
        {
          id: 'load',
          icon: '📁',
          label: '加载文件',
          title: '从文件加载',
          action: this.loadFile
        }
      ]
    };
  },
  watch: {
    /**
     * 监听 JSON 输入变化，自动格式化
     */
    jsonInput: {
      handler(newVal) {
        if (newVal && newVal.trim()) {
          this.autoFormat(newVal);
        }
      },
      debounce: 500
    },
    /**
     * 监听主题变化，更新 UI
     */
    'jsonSettings.theme'(newVal) {
      this.theme = newVal;
      this.updateThemeUI();
    }
  },
  /**
   * 组件挂载时执行
   */
  mounted() {
    this.loadTheme();
    this.loadSettings();
    // 打印当前配置，用于调试设置丢失问题
    console.log('当前 jsonSettings 配置:', this.jsonSettings);
    this.setupEventListeners();
    this.initWorker();
    this.loadUrlData();
    this.calculateVirtualHeight();
    window.addEventListener('resize', this.calculateVirtualHeight);
  },
  /**
   * 组件卸载前执行
   */
  beforeUnmount() {
    if (this.worker) {
      this.worker.terminate();
    }
    document.removeEventListener('mousemove', this.handleResize);
    document.removeEventListener('mouseup', this.stopResize);
    window.removeEventListener('resize', this.calculateVirtualHeight);
  },
  methods: {
    /**
     * 从 URL 参数加载 JSON 数据
     */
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
    /**
     * 加载设置
     * 从 localStorage 加载保存的设置，并转换为 modelValue 格式
     */
    loadSettings() {
      try {
        const savedSettings = localStorage.getItem('jsonSettings');
        if (savedSettings) {
          const uiSettings = JSON.parse(savedSettings);
          this.jsonSettings = uiSettingsToModelValue(uiSettings);
          this.theme = this.jsonSettings.theme;
          this.updateThemeUI();
        }
      } catch (error) {
        console.warn('加载设置失败:', error);
      }
    },
    /**
     * 切换设置面板显示状态
     */
    toggleSettings() {
      this.showSettings = !this.showSettings;
    },
    /**
     * 处理主题变化
     * @param {string} newTheme - 新主题
     */
    handleThemeChange(newTheme) {
      this.theme = newTheme;
      this.updateThemeUI();
    },
    /**
     * 检查是否为 URL
     * @param {*} value - 要检查的值
     * @returns {boolean} 是否为有效 URL
     */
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
    /**
     * 打开链接
     * @param {string} url - 链接地址
     */
    openLink(url) {
      try {
        window.open(url, '_blank');
      } catch (error) {
        console.error('打开链接失败:', error);
      }
    },
    /**
     * 加载主题
     */
    loadTheme() {
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get('theme', (result) => {
            // 确保 result 不是 undefined
            this.theme = (result && result.theme) || 'light';
            this.updateThemeUI();
          });
        } else {
          this.theme = localStorage.getItem('theme') || 'light';
          this.updateThemeUI();
        }
      } catch (error) {
        console.error('加载主题失败:', error);
        this.theme = 'light';
        this.updateThemeUI();
      }
    },
    /**
     * 更新主题 UI
     */
    updateThemeUI() {
      if (this.theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    },
    /**
     * 切换主题
     */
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
    /**
     * 设置事件监听器
     */
    setupEventListeners() {
      document.addEventListener('click', (e) => {
        // 关闭示例数据菜单
        if (!this.$refs.sampleMenu?.contains(e.target) && 
            !e.target.closest('.sample-btn-wrapper')) {
          this.showSampleMenu = false;
          this.showSortMenu = false;
        }
      });
    },
    /**
     * 初始化 Web Worker
     */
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
    /**
     * 显示 JSON 结果
     * @param {string} formatted - 格式化后的 JSON
     */
    displayJsonResult(formatted) {
      console.time('渲染JSON树');
      console.log('开始渲染，数据长度:', formatted.length);
      
      this.isLoading = true;
      
      try {
        const parsed = JSON.parse(formatted);
        console.log('JSON解析完成');
        
        this.parsedData = parsed;
        this.isValidJson = true;
        
        const size = formatted.length;
        const lines = formatted.split('\n').length;
        this.lineCount = lines;
        this.formattedFileSize = this.formatFileSize(size);
        
        let objCount = 0, arrCount = 0;
        const countNodes = (obj) => {
          if (typeof obj === 'object' && obj !== null) {
            if (Array.isArray(obj)) arrCount++;
            else objCount++;
            for (let key in obj) countNodes(obj[key]);
          }
        };
        countNodes(parsed);
        this.objectCount = objCount;
        this.arrayCount = arrCount;
        
        this.updateLastUpdateTime();
        this.showSuccess('JSON格式化成功!');
        
        this.$nextTick(() => {
          console.timeEnd('渲染JSON树');
          console.log('DOM更新完成');
          this.isLoading = false;
          this.calculateVirtualHeight();
        });
      } catch (e) {
        console.error('解析Worker返回的结果失败:', e);
        this.showError('解析失败：' + e.message);
        this.isValidJson = false;
        this.lineCount = 0;
        this.objectCount = 0;
        this.arrayCount = 0;
        this.formattedFileSize = '';
        this.isLoading = false;
      }
    },

    /**
     * 清空 JSON 数据
     */
    clearJson() {
      this.jsonInput = '';
      this.parsedData = null;
    },
    /**
     * 复制结果到剪贴板
     */
    async copyResult() {
      const output = JSON.stringify(this.parsedData, null, 2);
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
    /**
     * 加载文件
     */
    loadFile() {
      this.$refs.fileInput.click();
    },
    /**
     * 处理文件上传
     * @param {Event} event - 上传事件
     */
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
    /**
     * 切换示例数据菜单
     */
    toggleSampleMenu() {
      this.showSampleMenu = !this.showSampleMenu;
    },
    /**
     * 切换排序菜单
     */
    toggleSortMenu() {
      this.showSortMenu = !this.showSortMenu;
    },
    /**
     * 格式化输入
     */
    formatInput() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        const parsed = JSON.parse(input);
        this.jsonInput = JSON.stringify(parsed, null, 2);
        this.updateLastUpdateTime();
        this.showSuccess('JSON格式化成功!');
      } catch (e) {
        this.showError('JSON格式错误：' + e.message);
      }
    },
    /**
     * 压缩输入
     */
    compressInput() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        const parsed = JSON.parse(input);
        this.jsonInput = JSON.stringify(parsed);
        this.updateLastUpdateTime();
        this.showSuccess('JSON压缩成功!');
      } catch (e) {
        this.showError('JSON格式错误：' + e.message);
      }
    },
    unescapeJson() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        let parsed;
        try {
          parsed = JSON.parse(input);
        } catch (e) {
          const unescaped = input
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\')
            .replace(/\\\//g, '/')
            .replace(/\\b/g, '\b')
            .replace(/\\f/g, '\f')
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t');
          parsed = JSON.parse(unescaped);
        }
        
        this.jsonInput = JSON.stringify(parsed, null, 2);
        this.updateLastUpdateTime();
        this.showSuccess('去转义成功!');
      } catch (e) {
        this.showError('去转义失败：' + e.message);
      }
    },
    escapeJson() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('请输入JSON数据');
          return;
        }
        
        const parsed = JSON.parse(input);
        const jsonString = JSON.stringify(parsed);
        const escaped = jsonString.replace(/"/g, '\\"');
        this.skipAutoUnescape = true;
        this.jsonInput = escaped;
        this.updateLastUpdateTime();
        this.showSuccess('转义成功!');
      } catch (e) {
        this.showError('转义失败：' + e.message);
      }
    },
    /**
     * 自动格式化
     * @param {string} input - 输入内容
     */
    autoFormat(input) {
      try {
        let trimmed = input.trim();
        if (!trimmed) return;
        
        if (this.jsonSettings.autoUnescape && !this.skipAutoUnescape) {
          let parsed;
          let needsUnescape = false;
          try {
            parsed = JSON.parse(trimmed);
          } catch (e) {
            needsUnescape = true;
            const unescaped = trimmed
              .replace(/\\"/g, '"')
              .replace(/\\\\/g, '\\')
              .replace(/\\\//g, '/')
              .replace(/\\b/g, '\b')
              .replace(/\\f/g, '\f')
              .replace(/\\n/g, '\n')
              .replace(/\\r/g, '\r')
              .replace(/\\t/g, '\t');
            parsed = JSON.parse(unescaped);
          }
          const formatted = JSON.stringify(parsed, null, 2);
          if (needsUnescape && formatted !== trimmed) {
            this.jsonInput = formatted;
          }
          this.displayJsonResult(formatted);
        } else {
          this.skipAutoUnescape = false;
          const parsed = JSON.parse(trimmed);
          const formatted = JSON.stringify(parsed, null, 2);
          this.displayJsonResult(formatted);
        }
      } catch (e) {
        console.log('自动格式化失败，输入可能不完整:', e.message);
      }
    },
    /**
     * 加载示例数据
     * @param {string} type - 示例数据类型
     */
    loadSampleData(type) {
      console.time('生成示例数据');
      const sampleData = this.generateSampleData(type);
      console.timeEnd('生成示例数据');
      
      this.jsonInput = sampleData;
      this.showSampleMenu = false;
      this.showSuccess('示例数据已加载!');
    },
    /**
     * 生成示例数据
     * @param {string} type - 示例数据类型
     * @returns {string} 示例 JSON 数据
     */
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
        

        
        default:
          return '';
      }
    },
    /**
     * 开始调整大小
     * @param {Event} e - 鼠标事件
     */
    startResize(e) {
      this.isResizing = true;
      document.addEventListener('mousemove', this.handleResize);
      document.addEventListener('mouseup', this.stopResize);
    },
    /**
     * 处理调整大小
     * @param {Event} e - 鼠标事件
     */
    handleResize(e) {
      if (!this.isResizing) return;
      
      const container = document.getElementById('splitView');
      const leftPanel = document.getElementById('leftPanel');
      const rightPanel = document.getElementById('rightPanel');
      
      const containerRect = container.getBoundingClientRect();
      const newWidth = e.clientX - containerRect.left;
      
      if (newWidth > 200 && newWidth < containerRect.width - 200) {
        leftPanel.style.flex = `0 0 ${newWidth}px`;
        rightPanel.style.flex = '1 1 auto';
      }
      
      this.calculateVirtualHeight();
    },
    /**
     * 停止调整大小
     */
    stopResize() {
      this.isResizing = false;
      document.removeEventListener('mousemove', this.handleResize);
      document.removeEventListener('mouseup', this.stopResize);
    },
    /**
     * 计算虚拟滚动高度
     */
    calculateVirtualHeight() {
      const rightPanel = document.getElementById('rightPanel');
      const jsonOutput = document.getElementById('jsonOutput');
      
      if (rightPanel && jsonOutput) {
        const panelHeader = jsonOutput.previousElementSibling;
        const headerHeight = panelHeader ? panelHeader.offsetHeight : 0;
        const panelHeight = rightPanel.offsetHeight;
        const calculatedHeight = Math.max(panelHeight - headerHeight, 200);
        this.jsonSettings.height = calculatedHeight;
      }
    },
    /**
     * 显示错误信息
     * @param {string} message - 错误信息
     */
    showError(message) {
      this.$refs.toastContainer?.showToast(message, 'error');
    },
    /**
     * 显示成功信息
     * @param {string} message - 成功信息
     */
    showSuccess(message) {
      this.$refs.toastContainer?.showToast(message, 'success');
    },

    /**
     * 从剪贴板粘贴
     */
    async pasteFromClipboard() {
      try {
        const text = await navigator.clipboard.readText();
        this.jsonInput = text;
        this.showSuccess('粘贴成功!');
      } catch (error) {
        this.showError('粘贴失败，请手动粘贴');
      }
    },
    /**
     * 对 JSON 进行排序
     * @param {string} order - 排序方式：default（默认）、asc（升序）、desc（降序）
     */
    sortJson(order) {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('没有可排序的内容');
          return;
        }
        
        const parsed = JSON.parse(input);
        
        // 递归排序函数
        const sortObject = (obj) => {
          if (Array.isArray(obj)) {
            return obj.map(item => sortObject(item));
          } else if (obj && typeof obj === 'object') {
            let sortedObj;
            if (order === 'asc') {
              // 升序排序
              sortedObj = {};
              Object.keys(obj).sort().forEach(key => {
                sortedObj[key] = sortObject(obj[key]);
              });
            } else if (order === 'desc') {
              // 降序排序
              sortedObj = {};
              Object.keys(obj).sort().reverse().forEach(key => {
                sortedObj[key] = sortObject(obj[key]);
              });
            } else {
              // 默认顺序
              sortedObj = {};
              Object.keys(obj).forEach(key => {
                sortedObj[key] = sortObject(obj[key]);
              });
            }
            return sortedObj;
          }
          return obj;
        };
        
        const sorted = sortObject(parsed);
        this.jsonInput = JSON.stringify(sorted, null, 2);
        this.currentSortOrder = order;
        this.showSuccess(`排序成功! (${order === 'asc' ? '升序' : order === 'desc' ? '降序' : '默认'})`);
        this.showSortMenu = false;
      } catch (error) {
        this.showError('排序失败：' + error.message);
        this.showSortMenu = false;
      }
    },
    /**
     * 复制输入框内容
     */
    async copyInput() {
      try {
        const input = this.jsonInput.trim();
        if (!input) {
          this.showError('没有可复制的内容');
          return;
        }
        await navigator.clipboard.writeText(input);
        this.showSuccess('复制成功!');
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    /**
     * 处理节点点击
     * @param {Object} node - 节点数据
     */
    handleNodeClick(node) {
      this.selectedNode = node.path;
      this.selectedNodeData = node;
      this.updateSelectedPathDisplay(node.path);
    },
    /**
     * 更新选中节点路径显示
     * @param {string} path - 节点路径
     */
    updateSelectedPathDisplay(path) {
      if (!path || path === 'root') {
        this.selectedPathDisplay = '';
        return;
      }
      
      const pathParts = path.split('.').filter(part => part !== 'root');
      if (pathParts.length === 0) {
        this.selectedPathDisplay = '';
        return;
      }
      
      this.selectedPathDisplay = pathParts.join('.');
    },
    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的大小
     */
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B';
      
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    },
    /**
     * 更新最后更新时间
     */
    updateLastUpdateTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      this.lastUpdateTime = `${hours}:${minutes}:${seconds}`;
    },
    /**
     * 复制节点 key
     * @param {Object} node - 节点数据
     */
    async copyNodeKey(node) {
      try {
        await navigator.clipboard.writeText(node.key);
        this.showSuccess('复制字段名成功!');
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    /**
     * 根据路径获取完整的节点内容
     * @param {string} path - 节点路径
     * @returns {any} 完整的节点内容
     */
    getNodeContentByPath(path) {
      if (!path || !this.parsedData) return null;
      
      // 分割路径，去除 root
      let pathParts = path.split('.').filter(part => part !== 'root');
      let content = this.parsedData;
      
      // 遍历路径获取内容
      for (const part of pathParts) {
        if (content === null || typeof content !== 'object') {
          return null;
        }
        
        // 处理数组索引，如 employees[0]
        if (part.includes('[')) {
          const match = part.match(/^(\w+)\[(\d+)\]$/);
          if (match) {
            const arrayName = match[1];
            const index = parseInt(match[2]);
            content = content[arrayName][index];
          } else {
            return null;
          }
        } else {
          content = content[part];
        }
      }
      
      return content;
    },
    /**
     * 复制节点 value
     * @param {Object} node - 节点数据
     */
    async copyNodeValue(node) {
      try {
        console.log('node:', node);
        let valueToCopy;
        
        // 对于数组开始或对象开始类型的节点，根据路径获取完整内容
        if (node.type === 'arrayStart' || node.type === 'objectStart') {
          const fullContent = this.getNodeContentByPath(node.path);
          if (fullContent !== null) {
            valueToCopy = JSON.stringify(fullContent, null, 2);
          } else {
            valueToCopy = String(node.content);
          }
        } else if (typeof node.content === 'object' && node.content !== null) {
          // 对于对象和数组，复制整个对象/数组
          valueToCopy = JSON.stringify(node.content, null, 2);
        } else {
          // 对于单个值，直接复制值
          valueToCopy = String(node.content);
        }
        
        await navigator.clipboard.writeText(valueToCopy);
        this.showSuccess('复制值成功!');
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    /**
     * 复制节点路径
     * @param {Object} node - 节点数据
     */
    async copyNodePath(node) {
      try {
        if (node.path) {
          await navigator.clipboard.writeText(node.path);
          this.showSuccess('复制路径成功!');
        } else {
          this.showError('无法复制路径');
        }
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    /**
     * 删除节点
     * @param {Object} node - 节点数据
     */
    deleteNode(node) {
      try {
        if (!node.key || !node.path) {
          this.showError('无法删除根节点');
          return;
        }
        
        // 解析路径，找到父节点
        const pathParts = node.path.split('.').filter(part => part !== 'root');
        const keyToDelete = pathParts.pop();
        
        // 获取父节点
        let parentPath = 'root';
        if (pathParts.length > 0) {
          parentPath = 'root.' + pathParts.join('.');
        }
        const parentNode = this.getNodeContentByPath(parentPath);
        
        if (!parentNode) {
          this.showError('无法找到父节点');
          return;
        }
        
        // 处理数组索引
        let key;
        let index;
        const arrayMatch = keyToDelete.match(/^(\w+)\[(\d+)\]$/);
        
        if (arrayMatch) {
          // 数组元素
          key = arrayMatch[1];
          index = parseInt(arrayMatch[2]);
          if (Array.isArray(parentNode[key])) {
            parentNode[key].splice(index, 1);
          } else {
            this.showError('删除失败：不是数组');
            return;
          }
        } else {
          // 对象属性
          delete parentNode[keyToDelete];
        }
        
        // 更新 jsonInput 和 parsedData
        this.jsonInput = JSON.stringify(this.parsedData, null, 2);
        this.showSuccess('删除节点成功!');
      } catch (error) {
        this.showError('删除失败：' + error.message);
      }
    }
  }
};
</script>

<style lang="scss" scoped>

</style>

