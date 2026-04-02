<template>
  <!-- Code Diff 容器 -->
  <div class="code-diff-container">
    <!-- 头部区域：标题和操作按钮 -->
    <div class="header">
      <div class="title-section">
        <div class="logo-icon-sm" />
        <div class="title-text">
          <div class="title-main">
            Code Diff
            <span class="version-badge">v{{ metadata.version }}</span>
          </div>
          <div class="title-sub">
            代码对比 · 语法高亮 · 多语言支持
          </div>
        </div>
      </div>
      <!-- 操作按钮组 -->
      <div class="actions">
        <div class="btn-group">
          <!-- 切换视图按钮 -->
          <button class="btn" title="切换视图" @click="activeTab = activeTab === 'input' ? 'diff' : 'input'">
            {{ activeTab === 'input' ? '🔍 对比' : '📝 输入' }}
          </button>
          <!-- 语言选择按钮 -->
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleLanguageMenu">
              🌐 {{ codeDiffStore.languageDisplay }}
            </button>
            <!-- 语言菜单 -->
            <div v-show="showLanguageMenu" ref="languageMenu" class="sample-menu">
              <div class="sample-menu-header">
                选择语言
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'json' }" @click="selectLanguage('json')">
                JSON
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'javascript' }" @click="selectLanguage('javascript')">
                JavaScript
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'typescript' }" @click="selectLanguage('typescript')">
                TypeScript
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'python' }" @click="selectLanguage('python')">
                Python
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'java' }" @click="selectLanguage('java')">
                Java
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'yaml' }" @click="selectLanguage('yaml')">
                YAML
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'xml' }" @click="selectLanguage('xml')">
                XML
              </div>
              <div class="sample-menu-item" :class="{ 'active': codeDiffStore.selectedLanguage === 'plaintext' }" @click="selectLanguage('plaintext')">
                纯文本
              </div>
            </div>
          </div>
          <!-- 输出格式切换按钮 -->
          <button class="btn" title="切换显示模式" @click="toggleOutputFormat">
            {{ codeDiffStore.outputFormat === 'side-by-side' ? '📊 并排' : '📝 逐行' }}
          </button>
        </div>
        <div class="btn-group">
          <!-- 示例数据按钮 -->
          <div class="sample-btn-wrapper">
            <button class="btn" @click="toggleSampleMenu">
              📄 示例数据
            </button>
            <!-- 示例数据菜单 -->
            <div v-show="showSampleMenu" ref="sampleMenu" class="sample-menu">
              <div class="sample-menu-header">
                选择示例数据
              </div>
              <div class="sample-menu-item" @click="loadSampleData('simple-json')">
                简单 JSON 对比
              </div>
              <div class="sample-menu-item" @click="loadSampleData('complex-json')">
                复杂 JSON 对比
              </div>
              <div class="sample-menu-item" @click="loadSampleData('javascript')">
                JavaScript 代码对比
              </div>
            </div>
          </div>
        </div>
        <div class="btn-group">
          <button class="btn" title="更新日志" @click="showWhatsNew">
            📋 更新
          </button>
          <button class="btn" @click="themeStore.toggleTheme">
            <span v-if="themeStore.theme === 'dark'">☀️ 亮色</span>
            <span v-else>🌙 深色</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 状态栏：显示当前状态 -->
    <div class="status-bar">
      <div class="status-left">
        <div class="status-item">
          <span class="status-text">语言: {{ codeDiffStore.languageDisplay }}</span>
        </div>
        <div class="status-item">
          <span class="status-text">模式: {{ codeDiffStore.outputFormat === 'side-by-side' ? '并排' : '逐行' }}</span>
        </div>
      </div>
      <div class="status-right">
        <div v-if="lastUpdateTime" class="status-item" title="最后更新时间">
          <span class="status-icon">🕐</span>
          <span class="status-text">{{ lastUpdateTime }}</span>
        </div>
      </div>
    </div>

    <!-- 内容区域：输入和对比 -->
    <div class="content-area">
      <!-- 输入视图：左右代码输入 -->
      <div v-show="activeTab === 'input'" id="splitView" class="split-view">
        <!-- 左侧面板：旧代码 -->
        <div id="leftPanel" class="panel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 旧代码
            </div>
            <div ref="leftPanelHeaderRightRef" class="panel-header-right">
              <responsive-button-group :buttons="leftPanelButtons" :min-visible-buttons="2" :parent-container-ref="leftPanelHeaderRightRef" />
            </div>
            <input
              ref="leftFileInput"
              type="file"
              accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt"
              style="display: none;"
              @change="handleLeftFileUpload"
            >
          </div>
          <textarea id="old-code-input" v-model="oldCode" placeholder="输入旧代码..." />
        </div>
        <!-- 右侧面板：新代码 -->
        <div id="rightPanel" class="panel">
          <div class="panel-header">
            <div class="panel-header-left">
              <span>📝</span> 新代码
            </div>
            <div ref="rightPanelHeaderRightRef" class="panel-header-right">
              <responsive-button-group :buttons="rightPanelButtons" :min-visible-buttons="2" :parent-container-ref="rightPanelHeaderRightRef" />
            </div>
            <input
              ref="rightFileInput"
              type="file"
              accept=".json,.js,.py,.ts,.yaml,.yml,.xml,.txt"
              style="display: none;"
              @change="handleRightFileUpload"
            >
          </div>
          <textarea id="new-code-input" v-model="newCode" placeholder="输入新代码..." />
        </div>
      </div>

      <!-- 对比视图：显示差异结果 -->
      <div v-show="activeTab === 'diff'" class="diff-section-full">
        <div id="diffOutput" class="diff-output">
          <!-- Code Diff 组件 -->
          <code-diff
            v-if="oldCode || newCode"
            :old-string="oldCode"
            :new-string="newCode"
            :language="codeDiffStore.selectedLanguage"
            :output-format="codeDiffStore.outputFormat"
            :theme="themeStore.theme"
            :context="context"
            :diff-style="diffStyle"
            :max-height="diffMaxHeight"
          >
            <!-- 自定义统计信息插槽 -->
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
                <div v-if="stat.additionsNum > 0 || stat.deletionsNum > 0" class="stat-item">
                  <span class="stat-add">+{{ stat.additionsNum }}</span>
                  <span class="stat-del">-{{ stat.deletionsNum }}</span>
                </div>
              </div>
            </template>
          </code-diff>
          <!-- 空状态：提示用户输入代码 -->
          <div v-else class="empty-state">
            <div class="empty-icon">
              📋
            </div>
            <div class="empty-text">
              请输入代码以开始对比
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast 容器 -->
    <toast-container ref="toastContainer" />

    <WhatsNew ref="whatsNewRef" :tool-metadata="metadata" />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick, useTemplateRef } from 'vue';
