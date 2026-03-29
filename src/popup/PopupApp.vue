<template>
  <!-- Popup 弹窗容器 -->
  <div class="popup-container">
    <!-- 主题切换按钮：点击切换亮色/深色主题 -->
    <button class="btn icon-btn theme-toggle" @click="themeStore.toggleTheme">
      <!-- SVG 图标：根据当前主题显示不同的图标 -->
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <!-- 深色主题显示月亮图标 -->
        <circle
          v-if="themeStore.theme === 'dark'"
          cx="12"
          cy="12"
          r="5"
        />
        <line
          v-if="themeStore.theme === 'dark'"
          x1="12"
          y1="1"
          x2="12"
          y2="3"
        />
        <line
          v-if="themeStore.theme === 'dark'"
          x1="12"
          y1="21"
          x2="12"
          y2="23"
        />
        <line
          v-if="themeStore.theme === 'dark'"
          x1="4.22"
          y1="4.22"
          x2="5.64"
          y2="5.64"
        />
        <line
          v-if="themeStore.theme === 'dark'"
          x1="18.36"
          y1="5.64"
          x2="19.78"
          y2="4.22"
        />
        <line
          v-if="themeStore.theme === 'dark'"
          x1="1"
          y1="12"
          x2="3"
          y2="12"
        />
        <!-- 亮色主题显示太阳图标 -->
        <path v-else d="M21 12.79A9 9 0 1 11.21 3 7 0 0 21 12.79z" />
      </svg>
      <!-- 按钮文字：根据当前主题显示对应的切换提示 -->
      <span>{{ themeStore.theme === 'dark' ? '亮色' : '深色' }}</span>
    </button>

    <!-- 头部区域：显示应用 logo 和标题 -->
    <div class="header">
      <div class="title-section">
        <span class="logo-icon">🧰</span>
        <div class="title-text">
          <div class="title-main">
            mbox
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
      ⚡ 点击工具卡片在新标签页中打开
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useThemeStore } from '../stores/themeStore';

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
 * 静态数据，不需要状态管理
 */
const tools: ToolConfig[] = [
  {
    id: 'mbox-json',
    name: 'JSON 格式化',
    icon: '{ }',
    path: 'pages/tools/mbox-json.html',
    description: '格式化、压缩、树形视图、深色模式'
  },
  {
    id: 'mbox-code-diff',
    name: '代码对比',
    icon: '⇄',
    path: 'pages/tools/mbox-code-diff.html',
    description: '并排对比差异，高亮变化',
    comingSoon: false
  }
];

// ====================================
// 工具操作方法
// ====================================

/**
 * 打开工具页面
 *
 * 在新的浏览器标签页中打开指定工具
 *
 * @param tool - 工具配置对象
 */
const openTool = (tool: ToolConfig): void => {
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
}

/**
 * Logo 图标
 * 使用 emoji 作为 logo，添加阴影效果
 */
.logo {
  font-size: 40px;
  margin-bottom: 12px;
  filter: drop-shadow(0 2px 4px rgba(59, 130, 246, 0.2));
}

/**
 * 主标题
 * 使用渐变色文字效果
 */
.title-main {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--accent), #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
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
  background: var(--bg-card);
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
   * 卡片上移、放大、边框变色、阴影增强
   */
  &:hover {
    transform: translateY(-3px) scale(1.02);
    border-color: var(--accent);
    box-shadow: var(--shadow-lg);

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
}
</style>
