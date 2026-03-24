<template>
  <!-- Code Diff 容器 -->
  <div class="code-diff-container">
    <!-- 头部区域：标题和操作按钮 -->
    <div class="header">
      <div class="title-section">
        <span class="logo-icon">⚡</span>
        <div class="title-text">
          <div class="title-main">Code Diff</div>
          <div class="title-sub">代码对比 · 语法高亮 · 多语言支持</div>
        </div>
      </div>
      <!-- 操作按钮组 -->
      <div class="actions">
        <div class="btn-group">
          <!-- 切换视图按钮 -->
          <button class="btn" @click="activeTab = activeTab === 'input' ? 'diff' : 'input'" title="切换视图">
            {{ activeTab === 'input' ? '🔍 对比' : '📝 输入' }}
          </button>
          <!-- 语言选择按钮 -->
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleLanguageMenu">
              🌐 {{ languageDisplay }}
            </button>
            <!-- 语言菜单 -->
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
          <!-- 输出格式切换按钮 -->
          <button class="btn" @click="toggleOutputFormat" title="切换显示模式">
            {{ outputFormat === 'side-by-side' ? '📊 并排' : '📝 逐行' }}
          </button>
        </div>
        <div class="btn-group">
          <!-- 示例数据按钮 -->
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleSampleMenu">
              📄 示例数据
            </button>
            <!-- 示例数据菜单 -->
            <div class="sample-menu" v-show="showSampleMenu" ref="sampleMenu">
              <div class="sample-menu-header">选择示例数据</div>
              <div class="sample-menu-item" @click="loadSampleData('simple-json')">简单 JSON 对比</div>
              <div class="sample-menu-item" @click="loadSampleData('complex-json')">复杂 JSON 对比</div>
              <div class="sample-menu-item" @click="loadSampleData('javascript')">JavaScript 代码对比</div>
            </div>
          </div>
        </div>
        <div class="btn-group">
          <!-- 主题切换按钮 -->
          <button class="btn" @click="toggleTheme">
            <span v-if="theme === 'dark'">☀️ 亮色</span>
            <span v-else>🌙 深色</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 状态栏：显示当前状态 -->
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

    <!-- 内容区域：输入和对比 -->
    <div class="content-area">
      <!-- 输入视图：左右代码输入 -->
      <div v-show="activeTab === 'input'" class="split-view" id="splitView">
        <!-- 左侧面板：旧代码 -->
        <div class="panel" id="leftPanel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 旧代码
            </div>
            <div class="panel-header-right" ref="leftPanelHeaderRightRef">
              <responsive-button-group :buttons="leftPanelButtons" :min-visible-buttons="2" :parent-container-ref="leftPanelHeaderRightRef" />
            </div>
            <input type="file" ref="leftFileInput" accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt" @change="handleLeftFileUpload" style="display: none;" />
          </div>
          <textarea id="old-code-input" v-model="oldCode" placeholder="输入旧代码..."></textarea>
        </div>
        <!-- 右侧面板：新代码 -->
        <div class="panel" id="rightPanel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 新代码
            </div>
            <div class="panel-header-right" ref="rightPanelHeaderRightRef">
              <responsive-button-group :buttons="rightPanelButtons" :min-visible-buttons="2" :parent-container-ref="rightPanelHeaderRightRef" />
            </div>
            <input type="file" ref="rightFileInput" accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt" @change="handleRightFileUpload" style="display: none;" />
          </div>
          <textarea id="new-code-input" v-model="newCode" placeholder="输入新代码..."></textarea>
        </div>
      </div>

      <!-- 对比视图：显示差异结果 -->
      <div v-show="activeTab === 'diff'" class="diff-section-full">
        <div class="diff-output" id="diffOutput">
          <!-- Code Diff 组件 -->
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
            <!-- 自定义统计信息插槽 -->
            <template #stat="{ stat }">
              <div class="custom-stat">
                <div class="stat-item">
                  <span class="stat-icon" :class="{ 'has-changes': (stat as any).additionsNum > 0 || (stat as any).deletionsNum > 0 }">
                        {{ (stat as any).additionsNum > 0 || (stat as any).deletionsNum > 0 ? '📊' : '✅' }}
                      </span>
                  <span class="stat-text">
                        {{ (stat as any).additionsNum > 0 || (stat as any).deletionsNum > 0 ? '有差异' : '无差异' }}
                      </span>
                </div>
                <div class="stat-item" v-if="(stat as any).additionsNum > 0 || (stat as any).deletionsNum > 0">
                  <span class="stat-add">+{{ (stat as any).additionsNum }}</span>
                  <span class="stat-del">-{{ (stat as any).deletionsNum }}</span>
                </div>
              </div>
            </template>
          </code-diff>
          <!-- 空状态：提示用户输入代码 -->
          <div v-else class="empty-state">
            <div class="empty-icon">📋</div>
            <div class="empty-text">请输入代码以开始对比</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast 容器 -->
    <toast-container ref="toastContainer" />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, useTemplateRef } from 'vue';
