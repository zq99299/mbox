<template>
  <div class="popup-container">
    <button class="btn icon-btn theme-toggle" @click="toggleTheme">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round">
        <circle v-if="theme === 'dark'" cx="12" cy="12" r="5"></circle>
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
      <span>{{ theme === 'dark' ? '亮色' : '深色' }}</span>
    </button>

    <div class="header">
      <div class="logo">🧰</div>
      <div class="title">mbox</div>
      <div class="subtitle">开发者必备工具集</div>
    </div>

    <div class="tools-grid">
      <div
          v-for="tool in tools"
          :key="tool.id"
          class="tool-card"
          :class="{ 'coming-soon': tool.comingSoon }"
          @click="!tool.comingSoon && openTool(tool)"
      >
        <div class="tool-icon">{{ tool.icon }}</div>
        <div class="tool-info">
          <div class="tool-name">{{ tool.name }}</div>
          <div class="tool-desc">{{ tool.description }}</div>
        </div>
        <div class="arrow" v-if="!tool.comingSoon">→</div>
        <div class="coming-soon-badge" v-if="tool.comingSoon">敬请期待</div>
      </div>
    </div>

    <div class="footer">
      ⚡ 点击工具卡片在新标签页中打开
    </div>
  </div>
</template>

<script>
export default {
  name: 'PopupApp',
  data() {
    return {
      theme: 'light',
      tools: [
        {
          id: 'mbox-json',
          name: 'JSON 格式化',
          icon: '{ }',
          path: 'pages/tools/mbox-json.html',
          description: '格式化、压缩、树形视图、深色模式'
        },
        {
          id: 'mbox-code-diff',
          name: 'JSON 对比',
          icon: '⇄',
          path: 'pages/tools/mbox-code-diff.html',
          description: '并排对比差异，高亮变化',
          comingSoon: false
        }
      ]
    };
  },
  mounted() {
    this.loadTheme();
  },
  methods: {
    loadTheme() {
      const savedTheme = localStorage.getItem('popupTheme');
      this.theme = savedTheme || 'light';
      this.updateThemeUI();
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
      this.theme = newTheme;
      this.updateThemeUI();
      localStorage.setItem('popupTheme', newTheme);
      chrome.storage.sync.set({'theme': newTheme});
    },
    openTool(tool) {
      chrome.tabs.create({
        url: chrome.runtime.getURL(tool.path)
      });
    }
  }
};
</script>

<style lang="scss" scoped>
// ====================================
// Popup 组件样式
// ====================================

.popup-container {
  width: 300px;
  min-height: 400px;
  background: var(--bg-page);
  padding: 0;
  position: relative;
  overflow: hidden;
  border-radius: 16px;
}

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

// 头部区域
.header {
  text-align: center;
  padding: 32px 20px 24px;
  background: linear-gradient(135deg, var(--accent-light) 0%, rgba(139, 92, 246, 0.1) 100%);
  border-bottom: 1px solid var(--border-light);
}

// Logo 图标
.logo {
  font-size: 40px;
  margin-bottom: 12px;
  filter: drop-shadow(0 2px 4px rgba(59, 130, 246, 0.2));
}

.title {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--accent), #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

// 工具网格布局
.tools-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
}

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

  &:hover {
    transform: translateY(-3px) scale(1.02);
    border-color: var(--accent);
    box-shadow: var(--shadow-lg);

    &::before {
      transform: scaleX(1);
    }
  }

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

      // 工具图标
      .tool-icon {
        transform: none;
      }
    }
  }

  &:active {
    transform: translateY(-1px) scale(0.98);
  }
}

.tool-icon {
  font-size: 42px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  transition: transform 0.3s;
}

.tool-card:hover .tool-icon {
  transform: scale(1.1);
}

.tool-info {
  flex: 1;
}

.tool-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 6px;
  color: var(--text-primary);
  letter-spacing: -0.3px;
}

// 工具描述
.tool-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.4;
}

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

// 敬请期待徽章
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

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

// 底部信息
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
