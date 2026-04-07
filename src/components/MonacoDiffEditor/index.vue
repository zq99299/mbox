<template>
  <div ref="editorContainer" class="monaco-diff-editor-container" />
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import * as monaco from 'monaco-editor';
import '../../utils/monaco-env';

/**
 * Monaco Diff Editor 组件
 *
 * 基于 Monaco Editor 的差异对比编辑器组件
 * 支持双侧编辑、实时对比、配置动态更新
 */
defineOptions({
  name: 'MonacoDiffEditor'
});

/**
 * 组件 Props 接口
 */
interface Props {
  /**
   * 原始值（旧代码）
   */
  originalValue: string;
  /**
   * 修改值（新代码）
   */
  modifiedValue: string;
  /**
   * 语言类型
   */
  language?: string;
  /**
   * 主题
   */
  theme?: 'vs' | 'vs-dark' | 'hc-black' | 'hc-light';
  /**
   * 编辑器配置选项
   */
  options?: monaco.editor.IDiffEditorConstructionOptions;
}

const props = withDefaults(defineProps<Props>(), {
  language: 'json',
  theme: 'vs-dark',
  options: () => ({})
});

/**
 * 组件 Emits 接口
 */
interface Emits {
  /**
   * 更新原始值事件
   */
  (e: 'update:originalValue', value: string): void;
  /**
   * 更新修改值事件
   */
  (e: 'update:modifiedValue', value: string): void;
}

const emit = defineEmits<Emits>();

// ====================================
// 响应式状态
// ====================================

/**
 * 编辑器容器引用
 */
const editorContainer = ref<HTMLElement | null>(null);

/**
 * Diff 编辑器实例
 */
let diffEditor: monaco.editor.IStandaloneDiffEditor | null = null;

// ====================================
// 配置选项
// ====================================

/**
 * 默认编辑器配置
 */
const defaultOptions: monaco.editor.IDiffEditorConstructionOptions = {
  readOnly: false,
  originalEditable: true,
  automaticLayout: true,
  renderSideBySide: true,
  fontSize: 14,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: true },
  renderIndicators: true,
  folding: true,
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  hideUnchangedRegions: { enabled: true },
  renderOverviewRuler: true,
  enableSplitViewResizing: true,
};

/**
 * 合并后的配置选项
 * 将默认配置和用户配置合并
 */
const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...props.options,
  theme: props.theme
}));

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后初始化编辑器
 */
onMounted(() => {
  if (editorContainer.value) {
    // 创建编辑器实例
    diffEditor = monaco.editor.createDiffEditor(
      editorContainer.value,
      mergedOptions.value
    );
    
    // 创建模型
    const originalModel = monaco.editor.createModel(
      props.originalValue,
      props.language
    );
    const modifiedModel = monaco.editor.createModel(
      props.modifiedValue,
      props.language
    );
    
    // 设置模型
    diffEditor.setModel({
      original: originalModel,
      modified: modifiedModel
    });
    
    // 设置内容监听器
    setupContentListeners();
  }
});

/**
 * 组件卸载前清理资源
 */
onBeforeUnmount(() => {
  diffEditor?.dispose();
});

// ====================================
// 监听器
// ====================================

/**
 * 监听配置变化，动态更新编辑器
 */
watch(
  () => mergedOptions.value,
  (newOptions) => {
    if (diffEditor) {
      diffEditor.updateOptions(newOptions);
    }
  },
  { deep: true }
);

/**
 * 监听主题变化
 */
watch(
  () => props.theme,
  (newTheme) => {
    monaco.editor.setTheme(newTheme);
  }
);

/**
 * 监听原始值变化
 */
watch(
  () => props.originalValue,
  (newValue) => {
    const model = diffEditor?.getOriginalEditor().getModel();
    if (model && model.getValue() !== newValue) {
      model.setValue(newValue);
    }
  }
);

/**
 * 监听修改值变化
 */
watch(
  () => props.modifiedValue,
  (newValue) => {
    const model = diffEditor?.getModifiedEditor().getModel();
    if (model && model.getValue() !== newValue) {
      model.setValue(newValue);
    }
  }
);

/**
 * 监听语言变化，更新模型语言
 */
watch(
  () => props.language,
  (newLanguage) => {
    if (!diffEditor || !newLanguage) return;
    const originalModel = diffEditor.getOriginalEditor().getModel();
    const modifiedModel = diffEditor.getModifiedEditor().getModel();
    if (originalModel) {
      monaco.editor.setModelLanguage(originalModel, newLanguage);
    }
    if (modifiedModel) {
      monaco.editor.setModelLanguage(modifiedModel, newLanguage);
    }
  }
);

// ====================================
// 组件方法
// ====================================

/**
 * 设置内容监听器
 * 监听编辑器内容变化并触发更新事件
 */
const setupContentListeners = (): void => {
  if (!diffEditor) return;
  
  const originalEditor = diffEditor.getOriginalEditor();
  const modifiedEditor = diffEditor.getModifiedEditor();
  
  // 监听原始编辑器内容变化
  originalEditor.onDidChangeModelContent(() => {
    emit('update:originalValue', originalEditor.getValue());
  });
  
  // 监听修改编辑器内容变化
  modifiedEditor.onDidChangeModelContent(() => {
    emit('update:modifiedValue', modifiedEditor.getValue());
  });
};

/**
 * 格式化原始代码（左侧）
 * 利用 Monaco Editor 内置的格式化能力
 * 支持 JSON、JavaScript、TypeScript、HTML、CSS 等语言
 * @returns 是否格式化成功
 */
const formatOriginal = (): boolean => {
  if (!diffEditor) return false;
  const editor = diffEditor.getOriginalEditor();
  const action = editor.getAction('editor.action.formatDocument');
  if (action) {
    action.run();
    return true;
  }
  return false;
};

/**
 * 格式化修改代码（右侧）
 * 利用 Monaco Editor 内置的格式化能力
 * 支持 JSON、JavaScript、TypeScript、HTML、CSS 等语言
 * @returns 是否格式化成功
 */
const formatModified = (): boolean => {
  if (!diffEditor) return false;
  const editor = diffEditor.getModifiedEditor();
  const action = editor.getAction('editor.action.formatDocument');
  if (action) {
    action.run();
    return true;
  }
  return false;
};

/**
 * 暴露方法给父组件
 */
defineExpose({
  formatOriginal,
  formatModified
});
</script>

<style lang="scss" scoped>
.monaco-diff-editor-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}
</style>