import { CodeDiff } from 'v-code-diff';
import type { DiffResult } from 'v-code-diff';
import ToastContainer from '../../components/ToastContainer/index.vue';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup/index.vue';
import type { ButtonConfig } from '../../components/ResponsiveButtonGroup/types';

/**
 * 语言类型枚举
 * 定义支持的语言类型
 */
type LanguageType = 'json' | 'javascript' | 'typescript' | 'python' | 'java' | 'yaml' | 'xml' | 'plaintext';

/**
 * 输出格式类型枚举
 * 定义的输出格式类型
 */
type OutputFormatType = 'side-by-side' | 'line-by-line';

/**
 * 活动标签页类型枚举
 * 定义活动标签页类型
 */
type ActiveTabType = 'input' | 'diff';

/**
 * 示例数据类型接口
 * 定义示例数据的结构
 */
interface SampleData {
  /**
   * 旧代码
   */
  old: string;
  /**
   * 新代码
   */
  new: string;
}

// ====================================
// 响应式状态
// ====================================

/**
 * 活动标签页
 * @type {Ref<ActiveTabType>}
 */
const activeTab = ref<ActiveTabType>('input');

/**
 * 旧代码内容
 * @type {Ref<string>}
 */
const oldCode = ref<string>('');

/**
 * 新代码内容
 * @type {Ref<string>}
 */
const newCode = ref<string>('');

/**
 * 选中的语言
 * @type {Ref<LanguageType>}
 */
const selectedLanguage = ref<LanguageType>('json');

/**
 * 输出格式
 * @type {Ref<OutputFormatType>}
 */
const outputFormat = ref<OutputFormatType>('side-by-side');

/**
 * 当前主题
 * @type {Ref<'light' | 'dark'>}
 */
const theme = ref<'light' | 'dark'>('light');

/**
 * 对比上下文行数
 * @type {Ref<number>}
 */
const context = ref<number>(10);

/**
 * 对比样式
 * @type {Ref<'word' | 'char'>}
 */
const diffStyle = ref<'word' | 'char'>('word');

/**
 * 是否显示示例数据菜单
 * @type {Ref<boolean>}
 */
const showSampleMenu = ref<boolean>(false);

/**
 * 示例数据菜单引用
 * @type {Ref<HTMLElement | null>}
 */
const sampleMenu = ref<HTMLElement | null>(null);

/**
 * 是否显示语言菜单
 * @type {Ref<boolean>}
 */
const showLanguageMenu = ref<boolean>(false);

/**
 * 语言菜单引用
 * @type {Ref<HTMLElement | null>}
 */
const languageMenu = ref<HTMLElement | null>(null);

/**
 * 最后更新时间
 * @type {Ref<string>}
 */
const lastUpdateTime = ref<string>('');

/**
 * Diff 最大高度
 * @type {Ref<string>}
 */
const diffMaxHeight = ref<string>('600px');

/**
 * 左侧面板头部右侧引用
 * @type {Ref<HTMLElement | null>}
 */
const leftPanelHeaderRightRef = ref<HTMLElement | null>(null);

