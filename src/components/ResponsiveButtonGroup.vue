<template>
  <div class="responsive-button-group" ref="buttonGroupRef">
    <div class="visible-buttons" ref="visibleButtonsRef">
      <button
        v-for="(btn, index) in buttons"
        :key="btn.id || index"
        :ref="el => setButtonRef(el, index)"
        :class="['btn', btn.className || 'icon-btn', { 'hidden': isButtonHidden(index) }]"
        :title="btn.title"
        @click="handleButtonClick(btn)"
      >
        <span v-if="btn.icon">{{ btn.icon }}</span>
        <span v-if="btn.label">{{ btn.label }}</span>
      </button>
    </div>
    <div class="more-dropdown" ref="moreDropdownRef" v-show="hasOverflowButtons">
      <button
        ref="moreButtonRef"
        class="btn icon-btn more-btn"
        @click.stop="toggleMoreMenu"
        title="更多"
      >
        <span>⋯</span>
      </button>
      <div class="more-menu" v-show="showMoreMenu">
        <div
          v-for="(btn, index) in overflowButtons"
          :key="btn.id || `overflow-${index}`"
          class="more-menu-item"
          :title="btn.title"
          @click.stop="handleButtonClick(btn); showMoreMenu = false"
        >
          <span v-if="btn.icon">{{ btn.icon }}</span>
          <span v-if="btn.label">{{ btn.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ResponsiveButtonGroup',
  // 组件属性定义
  props: {
    buttons: {
      type: Array,
      required: true,
      default: () => []
    },
    minVisibleButtons: {
      type: Number,
      default: 2
    },
    parentContainerRef: {
      type: Object,
      default: null
    }
  },
  // 组件数据状态
  data() {
    return {
      buttonRefs: [],        // 按钮元素引用数组
      buttonWidths: [],      // 按钮宽度数组
      visibleCount: 0,       // 可见按钮数量
      showMoreMenu: false,   // 是否显示更多菜单
      resizeObserver: null,  // 自身容器尺寸观察器
      parentResizeObserver: null,  // 父容器尺寸观察器
      moreButtonWidth: 50,   // 更多按钮宽度
      isInitialized: false   // 是否已初始化
    };
  },
  // 计算属性
  computed: {
    // 是否有溢出的按钮需要显示在更多菜单中
    hasOverflowButtons() {
      return this.isInitialized && this.visibleCount < this.buttons.length;
    },
    // 溢出的按钮列表
    overflowButtons() {
      return this.buttons.slice(this.visibleCount);
    }
  },
  // 监听器
  watch: {
    // 监听按钮数组变化，重新计算布局
    buttons: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.$nextTick(() => {
            this.measureButtonWidths();
            this.calculateVisibleButtons();
          });
        }
      },
      deep: true,
      immediate: true
    },
    // 监听是否有溢出按钮，测量更多按钮宽度
    hasOverflowButtons(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.measureMoreButtonWidth();
        });
      }
    }
  },
  // 组件挂载后初始化
  mounted() {
    this.$nextTick(() => {
      this.measureButtonWidths();
      this.calculateVisibleButtons();
      this.setupResizeObserver();
      this.setupParentResizeObserver();
      this.setupClickOutside();
      this.isInitialized = true;
    });
  },
  // 组件卸载前清理
  beforeUnmount() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.parentResizeObserver) {
      this.parentResizeObserver.disconnect();
    }
    this.removeClickOutside();
  },
  // 组件方法
  methods: {
    // 设置按钮元素引用
    setButtonRef(el, index) {
      if (el) {
        this.buttonRefs[index] = el;
      }
    },
    // 设置自身容器尺寸观察器
    setupResizeObserver() {
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver((entries) => {
          this.$nextTick(() => {
            this.calculateVisibleButtons();
          });
        });
        this.resizeObserver.observe(this.$refs.buttonGroupRef);
      }
    },
    // 设置父容器尺寸观察器
    setupParentResizeObserver() {
      if (typeof ResizeObserver !== 'undefined' && this.parentContainerRef) {
        this.parentResizeObserver = new ResizeObserver((entries) => {
          this.$nextTick(() => {
            this.calculateVisibleButtons();
          });
        });
        this.parentResizeObserver.observe(this.parentContainerRef);
      }
    },
    // 设置点击外部关闭菜单
    setupClickOutside() {
      document.addEventListener('click', this.handleClickOutside);
    },
    // 移除点击外部监听
    removeClickOutside() {
      document.removeEventListener('click', this.handleClickOutside);
    },
    // 处理点击外部事件
    handleClickOutside(event) {
      if (this.showMoreMenu && !this.$refs.moreDropdownRef?.contains(event.target)) {
        this.showMoreMenu = false;
      }
    },
    // 测量所有按钮的宽度
    measureButtonWidths() {
      this.buttonWidths = [];
      
      for (let i = 0; i < this.buttons.length; i++) {
        const btnEl = this.buttonRefs[i];
        if (btnEl) {
          const width = btnEl.offsetWidth;
          this.buttonWidths.push(width);
        }
      }

      if (this.$refs.moreButtonRef) {
        this.measureMoreButtonWidth();
      }
    },
    // 测量更多按钮的宽度
    measureMoreButtonWidth() {
      if (this.$refs.moreButtonRef) {
        const width = this.$refs.moreButtonRef.offsetWidth;
        if (width > 10) {
          this.moreButtonWidth = width;
        } else {
          this.moreButtonWidth = 50;
        }
      }
    },
    // 计算可见按钮数量
    calculateVisibleButtons() {
      if (this.buttonWidths.length === 0) {
        this.visibleCount = this.buttons.length;
        return;
      }

      const container = this.parentContainerRef || this.$refs.buttonGroupRef;
      if (!container) return;

      const containerWidth = container.offsetWidth;
      const gap = 4;
      let totalWidth = 0;
      let visibleCount = this.buttons.length;

      for (let i = 0; i < this.buttons.length; i++) {
        const btnWidth = this.buttonWidths[i] || 80;
        
        if (i > 0) {
          totalWidth += gap;
        }

        const remainingButtons = this.buttons.length - i - 1;
        const needsMoreButton = remainingButtons > 0;
        const moreButtonWidth = needsMoreButton ? this.moreButtonWidth + gap : 0;
        
        if (totalWidth + btnWidth + moreButtonWidth > containerWidth) {
          visibleCount = i;
          break;
        }

        totalWidth += btnWidth;
      }

      if (visibleCount !== this.visibleCount) {
        this.visibleCount = visibleCount;
      }
    },
    // 判断按钮是否隐藏
    isButtonHidden(index) {
      return this.isInitialized && index >= this.visibleCount;
    },
    // 切换更多菜单显示状态
    toggleMoreMenu() {
      this.showMoreMenu = !this.showMoreMenu;
    },
    // 处理按钮点击事件
    handleButtonClick(btn) {
      if (btn.action && typeof btn.action === 'function') {
        btn.action();
      }
      this.$emit('button-click', btn);
    }
  }
};
</script>

<style lang="scss" scoped>
// ====================================
// 响应式按钮组组件样式
// ====================================

.responsive-button-group {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow: visible;
}

// 可见按钮容器
.visible-buttons {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  min-width: 0;
}

.btn.hidden {
  display: none;
}

// 更多按钮
.more-btn {
  z-index: 10;
}

.more-dropdown {
  position: relative;
  flex-shrink: 0;
  z-index: 100;
}

// 更多菜单
.more-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 4px;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: 1000;
  min-width: 150px;
  max-height: 300px;
  overflow-y: auto;
}

// 更多菜单项
.more-menu-item {
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-primary);
  white-space: nowrap;
  user-select: none;
  position: relative;
  z-index: 1001;

  &:hover {
    background: var(--border-light);
    color: var(--accent);
  }

  &:first-child {
    border-radius: var(--radius-md) var(--radius-md) 0 0;
  }

  &:last-child {
    border-radius: 0 0 var(--radius-md) var(--radius-md);
  }
}

.dark {
  .more-menu {
    background: var(--bg-code);
    border-color: var(--border-dark);
  }

  .more-menu-item {
    color: var(--text-secondary);

    &:hover {
      background: var(--border-dark);
    }
  }
}
</style>
