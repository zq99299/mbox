<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <!-- Popup 弹窗容器 -->
  <div class="popup-container">
    <!-- 顶部栏：左侧品牌信息，右侧主题切换 -->
    <header class="app-header">
      <div class="brand">
        <div class="logo-icon" />
        <div class="brand-text">
          <span class="brand-name">MBOX</span>
          <span class="brand-sub">开发者工具集</span>
        </div>
      </div>
      <!-- 主题切换按钮：仅图标，无文字，避免与品牌抢位 -->
      <button
        class="icon-btn theme-toggle"
        type="button"
        :aria-label="themeStore.theme === 'dark' ? '切换到亮色主题' : '切换到深色主题'"
        :title="themeStore.theme === 'dark' ? '切换到亮色主题' : '切换到深色主题'"
        @click="themeStore.toggleTheme"
      >
        <span v-if="themeStore.theme === 'dark'">☀️</span>
        <span v-else>🌙</span>
      </button>
    </header>

    <!-- 工具列表：单行列表布局，整行可点击，支持键盘回车/空格激活 -->
    <nav class="tool-list">
      <div
        v-for="tool in tools"
        :key="tool.id"
        class="tool-row"
        :class="{ 'is-disabled': tool.comingSoon }"
        role="button"
        :tabindex="tool.comingSoon ? -1 : 0"
        :aria-disabled="tool.comingSoon ? 'true' : 'false'"
        :title="tool.comingSoon ? '功能开发中，敬请期待' : (tool.id === 'mbox-header' ? '打开侧边栏（编辑页从侧边栏「⚙ 规则编辑」进入）' : `${tool.name} — ${tool.description}`)"
        @click="handleActivate(tool)"
        @keydown.enter.prevent="handleActivate(tool)"
        @keydown.space.prevent="handleActivate(tool)"
      >
        <!-- 工具图标：固定尺寸方块，字符图标居中 -->
        <span class="tool-icon">{{ tool.icon }}</span>
        <!-- 工具信息：名称 + 单行描述（超长省略） -->
        <span class="tool-text">
          <span class="tool-name">{{ tool.name }}</span>
          <span class="tool-desc">{{ tool.description }}</span>
        </span>
        <!-- 敬请期待徽章：仅未发布工具显示 -->
        <span v-if="tool.comingSoon" class="badge">敬请期待</span>
        <!-- 箭头：仅可用工具显示，悬停淡入 -->
        <span v-else class="chevron" aria-hidden="true">›</span>
      </div>
    </nav>

    <!-- 底部信息：版本号 + 指南 / 更新入口 -->
    <footer class="app-footer">
      <span class="version">v{{ version }}</span>
      <span class="footer-links">
        <a :href="USER_GUIDE_URL" target="_blank" rel="noopener noreferrer">📖 用户指南</a>
        <a
          :href="FEISHU_GUIDE_URL"
          class="feishu-link"
          target="_blank"
          rel="noopener noreferrer"
        >(飞书文档)</a>
        <span class="separator">·</span>
        <a :href="UPDATE_URL" target="_blank" rel="noopener noreferrer">🔄 更新</a>
      </span>
    </footer>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useThemeStore } from '../stores/themeStore';
import { metadata as jsonToolMeta } from '../tools/mbox-json/metadata';
import { metadata as codeDiffToolMeta } from '../tools/mbox-code-diff/metadata';
import { metadata as headerToolMeta } from '../tools/mbox-header/metadata';
import { trackAction } from '../utils/analytics';
import { USER_GUIDE_URL, FEISHU_GUIDE_URL, UPDATE_URL, EXTENSION_VERSION } from '../config/constants';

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
  trackAction('popup/tool-open', tool.id);
  if (tool.id === 'mbox-header') {
    const windowId = currentWindowId.value;
    if (windowId === null) {
      chrome.tabs.create({ url: chrome.runtime.getURL(tool.path) });
      return;
    }
    trackAction('mbox-header/sidepanel-open', 'from-popup');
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

/**
 * 激活工具行
 *
 * 统一处理鼠标点击与键盘（回车/空格）触发，未发布工具直接忽略，
 * 避免在模板里重复写 comingSoon 判断。
 *
 * @param {ToolConfig} tool - 工具配置对象
 * @returns {void}
 */
const handleActivate = (tool: ToolConfig): void => {
  if (tool.comingSoon) {
    return;
  }
  openTool(tool);
};
</script>

<style lang="scss" scoped>
// ====================================
// Popup 组件样式（方案 B：精简单行列表）
// 设计目标：320px 宽，单行 52px，不缩放不位移，规避裁切与抖动
// ====================================

/**
 * Popup 容器
 * 固定 320px 宽，最大高度 580px（Chrome popup 上限 600px，留出安全余量）
 * 用 flex 纵向排列，保证内容超高时是列表内部滚动而不是整体溢出
 */
.popup-container {
  width: 320px;
  max-height: 580px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
  border-radius: 14px;
}

// ====================================
// 顶部栏
// ====================================

/**
 * 顶部栏
 * 左侧品牌，右侧主题切换，用 flex 两端对齐替代原来的绝对定位
 */
.app-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-light);
  background: linear-gradient(135deg, var(--accent-light) 0%, transparent 70%);
}

