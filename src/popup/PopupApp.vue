<template>
  <div class="popup-container">
    <!-- 顶部品牌标题 -->
    <div class="brand-title">mbox</div>
    
    <!-- 工具列表 -->
    <div class="tool-list">
      <div 
        v-for="tool in tools" 
        :key="tool.id"
        class="tool-item"
        @click="openTool(tool)"
      >
        {{ tool.name }}
      </div>
    </div>
    
    <!-- 主题切换 -->
    <div class="tool-item" @click="toggleTheme">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon">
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
      <span>{{ theme === 'dark' ? '浅色模式' : '深色模式' }}</span>
    </div>
    
    <!-- 设置项 -->
    <div class="tool-item" @click="openSettings">设置</div>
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
          path: 'pages/tools/mbox-json.html',
          description: '高性能 JSON 格式化工具，支持语法高亮和错误检测'
        },
        {
          id: 'mbox-json-compare',
          name: 'JSON 对比',
          path: 'pages/tools/mbox-json-compare.html',
          description: '智能对比 JSON 数据，高亮显示差异'
        }
      ]
    };
  },
  mounted() {
    this.loadTheme();
  },
  methods: {
    loadTheme() {
      chrome.storage.sync.get('theme', (result) => {
        this.theme = result.theme || 'light';
        this.updateThemeUI();
      });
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
      chrome.storage.sync.set({ 'theme': newTheme }, () => {
        this.theme = newTheme;
        this.updateThemeUI();
        // 通知所有页面更新主题
        chrome.runtime.sendMessage({ action: 'updateTheme', theme: newTheme });
      });
    },
    openTool(tool) {
      chrome.tabs.create({
        url: chrome.runtime.getURL(tool.path)
      });
    },
    openSettings() {
      chrome.runtime.openOptionsPage();
    }
  }
};
</script>

<style scoped>
.popup-container {
  width: 240px;
  padding: var(--spacing-md);
  background-color: var(--card-background);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-lg);
}

.brand-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: var(--spacing-lg);
  color: var(--primary-color);
  text-align: center;
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.tool-list {
  margin-bottom: var(--spacing-md);
}

.tool-item {
  padding: var(--spacing-sm) var(--spacing-md);
  margin-bottom: var(--spacing-xs);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all var(--transition-normal);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.tool-item:hover {
  background-color: rgba(49, 130, 206, 0.1);
  color: var(--primary-color);
  transform: translateX(4px);
  box-shadow: var(--shadow-sm);
}

.tool-item::before {
  content: "→";
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.tool-item:hover::before {
  opacity: 1;
}
</style>