/**
 * 右侧面板头部右侧引用
 * @type {Ref<HTMLElement | null>}
 */
const rightPanelHeaderRightRef = ref<HTMLElement | null>(null);

/**
 * 左侧文件输入引用
 * @type {Ref<HTMLInputElement | null>}
 */
const leftFileInput = ref<HTMLInputElement | null>(null);

/**
 * 右侧文件输入引用
 * @type {Ref<HTMLInputElement | null>}
 */
const rightFileInput = ref<HTMLInputElement | null>(null);

/**
 * Toast 容器引用
 */
const toastContainer = useTemplateRef<InstanceType<typeof ToastContainer>>('toastContainer');

// ====================================
// 左侧面板按钮配置
// ====================================

/**
 * 左侧面板按钮列表
 * @type {ComputedRef<ButtonConfig[]>}
 */
const leftPanelButtons = computed<ButtonConfig[]>(() => [
  {
    id: 'format',
    icon: '✨',
    label: '格式化',
    title: '格式化',
    action: formatLeftCode
  },
  {
    id: 'copy',
    icon: '📋',
    label: '复制',
    title: '复制',
    action: copyLeftCode
  },
  {
    id: 'paste',
    icon: '📋',
    label: '粘贴',
    title: '粘贴',
    action: pasteToLeft
  },
  {
    id: 'clear',
    icon: '🗑️',
    label: '清空',
    title: '清空',
    action: clearLeftCode
  },
  {
    id: 'load',
    icon: '📁',
    label: '加载文件',
    title: '加载文件',
    action: loadLeftFile
  }
]);

// ====================================
// 右侧面板按钮配置
// ====================================

/**
 * 右侧面板按钮列表
 * @type {ComputedRef<ButtonConfig[]>}
 */
const rightPanelButtons = computed<ButtonConfig[]>(() => [
  {
    id: 'format',
    icon: '✨',
    label: '格式化',
    title: '格式化',
    action: formatRightCode
  },
  {
    id: 'copy',
    icon: '📋',
    label: '复制',
    title: '复制',
    action: copyRightCode
  },
  {
    id: 'paste',
    icon: '📋',
    label: '粘贴',
    title: '粘贴',
    action: pasteToRight
  },
  {
    id: 'clear',
    icon: '🗑️',
    label: '清空',
    title: '清空',
    action: clearRightCode
  },
  {
    id: 'load',
    icon: '📁',
    label: '加载文件',
    title: '加载文件',
    action: loadRightFile
  }
]);

// ====================================
// 计算属性
// ====================================

/**
 * 语言显示名称
 * @description 根据选中的语言返回显示名称
 * @type {ComputedRef<string>}
 */
const languageDisplay = computed<string>(() => {
  const languageMap: Record<LanguageType, string> = {
    'json': 'JSON',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'python': 'Python',
    'java': 'Java',
    'yaml': 'YAML',
    'xml': 'XML',
    'plaintext': '纯文本'
  };
  return languageMap[selectedLanguage.value] || selectedLanguage.value;
});

// ====================================
// 监听器
// ====================================

/**
 * 监听旧代码变化
 * @description 旧代码变化时更新最后更新时间
 */
watch(oldCode, () => {
  updateLastUpdateTime();
});

/**
 * 监听新代码变化
 * @description 新代码变化时更新最后更新时间
 */
watch(newCode, () => {
  updateLastUpdateTime();
});

/**
 * 监听活动标签页变化
 * @description 切换到对比视图时更新 Diff 最大高度
 */
watch(activeTab, (newVal) => {
  if (newVal === 'diff') {
    nextTick(() => {
      updateDiffMaxHeight();
    });
  }
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后初始化
 * @description 加载主题、设置、事件监听器、URL 数据和 Diff 高度
 */
onMounted(() => {
  loadTheme();
  loadSettings();
  setupEventListeners();
  loadUrlData();
  updateDiffMaxHeight();
  window.addEventListener('resize', updateDiffMaxHeight);
});

/**
 * 组件卸载前清理
 * @description 移除窗口 resize 事件监听器
 */
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateDiffMaxHeight);
});

