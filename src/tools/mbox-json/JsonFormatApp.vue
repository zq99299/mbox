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
              <div class="sample-menu-item" @click="loadSampleData('large')">大于 1M 的 JSON</div>
              <div class="sample-menu-item" @click="loadSampleData('extra-large')">大于 10M 的 JSON</div>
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

    <div class="split-view" id="splitView">
      <div class="panel" id="leftPanel">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>📝</span> 输入 JSON
          </div>
          <div class="panel-actions">
            <button class="icon-btn" @click="formatInput" title="格式化">✨ 格式化</button>
            <button class="icon-btn" @click="compressInput" title="压缩">📦 压缩</button>
            <button class="icon-btn" @click="pasteFromClipboard" title="粘贴">📋 粘贴</button>
            <button class="icon-btn" @click="clearJson" title="清空输入">🗑️ 清空</button>
          </div>
        </div>
        <textarea id="json-input" v-model="jsonInput" placeholder='例如：{"name": "example", "version": "1.0"}'></textarea>
      </div>
      <div class="resizer" id="resizer" @mousedown="startResize"></div>
      <div class="panel" id="rightPanel">
        <div class="panel-header">
          <div class="panel-header-left">
            <span>🌲</span> 树形视图
            <span style="font-size: 11px; color: var(--text-secondary);">(点击键名复制路径)</span>
          </div>
          <div class="panel-actions">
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

    <div class="status-bar">
      <div class="status-left">
        <div class="status-item">
          <span class="status-icon">🔍</span>
          <span id="statusMsg">{{ statusMessage }}</span>
        </div>
        <div class="status-item">
          <span class="status-icon">📊</span>
          <span id="infoMsg">{{ infoMessage }}</span>
        </div>
      </div>
      <div class="status-item" id="statsMsg">
        <span class="status-icon">📦</span>
        <span>{{ statsMessage }}</span>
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
    ToastContainer
  },
  data() {
    return {
      /**
       * JSON 输入内容
       * @type {string}
       */
      jsonInput: '',
      /**
       * JSON 输出内容
       * @type {string}
       */
      jsonOutput: '',
      /**
       * JSON 元数据
       * @type {string}
       */
      jsonMetadata: '',
      /**
       * 格式化后的 JSON
       * @type {string}
       */
      formattedJson: '',
      /**
       * 当前视图类型
       * @type {string}
       */
      currentView: 'tree',
      /**
       * 错误信息
       * @type {string}
       */
      errorMessage: '',
      /**
       * 成功信息
       * @type {string}
       */
      successMessage: '',
      /**
       * 是否显示示例数据菜单
       * @type {boolean}
       */
      showSampleMenu: false,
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
       * 状态信息
       * @type {string}
       */
      statusMessage: '就绪',
      /**
       * 信息消息
       * @type {string}
       */
      infoMessage: '',
      /**
       * 统计消息
       * @type {string}
       */
      statsMessage: '',
      /**
       * 是否无限深度
       * @type {boolean}
       */
      deepInfinity: false,
      /**
       * 是否无限折叠节点长度
       * @type {boolean}
       */
      collapsedNodeLengthInfinity: false,
      /**
       * JSON 设置选项
       * @type {Object}
       */
      jsonSettings: {
        /**
         * 缩进大小
         * @type {number}
         */
        indent: 2,
        /**
         * 是否显示标识线
         * @type {boolean}
         */
        showLine: true,
        /**
         * 是否显示行号
         * @type {boolean}
         */
        showLineNumber: true,
        /**
         * 是否显示图标
         * @type {boolean}
         */
        showIcon: true,
        /**
         * 是否显示双引号
         * @type {boolean}
         */
        showDoubleQuotes: true,
        /**
         * 是否显示长度
         * @type {boolean}
         */
        showLength: true,
        /**
         * 展开深度
         * @type {number|Infinity}
         */
        deep: Infinity,
        /**
         * 折叠节点长度
         * @type {number|Infinity}
         */
        collapsedNodeLength: Infinity,
        /**
         * 是否点击括号折叠
         * @type {boolean}
         */
        collapsedOnClickBrackets: true,
        /**
         * 是否启用虚拟滚动
         * @type {boolean}
         */
        virtual: true,
        /**
         * 容器高度
         * @type {number}
         */
        height: 600,
        /**
         * 节点高度
         * @type {number}
         */
        itemHeight: 20,
        /**
         * 是否动态高度
         * @type {boolean}
         */
        dynamicHeight: true,
        /**
         * 主题
         * @type {string}
         */
        theme: 'light',
        /**
         * 是否支持可编辑
         * @type {boolean}
         */
        editable: false,
        /**
         * 触发编辑时机
         * @type {string}
         */
        editableTrigger: 'click',
        /**
         * 是否可点击链接
         * @type {boolean}
         */
        clickableLinks: true
      },
      /**
       * 选中的节点路径
       * @type {string}
       */
      selectedNode: null,
      /**
       * 选中的节点数据
       * @type {Object}
       */
      selectedNodeData: null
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
    },
    /**
     * 监听无限深度变化
     */
    deepInfinity(newVal) {
      this.jsonSettings.deep = newVal ? Infinity : 3;
    },
    /**
     * 监听无限折叠节点长度变化
     */
    collapsedNodeLengthInfinity(newVal) {
      this.jsonSettings.collapsedNodeLength = newVal ? Infinity : 100;
    },
    /**
     * 监听设置变化，保存到本地存储
     */
    jsonSettings: {
      handler(newVal) {
        this.saveSettings();
      },
      deep: true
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
     */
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
    /**
     * 保存设置到本地存储
     */
    saveSettings() {
      try {
        localStorage.setItem('jsonSettings', JSON.stringify(this.jsonSettings));
      } catch (error) {
        console.warn('保存设置失败:', error);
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
        if (!this.$refs.sampleMenu?.contains(e.target) && 
            !e.target.closest('.sample-btn-wrapper')) {
          this.showSampleMenu = false;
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
        this.formattedJson = formatted;
        this.updateMetadata(formatted);
        
        const size = formatted.length;
        const lines = formatted.split('\n').length;
        this.infoMessage = `${size} B  ·  ${lines} 行`;
        
        let objCount = 0, arrCount = 0;
        const countNodes = (obj) => {
          if (typeof obj === 'object' && obj !== null) {
            if (Array.isArray(obj)) arrCount++;
            else objCount++;
            for (let key in obj) countNodes(obj[key]);
          }
        };
        countNodes(parsed);
        this.statsMessage = `📊 对象: ${objCount}  ·  数组: ${arrCount}`;
        
        this.statusMessage = '✅ 有效 JSON';
        this.showSuccess('JSON格式化成功!');
        
        this.$nextTick(() => {
          console.timeEnd('渲染JSON树');
          console.log('DOM更新完成');
          this.isLoading = false;
        });
      } catch (e) {
        console.error('解析Worker返回的结果失败:', e);
        this.showError('解析失败：' + e.message);
        this.statusMessage = '❌ 无效 JSON';
        this.infoMessage = '';
        this.statsMessage = '';
        this.isLoading = false;
      }
    },
    /**
     * 格式化 JSON
     */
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
    /**
     * 清空 JSON 数据
     */
    clearJson() {
      this.jsonInput = '';
      this.jsonOutput = '';
      this.jsonMetadata = '';
      this.parsedData = null;
      this.hideError();
      this.hideSuccess();
    },
    /**
     * 复制结果到剪贴板
     */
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
        this.showSuccess('JSON压缩成功!');
      } catch (e) {
        this.showError('JSON格式错误：' + e.message);
      }
    },
    /**
     * 自动格式化
     * @param {string} input - 输入内容
     */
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
    /**
     * 切换视图
     */
    toggleView() {
      const views = ['tree', 'metadata', 'formatted'];
      const currentIndex = views.indexOf(this.currentView);
      this.currentView = views[(currentIndex + 1) % views.length];
    },
    /**
     * 获取视图名称
     * @returns {string} 视图名称
     */
    getViewName() {
      const viewNames = {
        'tree': 'JSON 树',
        'metadata': '统计信息',
        'formatted': '格式化字符串'
      };
      return viewNames[this.currentView] || '切换视图';
    },
    /**
     * 更新元数据
     * @param {string} formatted - 格式化后的 JSON
     */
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
    /**
     * 分析 JSON
     * @param {Object} obj - JSON 对象
     * @param {number} depth - 当前深度
     * @returns {Object} 分析结果
     */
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
      const jsonOutput = document.getElementById('jsonOutput');
      if (jsonOutput) {
        const panelHeader = jsonOutput.previousElementSibling;
        const headerHeight = panelHeader ? panelHeader.offsetHeight : 0;
        const availableHeight = jsonOutput.offsetHeight;
        const calculatedHeight = Math.max(availableHeight - headerHeight, 200);
        this.jsonSettings.height = calculatedHeight;
      }
    },
    /**
     * 显示错误信息
     * @param {string} message - 错误信息
     */
    showError(message) {
      this.$refs.toastContainer?.showToast(message, 'error');
      this.errorMessage = message;
      this.successMessage = '';
      setTimeout(() => {
        this.errorMessage = '';
      }, 3000);
    },
    /**
     * 隐藏错误信息
     */
    hideError() {
      this.errorMessage = '';
    },
    /**
     * 显示成功信息
     * @param {string} message - 成功信息
     */
    showSuccess(message) {
      this.$refs.toastContainer?.showToast(message, 'success');
      this.successMessage = message;
      this.errorMessage = '';
      setTimeout(() => {
        this.successMessage = '';
      }, 3000);
    },
    /**
     * 隐藏成功信息
     */
    hideSuccess() {
      this.successMessage = '';
    },
    /**
     * 展开所有节点
     */
    expandAll() {
      this.jsonSettings.deep = Infinity;
      this.deepInfinity = true;
    },
    /**
     * 折叠所有节点
     */
    collapseAll() {
      this.jsonSettings.deep = 1;
      this.deepInfinity = false;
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
     * 处理节点点击
     * @param {Object} node - 节点数据
     */
    handleNodeClick(node) {
      this.selectedNode = node.path;
      this.selectedNodeData = node;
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

<style src="./JsonFormatApp.css"></style>

