<template>
  <div class="code-diff-container">
    <div class="header">
      <div class="title-section">
        <span class="logo-icon">⚡</span>
        <div class="title-text">
          <div class="title-main">Code Diff</div>
          <div class="title-sub">代码对比 · 语法高亮 · 多语言支持</div>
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
              <div class="sample-menu-item" @click="loadSampleData('simple-json')">简单 JSON 对比</div>
              <div class="sample-menu-item" @click="loadSampleData('complex-json')">复杂 JSON 对比</div>
              <div class="sample-menu-item" @click="loadSampleData('javascript')">JavaScript 代码对比</div>
            </div>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn" @click="activeTab = activeTab === 'input' ? 'diff' : 'input'" title="切换视图">
            {{ activeTab === 'input' ? '🔍 对比' : '📝 输入' }}
          </button>
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleLanguageMenu">
              🌐 {{ languageDisplay }}
            </button>
            <div class="sample-menu" v-show="showLanguageMenu" ref="languageMenu">
              <div class="sample-menu-header">选择语言</div>
              <div class="sample-menu-item" @click="selectLanguage('json')" :class="{ 'active': selectedLanguage === 'json' }">JSON</div>
              <div class="sample-menu-item" @click="selectLanguage('javascript')" :class="{ 'active': selectedLanguage === 'javascript' }">JavaScript</div>
              <div class="sample-menu-item" @click="selectLanguage('typescript')" :class="{ 'active': selectedLanguage === 'typescript' }">TypeScript</div>
              <div class="sample-menu-item" @click="selectLanguage('python')" :class="{ 'active': selectedLanguage === 'python' }">Python</div>
              <div class="sample-menu-item" @click="selectLanguage('java')" :class="{ 'active': selectedLanguage === 'java' }">Java</div>
              <div class="sample-menu-item" @click="selectLanguage('yaml')" :class="{ 'active': selectedLanguage === 'yaml' }">YAML</div>
              <div class="sample-menu-item" @click="selectLanguage('xml')" :class="{ 'active': selectedLanguage === 'xml' }">XML</div>
              <div class="sample-menu-item" @click="selectLanguage('plaintext')" :class="{ 'active': selectedLanguage === 'plaintext' }">纯文本</div>
            </div>
          </div>
          <button class="btn" @click="toggleOutputFormat" title="切换显示模式">
            {{ outputFormat === 'side-by-side' ? '📊 并排' : '📝 逐行' }}
          </button>
        </div>
        <div class="btn-group">
          <button class="btn" @click="toggleTheme">
            <span v-if="theme === 'dark'">☀️ 亮色</span>
            <span v-else>🌙 深色</span>
          </button>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <div class="status-left">
        <div class="status-item">
          <span class="status-text">语言: {{ languageDisplay }}</span>
        </div>
        <div class="status-item">
          <span class="status-text">模式: {{ outputFormat === 'side-by-side' ? '并排' : '逐行' }}</span>
        </div>
      </div>
      <div class="status-right">
        <div class="status-item" v-if="lastUpdateTime" title="最后更新时间">
          <span class="status-icon">🕐</span>
          <span class="status-text">{{ lastUpdateTime }}</span>
        </div>
      </div>
    </div>

    <div class="content-area">
      <div v-show="activeTab === 'input'" class="split-view" id="splitView">
        <div class="panel" id="leftPanel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 旧代码
            </div>
            <div class="panel-header-right" ref="leftPanelHeaderRightRef">
              <responsive-button-group :buttons="leftPanelButtons" :min-visible-buttons="2" :parent-container-ref="$refs.leftPanelHeaderRightRef" />
            </div>
            <input type="file" ref="leftFileInput" accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt" @change="handleLeftFileUpload" style="display: none;" />
          </div>
          <textarea id="old-code-input" v-model="oldCode" placeholder="输入旧代码..."></textarea>
        </div>
        <div class="resizer" id="resizer" @mousedown="startResize"></div>
        <div class="panel" id="rightPanel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 新代码
            </div>
            <div class="panel-header-right" ref="rightPanelHeaderRightRef">
              <responsive-button-group :buttons="rightPanelButtons" :min-visible-buttons="2" :parent-container-ref="$refs.rightPanelHeaderRightRef" />
            </div>
            <input type="file" ref="rightFileInput" accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt" @change="handleRightFileUpload" style="display: none;" />
          </div>
          <textarea id="new-code-input" v-model="newCode" placeholder="输入新代码..."></textarea>
        </div>
      </div>

      <div v-show="activeTab === 'diff'" class="diff-section-full">
        <div class="diff-output" id="diffOutput">
          <code-diff
            v-if="oldCode || newCode"
            :old-string="oldCode"
            :new-string="newCode"
            :language="selectedLanguage"
            :output-format="outputFormat"
            :theme="theme"
            :context="context"
            :diff-style="diffStyle"
            :max-height="diffMaxHeight"
            @diff="handleDiff"
          >
            <template #stat="{ stat }">
              <div class="custom-stat">
                <div class="stat-item">
                  <span class="stat-icon" :class="{ 'has-changes': stat.additionsNum > 0 || stat.deletionsNum > 0 }">
                        {{ stat.additionsNum > 0 || stat.deletionsNum > 0 ? '📊' : '✅' }}
                      </span>
                  <span class="stat-text">
                        {{ stat.additionsNum > 0 || stat.deletionsNum > 0 ? '有差异' : '无差异' }}
                      </span>
                </div>
                <div class="stat-item" v-if="stat.additionsNum > 0 || stat.deletionsNum > 0">
                  <span class="stat-add">+{{ stat.additionsNum }}</span>
                  <span class="stat-del">-{{ stat.deletionsNum }}</span>
                </div>
              </div>
            </template>
          </code-diff>
          <div v-else class="empty-state">
            <div class="empty-icon">📋</div>
            <div class="empty-text">请输入代码以开始对比</div>
          </div>
        </div>
      </div>
    </div>

    <toast-container ref="toastContainer" />
  </div>