// ====================================
// 主题相关方法
// ====================================

/**
 * 加载主题
 * @description 从 Chrome 存储或 localStorage 加载主题设置
 */
const loadTheme = (): void => {
  try {
    if (chrome && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get('theme', (result) => {
        const themeValue = (result && typeof result === 'object' && 'theme' in result) ? result.theme : null;
        theme.value = (themeValue === 'light' || themeValue === 'dark') ? themeValue : 'light';
        updateThemeUI();
      });
    } else {
      const savedTheme = localStorage.getItem('theme');
      theme.value = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'light';
      updateThemeUI();
    }
  } catch (error) {
    console.error('加载主题失败:', error);
    theme.value = 'light';
    updateThemeUI();
  }
};

/**
 * 更新 UI 主题样式
 * @description 根据当前主题状态，为 document.body 添加或移除 'dark' 类
 */
const updateThemeUI = (): void => {
  if (theme.value === 'dark') {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
  }
};

/**
 * 切换主题
 * @description 在亮色和深色主题之间切换，并保存到存储
 */
const toggleTheme = (): void => {
  const newTheme = theme.value === 'light' ? 'dark' : 'light';
  try {
    if (chrome && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set({ 'theme': newTheme }, () => {
        theme.value = newTheme;
        updateThemeUI();
      });
    } else {
      localStorage.setItem('theme', newTheme);
      theme.value = newTheme;
      updateThemeUI();
    }
  } catch (error) {
    theme.value = newTheme;
    updateThemeUI();
  }
};

// ====================================
// 设置相关方法
// ====================================

/**
 * 加载设置
 * @description 从 localStorage 加载代码对比设置
 */
const loadSettings = (): void => {
  try {
    const savedSettings = localStorage.getItem('codeDiffSettings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      selectedLanguage.value = parsed.selectedLanguage || 'json';
      outputFormat.value = parsed.outputFormat || 'side-by-side';
      theme.value = parsed.theme || 'light';
      updateThemeUI();
    }
  } catch (error) {
    console.warn('加载设置失败:', error);
  }
};

/**
 * 保存设置
 * @description 将当前设置保存到 localStorage
 */
const saveSettings = (): void => {
  try {
    localStorage.setItem('codeDiffSettings', JSON.stringify({
      selectedLanguage: selectedLanguage.value,
      outputFormat: outputFormat.value,
      theme: theme.value
    }));
  } catch (error) {
    console.warn('保存设置失败:', error);
  }
};

// ====================================
// 事件监听方法
// ====================================

/**
 * 设置事件监听器
 * @description 监听全局点击事件，关闭菜单
 */
const setupEventListeners = (): void => {
  document.addEventListener('click', (e: Event) => {
    const target = e.target as Node;
    if (showSampleMenu.value && sampleMenu.value && !sampleMenu.value.contains(target) && 
        !(e.target as Element).closest('.sample-btn-wrapper')) {
      showSampleMenu.value = false;
    }
    if (showLanguageMenu.value && languageMenu.value && !languageMenu.value.contains(target) && 
        !(e.target as Element).closest('.sample-btn-wrapper')) {
      showLanguageMenu.value = false;
    }
  });
};

// ====================================
// URL 数据加载方法
// ====================================

/**
 * 加载 URL 数据
 * @description 从 URL 参数中加载旧代码和新代码
 */
const loadUrlData = (): void => {
  const urlParams = new URLSearchParams(window.location.search);
  const oldParam = urlParams.get('old');
  const newParam = urlParams.get('new');
  if (oldParam) {
    try {
      oldCode.value = decodeURIComponent(oldParam);
    } catch (e) {
      showError('无法解析URL参数中的旧代码');
    }
  }
  if (newParam) {
    try {
      newCode.value = decodeURIComponent(newParam);
    } catch (e) {
      showError('无法解析URL参数中的新代码');
    }
  }
};

// ====================================
// 菜单操作方法
// ====================================

/**
 * 切换示例数据菜单
 * @description 切换示例数据菜单的显示/隐藏状态
 */
