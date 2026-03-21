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
  data() {
    return {
      buttonRefs: [],
      buttonWidths: [],
      visibleCount: 0,
      showMoreMenu: false,
      resizeObserver: null,
      parentResizeObserver: null,
      moreButtonWidth: 50,
      isInitialized: false
    };
  },
  computed: {
    hasOverflowButtons() {
      return this.isInitialized && this.visibleCount < this.buttons.length;
    },
    overflowButtons() {
      return this.buttons.slice(this.visibleCount);
    }
  },
  watch: {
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
    hasOverflowButtons(newVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.measureMoreButtonWidth();
        });
      }
    }
  },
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
  beforeUnmount() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.parentResizeObserver) {
      this.parentResizeObserver.disconnect();
    }
    this.removeClickOutside();
  },
  methods: {
    setButtonRef(el, index) {
      if (el) {
        this.buttonRefs[index] = el;
      }
    },
    setupResizeObserver() {
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver((entries) => {
          console.log('ResizeObserver triggered', entries[0].contentRect.width);
          this.$nextTick(() => {
            this.calculateVisibleButtons();
          });
        });
        this.resizeObserver.observe(this.$refs.buttonGroupRef);
      }
    },
    setupParentResizeObserver() {
      if (typeof ResizeObserver !== 'undefined' && this.parentContainerRef) {
        console.log('Setting up parent resize observer');
        this.parentResizeObserver = new ResizeObserver((entries) => {
          console.log('Parent resize triggered', entries[0].contentRect.width);
          this.$nextTick(() => {
            this.calculateVisibleButtons();
          });
        });
        this.parentResizeObserver.observe(this.parentContainerRef);
      }
    },
    setupClickOutside() {
      document.addEventListener('click', this.handleClickOutside);
    },
    removeClickOutside() {
      document.removeEventListener('click', this.handleClickOutside);
    },
    handleClickOutside(event) {
      console.log('handleClickOutside called, showMoreMenu:', this.showMoreMenu);
      if (this.showMoreMenu && !this.$refs.moreDropdownRef?.contains(event.target)) {
        console.log('Closing menu');
        this.showMoreMenu = false;
      }
    },
    measureButtonWidths() {
      console.log('measureButtonWidths called');
      this.buttonWidths = [];
      
      for (let i = 0; i < this.buttons.length; i++) {
        const btnEl = this.buttonRefs[i];
        if (btnEl) {
          const width = btnEl.offsetWidth;
          console.log(`Button ${i} width:`, width);
          this.buttonWidths.push(width);
        }
      }

      if (this.$refs.moreButtonRef) {
        this.measureMoreButtonWidth();
      }
    },
    measureMoreButtonWidth() {
      if (this.$refs.moreButtonRef) {
        const width = this.$refs.moreButtonRef.offsetWidth;
        if (width > 10) {
          this.moreButtonWidth = width;
          console.log('More button width measured:', this.moreButtonWidth);
        } else {
          console.log('More button width too small, using default 50');
          this.moreButtonWidth = 50;
        }
      }
    },
    calculateVisibleButtons() {
      console.log('calculateVisibleButtons called');
      console.log('buttonWidths:', this.buttonWidths);
      
      if (this.buttonWidths.length === 0) {
        this.visibleCount = this.buttons.length;
        console.log('No button widths, setting visibleCount to:', this.visibleCount);
        return;
      }

      const container = this.parentContainerRef || this.$refs.buttonGroupRef;
      if (!container) return;

      const containerWidth = container.offsetWidth;
      console.log('Container width:', containerWidth);
      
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
        
        console.log(`Button ${i}: totalWidth=${totalWidth}, btnWidth=${btnWidth}, remaining=${remainingButtons}, needsMore=${needsMoreButton}, moreButtonWidth=${moreButtonWidth}, sum=${totalWidth + btnWidth + moreButtonWidth}, container=${containerWidth}`);
        
        if (totalWidth + btnWidth + moreButtonWidth > containerWidth) {
          visibleCount = i;
          console.log('Cannot fit button, breaking at:', visibleCount);
          break;
        }

        totalWidth += btnWidth;
      }

      console.log('Final visibleCount:', visibleCount, 'current visibleCount:', this.visibleCount);
      
      if (visibleCount !== this.visibleCount) {
        this.visibleCount = visibleCount;
        console.log('Updated visibleCount to:', this.visibleCount);
      }
    },
    isButtonHidden(index) {
      return this.isInitialized && index >= this.visibleCount;
    },
    toggleMoreMenu() {
      console.log('toggleMoreMenu called, current showMoreMenu:', this.showMoreMenu);
      this.showMoreMenu = !this.showMoreMenu;
      console.log('toggleMoreMenu new showMoreMenu:', this.showMoreMenu);
    },
    handleButtonClick(btn) {
      console.log('handleButtonClick called for:', btn.id || btn.label);
      if (btn.action && typeof btn.action === 'function') {
        btn.action();
      }
      this.$emit('button-click', btn);
    }
  }
};
</script>

<style scoped>
.responsive-button-group {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow: visible;
}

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

.more-btn {
  z-index: 10;
}

.more-dropdown {
  position: relative;
  flex-shrink: 0;
  z-index: 100;
}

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
}

.more-menu-item:hover {
  background: var(--border-light);
  color: var(--accent);
}

.more-menu-item:first-child {
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}

.more-menu-item:last-child {
  border-radius: 0 0 var(--radius-md) var(--radius-md);
}

.dark .more-menu {
  background: var(--bg-code);
  border-color: var(--border-dark);
}

.dark .more-menu-item {
  color: var(--text-secondary);
}

.dark .more-menu-item:hover {
  background: var(--border-dark);
}
</style>