</template>

<script>
import { CodeDiff } from 'v-code-diff';
import ToastContainer from '../../components/ToastContainer.vue';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup.vue';

export default {
  name: 'CodeDiffApp',
  components: {
    CodeDiff,
    ToastContainer,
    ResponsiveButtonGroup
  },
  data() {
    return {
      activeTab: 'input',
      oldCode: '',
      newCode: '',
      selectedLanguage: 'json',
      outputFormat: 'side-by-side',
      theme: 'light',
      context: 10,
      diffStyle: 'word',
      showSampleMenu: false,
      showLanguageMenu: false,
      diffStat: null,
      hasDiff: false,
      lastUpdateTime: '',
      diffMaxHeight: '600px',
      currentDiffIndex: 0,
      totalDiffs: 0,
      leftPanelHeaderRightRef: null,
      rightPanelHeaderRightRef: null,
      leftPanelButtons: [
        {
          id: 'format',
          icon: '✨',
          label: '格式化',
          title: '格式化',
          action: this.formatLeftCode
        },
        {
          id: 'copy',
          icon: '📋',
          label: '复制',
          title: '复制',
          action: this.copyLeftCode
        },
        {
          id: 'paste',
          icon: '📋',
          label: '粘贴',
          title: '粘贴',
          action: this.pasteToLeft
        },
        {
          id: 'clear',
          icon: '🗑️',
          label: '清空',
          title: '清空',
          action: this.clearLeftCode
        },
        {
          id: 'load',
          icon: '📁',
          label: '加载文件',
          title: '加载文件',
          action: this.loadLeftFile
        }
      ],
      rightPanelButtons: [
        {
          id: 'format',
          icon: '✨',
          label: '格式化',
          title: '格式化',
          action: this.formatRightCode
        },
        {
          id: 'copy',
          icon: '📋',
          label: '复制',
          title: '复制',
          action: this.copyRightCode
        },
        {
          id: 'paste',
          icon: '📋',
          label: '粘贴',
          title: '粘贴',
          action: this.pasteToRight
        },
        {
          id: 'clear',
          icon: '🗑️',
          label: '清空',
          title: '清空',
          action: this.clearRightCode
        },
        {
          id: 'load',
          icon: '📁',
          label: '加载文件',
          title: '加载文件',
          action: this.loadRightFile
        }
      ]
    };
  },
  computed: {
    languageDisplay() {
      const languageMap = {
        'json': 'JSON',
        'javascript': 'JavaScript',
        'typescript': 'TypeScript',
        'python': 'Python',
        'java': 'Java',
        'yaml': 'YAML',
        'xml': 'XML',
        'plaintext': '纯文本'
      };
      return languageMap[this.selectedLanguage] || this.selectedLanguage;
    }
  },
  watch: {
    oldCode: {
      handler() {
        this.updateLastUpdateTime();
      },
      debounce: 300
    },
    newCode: {
      handler() {
        this.updateLastUpdateTime();
      },
      debounce: 300
    },
    activeTab: {
      handler() {
        if (this.activeTab === 'diff') {
          this.$nextTick(() => {
            this.updateDiffMaxHeight();
          });
        }
      }
    }
  },
  mounted() {
    this.loadTheme();
    this.loadSettings();
    this.setupEventListeners();
    this.loadUrlData();
    this.updateDiffMaxHeight();
    window.addEventListener('resize', this.updateDiffMaxHeight);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.updateDiffMaxHeight);
  },
  methods: {
    loadTheme() {
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get('theme', (result) => {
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
    updateThemeUI() {
      if (this.theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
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
    loadSettings() {
      try {
        const savedSettings = localStorage.getItem('codeDiffSettings');
        if (savedSettings) {
          const parsed = JSON.parse(savedSettings);
          this.selectedLanguage = parsed.selectedLanguage || 'json';
          this.outputFormat = parsed.outputFormat || 'side-by-side';
          this.theme = parsed.theme || 'light';
          this.updateThemeUI();
        }
      } catch (error) {
        console.warn('加载设置失败:', error);
      }
    },
    saveSettings() {
      try {
        localStorage.setItem('codeDiffSettings', JSON.stringify({
          selectedLanguage: this.selectedLanguage,
          outputFormat: this.outputFormat,
          theme: this.theme
        }));
      } catch (error) {
        console.warn('保存设置失败:', error);
      }
    },
    setupEventListeners() {
      document.addEventListener('click', (e) => {
        if (!this.$refs.sampleMenu?.contains(e.target) && 
            !e.target.closest('.sample-btn-wrapper')) {
          this.showSampleMenu = false;
        }
        if (!this.$refs.languageMenu?.contains(e.target) && 
            !e.target.closest('.sample-btn-wrapper')) {
          this.showLanguageMenu = false;
        }
      });
    },
    loadUrlData() {
      const urlParams = new URLSearchParams(window.location.search);
      const oldParam = urlParams.get('old');
      const newParam = urlParams.get('new');
      if (oldParam) {
        try {
          this.oldCode = decodeURIComponent(oldParam);
        } catch (e) {
          this.showError('无法解析URL参数中的旧代码');
        }
      }
      if (newParam) {
        try {
          this.newCode = decodeURIComponent(newParam);
        } catch (e) {
          this.showError('无法解析URL参数中的新代码');
        }
      }
    },
    toggleSampleMenu() {
      this.showSampleMenu = !this.showSampleMenu;
    },
    toggleLanguageMenu() {
      this.showLanguageMenu = !this.showLanguageMenu;
    },
    toggleOutputFormat() {
      this.outputFormat = this.outputFormat === 'side-by-side' ? 'line-by-line' : 'side-by-side';
      this.saveSettings();
    },
    selectLanguage(language) {
      this.selectedLanguage = language;
      this.showLanguageMenu = false;
      this.saveSettings();
    },
    handleDiff(result) {
      const stat = result.stat;
      this.diffStat = stat;
      const hasChanges = stat.additionsNum > 0 || stat.deletionsNum > 0;
      this.hasDiff = hasChanges;
      this.currentDiffIndex = 0;
      this.totalDiffs = stat.additionsNum + stat.deletionsNum;
    },
    loadSampleData(type) {
      const sampleData = this.generateSampleData(type);
      if (sampleData) {
        this.oldCode = sampleData.old;
        this.newCode = sampleData.new;
        this.showSampleMenu = false;
        this.showSuccess('示例数据已加载!');
      }
    },
    generateSampleData(type) {
      switch (type) {
        case 'simple-json':
          return {
            old: JSON.stringify({
              name: 'John',
              age: 30,
              city: 'New York'
            }, null, 2),
            new: JSON.stringify({
              name: 'John',
              age: 31,
              city: 'Los Angeles',
              country: 'USA'
            }, null, 2)
          };
        case 'complex-json':
          return {
            old: JSON.stringify({
              users: [
                { id: 1, name: 'Alice', role: 'admin' },
                { id: 2, name: 'Bob', role: 'user' }
              ],
              settings: {
                theme: 'light',
                notifications: true
              }
            }, null, 2),
            new: JSON.stringify({
              users: [
                { id: 1, name: 'Alice', role: 'super-admin' },
                { id: 2, name: 'Bob', role: 'user' },
                { id: 3, name: 'Charlie', role: 'user' }
              ],
              settings: {
                theme: 'dark',
                notifications: true,
                language: 'en'
              }
            }, null, 2)
          };
        case 'javascript':
          return {
            old: `function greet(name) {
  return 'Hello, ' + name;
}

const user = 'Alice';
console.log(greet(user));`,
            new: `function greet(name, greeting = 'Hello') {
  return greeting + ', ' + name;
}

const user = 'Bob';
console.log(greet(user, 'Hi'));`
          };
        default:
          return null;
      }
    },
    formatLeftCode() {
      if (this.selectedLanguage === 'json') {
        this.formatJson('left');
      } else {
        this.showSuccess('格式化功能仅支持 JSON');
      }
    },
    formatRightCode() {
      if (this.selectedLanguage === 'json') {
        this.formatJson('right');
      } else {
        this.showSuccess('格式化功能仅支持 JSON');
      }
    },
    formatJson(side) {
      const code = side === 'left' ? this.oldCode : this.newCode;
      try {
        const trimmed = code.trim();
        if (!trimmed) {
          this.showError('没有可格式化的内容');
          return;
        }
        const parsed = JSON.parse(trimmed);
        const formatted = JSON.stringify(parsed, null, 2);
        if (side === 'left') {
          this.oldCode = formatted;
        } else {
          this.newCode = formatted;
        }
        this.showSuccess('JSON 格式化成功!');
      } catch (e) {
        this.showError('JSON 格式错误：' + e.message);
      }
    },
    copyLeftCode() {
      this.copyToClipboard(this.oldCode);
    },
    copyRightCode() {
      this.copyToClipboard(this.newCode);
    },
    async copyToClipboard(text) {
      try {
        if (!text) {
          this.showError('没有可复制的内容');
          return;
        }
        await navigator.clipboard.writeText(text);
        this.showSuccess('复制成功!');
      } catch (error) {
        this.showError('复制失败，请手动复制');
      }
    },
    async pasteToLeft() {
      try {
        const text = await navigator.clipboard.readText();
        this.oldCode = text;
        this.showSuccess('粘贴成功!');
      } catch (error) {
        this.showError('粘贴失败，请手动粘贴');
      }
    },
    async pasteToRight() {
      try {
        const text = await navigator.clipboard.readText();
        this.newCode = text;
        this.showSuccess('粘贴成功!');
      } catch (error) {
        this.showError('粘贴失败，请手动粘贴');
      }
    },
    clearLeftCode() {
      this.oldCode = '';
    },
    clearRightCode() {
      this.newCode = '';
    },
    loadLeftFile() {
      this.$refs.leftFileInput.click();
    },
    loadRightFile() {
      this.$refs.rightFileInput.click();
    },
    handleLeftFileUpload(event) {
      this.handleFileUpload(event, 'left');
    },
    handleRightFileUpload(event) {
      this.handleFileUpload(event, 'right');
    },
    handleFileUpload(event, side) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        if (side === 'left') {
          this.oldCode = e.target.result;
        } else {
          this.newCode = e.target.result;
        }
        this.showSuccess('文件加载成功!');
      };
      reader.onerror = () => {
        this.showError('文件读取失败');
      };
      reader.readAsText(file);
    },
    updateLastUpdateTime() {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      this.lastUpdateTime = `${hours}:${minutes}:${seconds}`;
    },
    previousDiff() {
      const diffBlocks = document.querySelectorAll('.d2h-file-diff-d2h-wrapper');
      if (diffBlocks.length === 0) return;
      
      const currentBlock = diffBlocks[this.currentDiffIndex];
      const changeLines = currentBlock.querySelectorAll('.d2h-file-diff-d2h-change-line');
      
      if (changeLines.length === 0) return;
      
      const currentLine = changeLines[this.currentDiffIndex % changeLines.length];
      if (currentLine) {
        currentLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.currentDiffIndex = Math.max(0, this.currentDiffIndex - 1);
      }
    },
    nextDiff() {
      const diffBlocks = document.querySelectorAll('.d2h-file-diff-d2h-wrapper');
      if (diffBlocks.length === 0) return;
      
      const currentBlock = diffBlocks[Math.floor(this.currentDiffIndex / 100)];
      const changeLines = currentBlock.querySelectorAll('.d2h-file-diff-d2h-change-line');
      
      if (changeLines.length === 0) return;
      
      const nextIndex = (this.currentDiffIndex + 1) % changeLines.length;
      const nextLine = changeLines[nextIndex];
      if (nextLine) {
        nextLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.currentDiffIndex = nextIndex;
      }
    },
    updateDiffMaxHeight() {
      this.$nextTick(() => {
        const diffSection = document.querySelector('.diff-section-full');
        if (diffSection) {
          const headerHeight = 50;
          const availableHeight = diffSection.clientHeight - headerHeight;
          this.diffMaxHeight = Math.max(availableHeight, 200) + 'px';
        }
      });
    },
    showError(message) {
      this.$refs.toastContainer?.showToast(message, 'error');
    },
    showSuccess(message) {
      this.$refs.toastContainer?.showToast(message, 'success');
    }
  }
};
</script>

<style scoped>
</style>