import { CodeDiff } from 'v-code-diff';
import ToastContainer from '../../components/ToastContainer/index.vue';
import ResponsiveButtonGroup from '../../components/ResponsiveButtonGroup/index.vue';
import WhatsNew from '../../components/WhatsNew/index.vue';
import type { ButtonConfig } from '../../components/ResponsiveButtonGroup/types';
import { useThemeStore } from '../../stores/themeStore';
import { useCodeDiffStore } from '../../stores/codeDiffStore';
import type { LanguageType } from '../../stores/codeDiffStore';
import { metadata } from './metadata';

const themeStore = useThemeStore();
const codeDiffStore = useCodeDiffStore();

// ====================================
// 组件引用
// ====================================

/**
 * WhatsNew 组件引用
 */
const whatsNewRef = ref<InstanceType<typeof WhatsNew> | null>(null);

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
 * @description 设置事件监听器、URL 数据和 Diff 高度
 */
onMounted(() => {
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
    } catch {
      showError('无法解析URL参数中的旧代码');
    }
  }
  if (newParam) {
    try {
      newCode.value = decodeURIComponent(newParam);
    } catch {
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
  const newFormat = codeDiffStore.outputFormat === 'side-by-side' ? 'line-by-line' : 'side-by-side';
  codeDiffStore.setOutputFormat(newFormat);
};

/**
 * 显示更新日志弹窗
 */
const showWhatsNew = (): void => {
  whatsNewRef.value?.show();
};

/**
 * 选择语言
 * @description 选择指定的语言并关闭菜单
 * @param language - 要选择的语言类型
 */
const selectLanguage = (language: LanguageType): void => {
  codeDiffStore.setLanguage(language);
  showLanguageMenu.value = false;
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
  if (codeDiffStore.selectedLanguage === 'json') {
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
  if (codeDiffStore.selectedLanguage === 'json') {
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
  } catch {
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
  } catch {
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
  } catch {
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
