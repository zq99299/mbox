<template>
  <div class="json-tree-node" :class="{ 'collapsed': effectiveCollapsed }">
    <span 
      v-if="canToggle" 
      class="json-tree-toggle" 
      :class="{ 'expanded': !effectiveCollapsed }"
      @click.stop="toggle"
    ></span>
    <span v-else class="json-tree-toggle" style="visibility: hidden;"></span>
    
    <span v-if="keyName" class="json-tree-key">"{{ keyName }}"</span>
    <span v-if="keyName" class="json-tree-separator">:</span>
    
    <template v-if="isObject || isArray">
      <span class="json-tree-bracket">{{ isArray ? '[' : '{' }}</span>
      
      <div v-if="!isEmpty" class="json-tree-children">
        <json-tree-node
          v-for="(item, index) in items"
          :key="index"
          :data="isObject ? item[1] : item"
          :key-name="isObject ? item[0] : null"
          :has-comma="index < items.length - 1"
          :default-expanded="shouldExpandChildren"
          :global-collapsed="globalCollapsed"
          :max-initial-depth="maxInitialDepth"
          :current-depth="currentDepth + 1"
          @toggle="handleChildToggle"
        ></json-tree-node>
      </div>
      
      <span class="json-tree-bracket">{{ isArray ? ']' : '}' }}</span>
      
      <span 
        v-if="!isEmpty" 
        class="json-tree-array-length" 
        :style="{ visibility: effectiveCollapsed ? 'visible' : 'hidden', display: effectiveCollapsed ? 'inline' : 'none' }"
      >
        // {{ items.length }} items
      </span>
    </template>
    
    <template v-else>
      <span :class="`json-tree-${dataType}`">
        <template v-if="dataType === 'string'">"{{ data }}"</template>
        <template v-else-if="dataType === 'number'">{{ data }}</template>
        <template v-else>{{ data }}</template>
      </span>
    </template>
    
    <span v-if="hasComma" class="json-tree-separator">,</span>
  </div>
</template>

<script>
export default {
  name: 'JsonTreeNode',
  props: {
    data: {
      type: [Object, Array, String, Number, Boolean, null],
      required: true
    },
    keyName: {
      type: String,
      default: null
    },
    hasComma: {
      type: Boolean,
      default: false
    },
    defaultExpanded: {
      type: Boolean,
      default: false
    },
    globalCollapsed: {
      type: Boolean,
      default: false
    },
    maxInitialDepth: {
      type: Number,
      default: Infinity
    },
    currentDepth: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      isCollapsed: !this.defaultExpanded
    };
  },
  mounted() {
    if (this.items.length > 100) {
      console.log(`JsonTreeNode mounted - key: ${this.keyName}, items: ${this.items.length}`);
    }
    console.log(`JsonTreeNode mounted - key: ${this.keyName}, depth: ${this.currentDepth}, defaultExpanded: ${this.defaultExpanded}, shouldExpandChildren: ${this.shouldExpandChildren}, isCollapsed: ${this.isCollapsed}`);
  },
  beforeUpdate() {
    if (this.items.length > 100) {
      console.log(`JsonTreeNode beforeUpdate - key: ${this.keyName}, items: ${this.items.length}`);
    }
  },
  updated() {
    if (this.items.length > 100) {
      console.log(`JsonTreeNode updated - key: ${this.keyName}, items: ${this.items.length}`);
    }
  },
  computed: {
    dataType() {
      if (this.data === null) return 'null';
      if (Array.isArray(this.data)) return 'array';
      if (typeof this.data === 'number') return 'number';
      if (typeof this.data === 'boolean') return 'boolean';
      if (typeof this.data === 'string') return 'string';
      return 'object';
    },
    isObject() {
      return this.dataType === 'object';
    },
    isArray() {
      return this.dataType === 'array';
    },
    isEmpty() {
      if (this.isArray) {
        return this.data.length === 0;
      }
      if (this.isObject) {
        return this.data === null || Object.keys(this.data).length === 0;
      }
      return false;
    },
    canToggle() {
      return (this.isObject || this.isArray) && !this.isEmpty;
    },
    items() {
      if (this.isArray) {
        return this.data;
      }
      if (this.isObject) {
        return Object.entries(this.data);
      }
      return [];
    },
    effectiveCollapsed() {
      return this.globalCollapsed || this.isCollapsed;
    },
    shouldExpandChildren() {
      return this.currentDepth < this.maxInitialDepth;
    }
  },
  methods: {
    toggle() {
      console.log(`toggle called - key: ${this.keyName}, depth: ${this.currentDepth}, wasCollapsed: ${this.isCollapsed}`);
      this.isCollapsed = !this.isCollapsed;
      this.$emit('toggle');
    },
    handleChildToggle() {
      this.$emit('toggle');
    }
  }
};
</script>

<style scoped>
.json-tree-node {
  position: relative;
  padding-left: 10px;
}

.json-tree-node:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.dark-theme .json-tree-node:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.json-tree-toggle {
  position: absolute;
  left: -5px;
  top: 2px;
  width: 16px;
  height: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #666;
}

.dark-theme .json-tree-toggle {
  color: #aaa;
}

.json-tree-toggle::before {
  content: '▸';
  transition: transform 0.2s ease;
}

.json-tree-toggle.expanded::before {
  content: '▾';
}

.json-tree-key {
  color: #0000ff;
  font-weight: normal;
}

.dark-theme .json-tree-key {
  color: #81a1c1;
}

.json-tree-string {
  color: #008000;
}

.dark-theme .json-tree-string {
  color: #a3be8c;
}

.json-tree-number {
  color: #ff6600;
}

.dark-theme .json-tree-number {
  color: #ebcb8b;
}

.json-tree-boolean {
  color: #800080;
}

.dark-theme .json-tree-boolean {
  color: #b48ead;
}

.json-tree-null {
  color: #808080;
}

.dark-theme .json-tree-null {
  color: #81a1c1;
}

.json-tree-array-length {
  color: #808080;
  font-size: 12px;
  margin-left: 5px;
}

.dark-theme .json-tree-array-length {
  color: #666;
}

.json-tree-children {
  margin-left: 5px;
  border-left: 1px dashed #ccc;
  padding-left: 5px;
}

.dark-theme .json-tree-children {
  border-left: 1px dashed #444;
}

.json-tree-node.collapsed > .json-tree-children {
  display: none;
}

.json-tree-bracket {
  color: #666;
}

.dark-theme .json-tree-bracket {
  color: #aaa;
}

.json-tree-separator {
  color: #666;
  margin: 0 5px;
}

.dark-theme .json-tree-separator {
  color: #aaa;
}
</style>
