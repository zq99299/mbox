<template>
  <div class="json-tree">
    <json-tree-node 
      v-for="(item, key) in items" 
      :key="key" 
      :data="item" 
      :key-name="key"
      :has-comma="key < items.length - 1"
      @toggle="handleToggle"
    ></json-tree-node>
  </div>
</template>

<script>
import JsonTreeNode from './JsonTreeNode.vue';

export default {
  name: 'JsonTree',
  components: {
    JsonTreeNode
  },
  props: {
    data: {
      type: [Object, Array, String, Number, Boolean, null],
      required: true
    },
    defaultExpanded: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    items() {
      if (Array.isArray(this.data)) {
        return this.data;
      } else if (this.data && typeof this.data === 'object') {
        return Object.entries(this.data);
      }
      return [];
    }
  },
  methods: {
    handleToggle() {
      this.$emit('toggle');
    },
    collapseAll() {
      const nodes = this.$el.querySelectorAll('.json-tree-node');
      nodes.forEach(node => {
        node.classList.add('collapsed');
        const toggle = node.querySelector('.json-tree-toggle');
        if (toggle) {
          toggle.classList.remove('expanded');
        }
        const lengthElement = node._lengthElement;
        if (lengthElement) {
          lengthElement.style.visibility = 'visible';
          lengthElement.style.display = 'inline';
        }
      });
    },
    expandAll() {
      const nodes = this.$el.querySelectorAll('.json-tree-node');
      nodes.forEach(node => {
        node.classList.remove('collapsed');
        const toggle = node.querySelector('.json-tree-toggle');
        if (toggle) {
          toggle.classList.add('expanded');
        }
        const lengthElement = node._lengthElement;
        if (lengthElement) {
          lengthElement.style.visibility = 'hidden';
          lengthElement.style.display = 'none';
        }
      });
    }
  },
  mounted() {
    this.$el = this.$el;
  }
};
</script>

<style scoped>
.json-tree {
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.4;
  white-space: pre-wrap;
  word-wrap: break-word;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
  height: 100%;
  overflow-y: auto;
}

.dark-theme .json-tree {
  background: #2d2d2d;
  color: #e0e0e0;
}
</style>
