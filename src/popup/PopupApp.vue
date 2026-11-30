<template>
  <!-- Popup 弹窗容器 -->
  <div class="popup-container">
    <!-- 主题切换按钮：点击切换亮色/深色主题 -->
    <button class="btn icon-btn theme-toggle" @click="themeStore.toggleTheme">
      <!-- Emoji 图标：根据当前主题显示不同的图标 -->
      <span v-if="themeStore.theme === 'dark'">☀️</span>
      <span v-else>🌙</span>
      <!-- 按钮文字：根据当前主题显示对应的切换提示 -->
      <span>{{ themeStore.theme === 'dark' ? '亮色' : '深色' }}</span>
    </button>

    <!-- 头部区域：显示应用 logo 和标题 -->
    <div class="header">
      <div class="title-section">
        <div class="logo-icon" />
        <div class="title-text">
          <div class="title-main">
            MBOX
          </div>
          <div class="title-sub">
            开发者必备工具集
          </div>
        </div>
      </div>
    </div>

    <!-- 工具网格：展示所有可用工具 -->
    <div class="tools-grid">
      <!-- 工具卡片：遍历渲染每个工具 -->
      <div
        v-for="tool in tools"
        :key="tool.id"
        class="tool-card"
        :class="{ 'coming-soon': tool.comingSoon }"
        :title="tool.id === 'mbox-header' ? '打开侧边栏（编辑页从侧边栏「⚙ 规则编辑」进入）' : ''"
        @click="!tool.comingSoon && openTool(tool)"
      >
        <!-- 工具图标 -->
        <div class="tool-icon">
          {{ tool.icon }}
        </div>
        <!-- 工具信息：名称和描述 -->
        <div class="tool-info">
          <div class="tool-name">
            {{ tool.name }}
          </div>
          <div class="tool-desc">
            {{ tool.description }}
          </div>
        </div>
        <!-- 箭头图标：仅对可用工具显示 -->
        <div v-if="!tool.comingSoon" class="arrow">
          →
        </div>
        <!-- 敬请期待徽章：仅对未发布工具显示 -->
        <div v-if="tool.comingSoon" class="coming-soon-badge">
          敬请期待
        </div>
      </div>
    </div>

    <!-- 底部信息：提示用户操作方式 -->
    <div class="footer">
      <span class="version">v{{ version }}</span>
      <span class="separator">|</span>
      <a :href="USER_GUIDE_URL" target="_blank" rel="noopener noreferrer">
        📖 用户指南
      </a>
      <span class="separator">|</span>
      <a :href="UPDATE_URL" target="_blank" rel="noopener noreferrer">
        🔄 获取更新
      </a>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useThemeStore } from '../stores/themeStore';
import { metadata as jsonToolMeta } from '../tools/mbox-json/metadata';
import { metadata as codeDiffToolMeta } from '../tools/mbox-code-diff/metadata';
import { metadata as headerToolMeta } from '../tools/mbox-header/metadata';
import { trackEvent } from '../utils/analytics';
import { USER_GUIDE_URL, UPDATE_URL, EXTENSION_VERSION } from '../config/constants';

/**
 * Popup 组件
 *
 * Popup 弹窗主组件，显示工具列表和主题切换功能
 * 只使用 themeStore 管理主题，其他功能保持简单
 */
defineOptions({
  name: 'PopupApp'
});

// ====================================
// Store 实例
// ====================================

/**
 * 主题 Store 实例
 */
const themeStore = useThemeStore();

const version = EXTENSION_VERSION;

// ====================================
// 当前窗口
// ====================================

/**
 * 当前窗口 ID
 *
 * sidePanel.open 必须在用户手势的同一个任务里调用（await 之后手势就失效了），
 * 所以在 popup 挂载时先把 windowId 取好，点击时同步使用
 */
const currentWindowId = ref<number | null>(null);

onMounted(async () => {
  try {
    const win = await chrome.windows.getCurrent();
    currentWindowId.value = win.id ?? null;
  } catch (error) {
    console.warn('[mbox] Failed to get current window:', error);
  }
});

// ====================================
// 工具列表数据
// ====================================

/**
 * 工具配置接口
 * 定义工具卡片的数据结构
 */
interface ToolConfig {
  /**
   * 工具唯一标识
   */
  id: string;
  /**
   * 工具名称
   */
  name: string;
  /**
   * 工具图标
   */
  icon: string;
  /**
   * 工具页面路径
   */
  path: string;
  /**
   * 工具描述
   */
  description: string;
  /**
   * 是否即将发布（可选，默认 false）
   */
  comingSoon?: boolean;
}

/**
 * 工具列表配置
 * 从各工具的 metadata 中获取
 */
const tools: ToolConfig[] = [
  jsonToolMeta,
  codeDiffToolMeta,
  headerToolMeta
].map(meta => ({
  id: meta.id,
  name: meta.name,
  icon: meta.icon,
  path: meta.path,
  description: meta.description
}));

// ====================================
// 工具操作方法
// ====================================

/**
 * 打开工具
 *
 * 请求头工具的高频操作是「看状态 / 切 Profile / 启停规则组」，默认只展开侧边栏，
 * 编辑页从侧边栏的「⚙ 规则编辑」进入；侧边栏打不开时兜底打开编辑页。
 * 其他工具仍在新标签页打开。
 *
 * @param {ToolConfig} tool - 工具配置对象
 */