const toggleSampleMenu = (): void => {
  showSampleMenu.value = !showSampleMenu.value;
};

/**
 * 切换语言菜单
 * @description 切换语言菜单的显示/隐藏状态
 */
const toggleLanguageMenu = (): void => {
  showLanguageMenu.value = !showLanguageMenu.value;
};

/**
 * 切换输出格式
 * @description 在并排和逐行格式之间切换
 */
const toggleOutputFormat = (): void => {
  outputFormat.value = outputFormat.value === 'side-by-side' ? 'line-by-line' : 'side-by-side';
  saveSettings();
};

/**
 * 选择语言
 * @description 选择指定的语言并关闭菜单
 * @param {LanguageType} language - 要选择的语言类型
 */
const selectLanguage = (language: LanguageType): void => {
  selectedLanguage.value = language;
  showLanguageMenu.value = false;
  saveSettings();
};

// ====================================
// Diff 处理方法
// ====================================

/**
 * 处理 Diff 结果
 * @description 处理代码对比的结果统计
 * @param {any} result - Diff 结果对象
 */
/**
 * 处理 diff 结果
 * @param {DiffResult} result - diff 结果
 */
const handleDiff = (result: DiffResult): void => {
  if (result && result.stat) {
    const stat = result.stat;
  }
};

// ====================================
// 示例数据方法
// ====================================

/**
 * 加载示例数据
 * @description 加载指定类型的示例数据并填充到输入框
 * @param {string} type - 示例数据类型
 */
const loadSampleData = (type: string): void => {
  const sampleData = generateSampleData(type);
  if (sampleData) {
    oldCode.value = sampleData.old;
    newCode.value = sampleData.new;
    showSampleMenu.value = false;
    showSuccess('示例数据已加载!');
  }
};

/**
 * 生成示例数据
 * @description 根据类型生成示例数据
 * @param {string} type - 示例数据类型
 * @returns {SampleData | null} 示例数据对象
 */
const generateSampleData = (type: string): SampleData | null => {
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
};

// ====================================
// 格式化方法
// ====================================

/**
 * 格式化左侧代码
 * @description 格式化左侧的 JSON 代码
 */
const formatLeftCode = (): void => {
  if (selectedLanguage.value === 'json') {
    formatJson('left');
  } else {
    showSuccess('格式化功能仅支持 JSON');
  }
};

/**
 * 格式化右侧代码
 * @description 格式化右侧的 JSON 代码
 */
const formatRightCode = (): void => {
  if (selectedLanguage.value === 'json') {
    formatJson('right');
  } else {
    showSuccess('格式化功能仅支持 JSON');
  }
};

/**
 * 格式化 JSON
 * @description 格式化指定侧的 JSON 代码
 * @param {'left' | 'right'} side - 要格式化的一侧
 */
const formatJson = (side: 'left' | 'right'): void => {
  const code = side === 'left' ? oldCode.value : newCode.value;
  try {
    const trimmed = code.trim();
    if (!trimmed) {
      showError('没有可格式化的内容');
      return;
    }
    const parsed = JSON.parse(trimmed);
    const formatted = JSON.stringify(parsed, null, 2);
    if (side === 'left') {
      oldCode.value = formatted;
    } else {
      newCode.value = formatted;
    }
    showSuccess('JSON 格式化成功!');
  } catch (e) {
    showError('JSON 格式错误：' + (e as Error).message);
  }
};

// ====================================
// 剪贴板方法
// ====================================

/**
 * 复制左侧代码
 * @description 将左侧代码复制到剪贴板
 */
const copyLeftCode = (): void => {
  copyToClipboard(oldCode.value);
};

/**
 * 复制右侧代码
 * @description 将右侧代码复制到剪贴板
 */
const copyRightCode = (): void => {
  copyToClipboard(newCode.value);
};

/**
 * 复制到剪贴板
 * @description 将文本复制到剪贴板
 * @param {string} text - 要复制的文本
 */