/**
 * 品牌区容器
 * logo 与文字横向排列，文字部分允许收缩
 */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

/**
 * 品牌 logo
 * 覆盖全局 .logo-icon 的 64px，压缩到 28px 适配窄空间
 */
.logo-icon {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

/**
 * 品牌文字容器
 * 纵向排列主名与副标题
 */
.brand-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  line-height: 1.15;
  min-width: 0;
}

/**
 * 品牌主名
 * 渐变色文字，字号从 24px 收到 14px
 */
.brand-name {
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 1.5px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 60%, #ec4899 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/**
 * 品牌副标题
 * 注意：类名与原模板的 .title-sub 保持一致语义，避免再次出现样式失效
 */
.brand-sub {
  font-size: 10px;
  font-weight: 500;
  color: var(--text-tertiary);
  letter-spacing: 0.2px;
}

/**
 * 主题切换按钮
 * 纯图标方块，固定 28px，不再占据文字宽度
 */
.theme-toggle {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  font-size: 14px;
  line-height: 1;
  border-radius: 8px;
}

// ====================================
// 工具列表
// ====================================

/**
 * 工具列表容器
 * 纵向排列，行间距 2px，超出 max-height 时由容器滚动
 */
.tool-list {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px;
}

/**
 * 工具行
 * 单行布局，固定 52px 高；悬停只改背景与阴影，不做 scale/translate，避免被容器裁切
 */
.tool-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  height: 52px;
  padding: 0 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.18s ease, box-shadow 0.18s ease;

  /**
   * 左侧强调条
   * 悬停时从中间竖向展开，替代原来顶部的渐变条
   */
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 3px;
    height: 20px;
    border-radius: 2px;
    background: var(--accent);
    transform: translateY(-50%) scaleY(0);
    transition: transform 0.18s ease;
  }

  &:hover {
    background: var(--bg-card);
    box-shadow: var(--shadow-sm);

    &::before {
      transform: translateY(-50%) scaleY(1);
    }
  }

  /**
   * 键盘聚焦态
   * 使用 focus-visible，鼠标点击不会出现轮廓
   */
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
}

/**
 * 工具图标
 * 30px 圆角方块，字符图标（{ } ⇄ ⇉）居中显示
 */
.tool-icon {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 14px;
  font-weight: 700;
  color: var(--accent);
  background: var(--accent-light);
  border-radius: 8px;
}

/**
 * 工具文字容器
 * min-width: 0 是关键，让内部省略号能正常生效
 */
.tool-text {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

/**
 * 工具名称
 * 单行显示，超长省略
 */
.tool-name {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.1px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/**
 * 工具描述
 * 12px 次要色，单行省略，完整内容通过 title 悬浮查看
 */
.tool-desc {
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/**
 * 右侧箭头
 * 默认隐藏，悬停淡入并右移 4px
 */
.chevron {
  flex: 0 0 auto;
  font-size: 16px;
  line-height: 1;
  color: var(--text-tertiary);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.18s ease, transform 0.18s ease, color 0.18s ease;
}

.tool-row:hover .chevron {
  opacity: 1;
  transform: translateX(0);
  color: var(--accent);
}

/**
 * 敬请期待徽章
 * 横向 pill，替代原来的竖排文字，不挤压布局
 */
.badge {
  flex: 0 0 auto;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--warning);
  background: var(--warning-light);
  border-radius: 6px;
  white-space: nowrap;
}

/**
 * 禁用态（未发布工具）
 * 降低透明度，取消所有悬停反馈
 */
.is-disabled {
  cursor: not-allowed;
  opacity: 0.55;

  &:hover {
    background: transparent;
    box-shadow: none;

    &::before {
      transform: translateY(-50%) scaleY(0);
    }
  }
}

// ====================================
// 底部栏
// ====================================

/**
 * 底部栏
 * 左侧版本号，右侧链接，两端对齐
 */
.app-footer {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 14px;
  border-top: 1px solid var(--border-light);
  background: var(--bg-card);
  font-size: 11px;
}

/**
 * 版本号
 * 等宽数字，避免版本变化时宽度跳动
 */
.version {
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
}

/**
 * 底部链接区
 */
.footer-links {
  display: flex;
  align-items: center;
  gap: 6px;
}

.separator {
  color: var(--border-light);
}

/**
 * 飞书文档入口
 *
 * 次要入口，比主链接更淡，避免抢「用户指南」的视觉重心
 */
.app-footer a.feishu-link {
  color: var(--text-tertiary);
  font-size: 10px;
  white-space: nowrap;
}

.app-footer a {
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.18s ease;

  &:hover {
    color: var(--accent);
  }
}
</style>