const openTool = (tool: ToolConfig): void => {
  trackEvent('tool', 'open', tool.id);
  if (tool.id === 'mbox-header') {
    const windowId = currentWindowId.value;
    if (windowId === null) {
      chrome.tabs.create({ url: chrome.runtime.getURL(tool.path) });
      return;
    }
    trackEvent('tool', 'open-sidepanel', tool.id);
    // 必须同步调用：await 之后再调 sidePanel.open 会丢掉用户手势
    chrome.sidePanel.open({ windowId })
      .catch((error) => {
        console.warn('[mbox] Failed to open side panel, fallback to editor page:', error);
        chrome.tabs.create({ url: chrome.runtime.getURL(tool.path) });
      })
      .finally(() => window.close());
    return;
  }
  chrome.tabs.create({
    url: chrome.runtime.getURL(tool.path)
  });
};
</script>

<style lang="scss" scoped>
// ====================================
// Popup 组件样式
// ====================================

/**
 * Popup 容器
 * 定义弹窗的整体尺寸和样式
 */
.popup-container {
  width: 300px;
  min-height: 400px;
  background: var(--bg-page);
  padding: 0;
  position: relative;
  overflow: hidden;
  border-radius: 16px;
}

/**
 * 主题切换按钮
 * 固定在右上角，支持悬停效果
 */
.theme-toggle {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  box-shadow: var(--shadow-sm);

  &:hover {
    box-shadow: var(--shadow-md);
  }
}

// ====================================
// 头部区域样式
// ====================================

/**
 * 头部容器
 * 包含 logo、标题和副标题，使用渐变背景
 */
.header {
  text-align: center;
  padding: 32px 20px 24px;
  background: linear-gradient(135deg, var(--accent-light) 0%, rgba(139, 92, 246, 0.1) 100%);
  border-bottom: 1px solid var(--border-light);
  justify-content: center;
}

/**
 * 标题区域容器
 * 横向排列 logo 和标题文字
 */
.title-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

/**
 * 标题文字容器
 * 垂直排列主标题和副标题
 */
.title-text {
  text-align: left;
}

/**
 * 主标题
 * 使用全大写和渐变色文字效果，增加科技感
 */
.title-main {
  font-size: 24px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 3px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 6px;
  filter: drop-shadow(0 2px 4px rgba(59, 130, 246, 0.2));
}

/**
 * 副标题
 * 使用次要文本颜色
 */
.subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

// ====================================
// 工具网格样式
// ====================================

/**
 * 工具网格容器
 * 使用垂直 flex 布局，卡片之间有间距
 */
.tools-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
}

/**
 * 工具卡片
 * 包含图标、名称、描述和操作提示
 * 支持悬停动画和点击效果
 */
.tool-card {
  background: var(--bg-card-gradient);
  border: 1px solid var(--border-light);
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--shadow-sm);
  position: relative;
  overflow: hidden;

  /**
   * 顶部渐变装饰条
   * 悬停时从左到右展开
   */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--accent), #8b5cf6);
    transform: scaleX(0);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /**
   * 悬停效果
   * 卡片上移、放大、边框变色、阴影增强、渐变加深
   */
  &:hover {
    transform: translateY(-3px) scale(1.02);
    border-color: var(--accent);
    box-shadow: var(--shadow-lg);
    background: var(--bg-card-gradient-hover);

    &::before {
      transform: scaleX(1);
    }
  }

  /**
   * 敬请期待状态
   * 禁用交互，降低透明度
   */
  &.coming-soon {
    cursor: not-allowed;
    opacity: 0.7;

    &:hover {
      transform: none;
      border-color: var(--border-light);
      box-shadow: var(--shadow-sm);

      &::before {
        transform: scaleX(0);
      }
    }

    // 工具图标不缩放
    .tool-icon {
      transform: none;
    }
  }

  /**
   * 点击效果
   * 卡片轻微下移和缩小
   */
  &:active {
    transform: translateY(-1px) scale(0.98);
  }
}

/**
 * 工具图标
 * 大尺寸 emoji，支持悬停缩放动画
 */
.tool-icon {
  font-size: 42px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  transition: transform 0.3s;
}

.tool-card:hover .tool-icon {
  transform: scale(1.1);
}

/**
 * 工具信息容器
 * 占据剩余空间
 */
.tool-info {
  flex: 1;
}

/**
 * 工具名称
 * 使用主要文本颜色
 */
.tool-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 6px;
  color: var(--text-primary);
  letter-spacing: -0.3px;
}

/**
 * 工具描述
 * 使用次要文本颜色，增加行高提高可读性
 */
.tool-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.4;
}

/**
 * 箭头图标
 * 悬停时从右侧滑入
 */
.arrow {
  font-size: 22px;
  color: var(--accent);
  opacity: 0;
  transform: translateX(-10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.tool-card:hover .arrow {
  opacity: 1;
  transform: translateX(0);
}

/**
 * 敬请期待徽章
 * 垂直文字布局，带脉冲动画
 */
.coming-soon-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--warning);
  background: var(--warning-light);
  padding: 8px 6px;
  border-radius: 6px;
  writing-mode: vertical-rl;
  text-orientation: upright;
  letter-spacing: 2px;
  animation: pulse 2s infinite;
}

/**
 * 脉冲动画
 * 循环改变透明度，吸引注意力
 */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

// ====================================
// 底部区域样式
// ====================================

/**
 * 底部信息栏
 * 提示用户操作方式
 */
.footer {
  padding: 16px 20px;
  text-align: center;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-card);
  border-top: 1px solid var(--border-light);
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  .version {
    color: var(--text-tertiary);
    font-size: 11px;
  }

  .separator {
    color: var(--border-light);
  }

  a {
    color: var(--accent);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;

    &:hover {
      color: var(--accent-hover);
      text-decoration: underline;
    }
  }
}
</style>