const copyToClipboard = async (text: string): Promise<void> => {
  try {
    if (!text) {
      showError('没有可复制的内容');
      return;
    }
    await navigator.clipboard.writeText(text);
    showSuccess('复制成功!');
  } catch (error) {
    showError('复制失败，请手动复制');
  }
};

/**
 * 粘贴到左侧
 * @description 从剪贴板读取文本并填充到左侧输入框
 */
const pasteToLeft = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    oldCode.value = text;
    showSuccess('粘贴成功!');
  } catch (error) {
    showError('粘贴失败，请手动粘贴');
  }
};

/**
 * 粘贴到右侧
 * @description 从剪贴板读取文本并填充到右侧输入框
 */
const pasteToRight = async (): Promise<void> => {
  try {
    const text = await navigator.clipboard.readText();
    newCode.value = text;
    showSuccess('粘贴成功!');
  } catch (error) {
    showError('粘贴失败，请手动粘贴');
  }
};

// ====================================
// 清空方法
// ====================================

/**
 * 清空左侧代码
 * @description 清空左侧输入框
 */
const clearLeftCode = (): void => {
  oldCode.value = '';
};

/**
 * 清空右侧代码
 * @description 清空右侧输入框
 */
const clearRightCode = (): void => {
  newCode.value = '';
};

// ====================================
// 文件加载方法
// ====================================

/**
 * 加载左侧文件
 * @description 触发左侧文件输入点击
 */
const loadLeftFile = (): void => {
  leftFileInput.value?.click();
};

/**
 * 加载右侧文件
 * @description 触发右侧文件输入点击
 */
const loadRightFile = (): void => {
  rightFileInput.value?.click();
};

/**
 * 处理左侧文件上传
 * @description 读取上传的文件并填充到左侧输入框
 * @param {Event} event - 文件上传事件
 */
const handleLeftFileUpload = (event: Event): void => {
  handleFileUpload(event, 'left');
};

/**
 * 处理右侧文件上传
 * @description 读取上传的文件并填充到右侧输入框
 * @param {Event} event - 文件上传事件
 */
const handleRightFileUpload = (event: Event): void => {
  handleFileUpload(event, 'right');
};

/**
 * 处理文件上传
 * @description 读取上传的文件并填充到指定侧的输入框
 * @param {Event} event - 文件上传事件
 * @param {'left' | 'right'} side - 要填充的一侧
 */
const handleFileUpload = (event: Event, side: 'left' | 'right'): void => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>) => {
    const result = e.target?.result as string;
    if (side === 'left') {
      oldCode.value = result;
    } else {
      newCode.value = result;
    }
    showSuccess('文件加载成功!');
  };
  reader.onerror = () => {
    showError('文件读取失败');
  };
  reader.readAsText(file);
};

// ====================================
// 更新方法
// ====================================

/**
 * 更新最后更新时间
 * @description 更新最后更新时间为当前时间
 */
const updateLastUpdateTime = (): void => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  lastUpdateTime.value = `${hours}:${minutes}:${seconds}`;
};

/**
 * 更新 Diff 最大高度
 * @description 根据可用空间计算并更新 Diff 区域的最大高度
 */
const updateDiffMaxHeight = (): void => {
  nextTick(() => {
    const diffSection = document.querySelector('.diff-section-full');
    if (diffSection) {
      const headerHeight = 50;
      const availableHeight = diffSection.clientHeight - headerHeight;
      diffMaxHeight.value = Math.max(availableHeight, 200) + 'px';
    }
  });
};

// ====================================
// Toast 方法
// ====================================

/**
 * 显示错误消息
 * @description 显示错误类型的 Toast
 * @param {string} message - 错误消息
 */
const showError = (message: string): void => {
  console.log(toastContainer.value);
  toastContainer.value?.showToast(message, 'error');
};

/**
 * 显示成功消息
 * @description 显示成功类型的 Toast
 * @param {string} message - 成功消息
 */
const showSuccess = (message: string): void => {
  console.log(toastContainer);
  toastContainer.value?.showToast(message, 'success');
};
</script>

<style lang="scss" scoped>
</style>
