<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div ref="editorContainer" class="monaco-diff-editor-container" />
</template>

<script lang="ts" setup>
/**
 * Monaco Diff Editor 组件
 *
 * 基于 Monaco Editor 的差异对比编辑器组件
 * 支持双侧编辑、实时对比、配置动态更新
 *
 * @module components/MonacoDiffEditor
 * @author mbox
 */
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import * as monaco from 'monaco-editor';
import '../../utils/monaco-env';
import { formatCode, isLanguageSupported } from '../../utils/formatters';
import type { FormatResult, FormatError } from '../../utils/formatters';
import { SUPPORTED_LANGUAGES } from '../../stores/codeDiffStore';
import type { LanguageConfig } from '../../stores/codeDiffStore';

/**
 * 组件名称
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

/**
 * 组件 Props 默认值
 */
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
  /**
   * 格式化错误事件
   */
  (e: 'formatError', error: FormatError): void;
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
 * Diff Editor 实例
 */
let diffEditor: monaco.editor.IStandaloneDiffEditor | null = null;

// ====================================
// 编辑器配置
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
 * 合并后的编辑器配置
 */
const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...props.options,
  theme: props.theme
}));

// ====================================
// 语言处理方法
// ====================================

/**
 * 获取 Monaco 语言 ID
 *
 * 根据语言配置获取 Monaco Editor 使用的语言 ID
 * 如果语言配置了 monacoLanguage 字段，则使用该字段
 * 否则使用语言 ID 本身
 *
 * @param language - 语言 ID
 * @returns Monaco 语言 ID
 */
const getMonacoLanguage = (language: string): string => {
  const langConfig = SUPPORTED_LANGUAGES.find(l => l.id === language);
  return langConfig?.monacoLanguage || language;
};

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载时初始化编辑器
 */
onMounted(() => {
  if (editorContainer.value) {
    const monacoLang = getMonacoLanguage(props.language);

    // 创建 Diff Editor
    diffEditor = monaco.editor.createDiffEditor(
      editorContainer.value,
      mergedOptions.value
    );

    // 创建原始模型和修改模型
    const originalModel = monaco.editor.createModel(
      props.originalValue,
      monacoLang
    );
    const modifiedModel = monaco.editor.createModel(
      props.modifiedValue,
      monacoLang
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
 * 组件卸载前销毁编辑器
 */
onBeforeUnmount(() => {
  diffEditor?.dispose();
});

// ====================================
// 监听器
// ====================================

/**
 * 监听配置变化，更新编辑器配置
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

    const monacoLang = getMonacoLanguage(newLanguage);
    const originalModel = diffEditor.getOriginalEditor().getModel();
    const modifiedModel = diffEditor.getModifiedEditor().getModel();

    if (originalModel) {
      monaco.editor.setModelLanguage(originalModel, monacoLang);
    }
    if (modifiedModel) {
      monaco.editor.setModelLanguage(modifiedModel, monacoLang);
    }
  }
);

// ====================================
// 内容监听器
// ====================================

/**
 * 设置内容变化监听器
 *
 * 当编辑器内容变化时，触发 update:originalValue 和 update:modifiedValue 事件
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

// ====================================
// 格式化方法
// ====================================

/**
 * 格式化原始代码
 *
 * 使用格式化服务（Prettier/sql-formatter/Monaco）格式化原始代码
 *
 * @returns 格式化结果
 */
const formatOriginal = async (): Promise<{ success: boolean; error?: FormatError }> => {
  if (!diffEditor) return { success: false, error: { message: '编辑器未初始化' } };

  const editor = diffEditor.getOriginalEditor();
  const code = editor.getValue();

  const result = await formatCode(code, props.language);

  if (result.success && result.code) {
    editor.setValue(result.code);
    return { success: true };
  } else {
    emit('formatError', result.error);
    return { success: false, error: result.error };
  }
};

/**
 * 格式化修改代码
 *
 * 使用格式化服务（Prettier/sql-formatter/Monaco）格式化修改代码
 *
 * @returns 格式化结果
 */
const formatModified = async (): Promise<{ success: boolean; error?: FormatError }> => {
  if (!diffEditor) return { success: false, error: { message: '编辑器未初始化' } };

  const editor = diffEditor.getModifiedEditor();
  const code = editor.getValue();

  const result = await formatCode(code, props.language);

  if (result.success && result.code) {
    editor.setValue(result.code);
    return { success: true };
  } else {
    emit('formatError', result.error);
    return { success: false, error: result.error };
  }
};

// ====================================
// 错误定位方法
// ====================================

/**
 * 滚动到指定行并居中显示
 *
 * @param side - 编辑器侧（left 或 right）
 * @param line - 行号
 */
const revealLineInCenter = (side: 'left' | 'right', line: number): void => {
  const editor = side === 'left'
    ? diffEditor?.getOriginalEditor()
    : diffEditor?.getModifiedEditor();
  editor?.revealLineInCenter(line);
};

/**
 * 设置选区并聚焦
 *
 * @param side - 编辑器侧（left 或 right）
 * @param line - 行号
 * @param column - 列号
 */
const setSelection = (side: 'left' | 'right', line: number, column: number): void => {
  const editor = side === 'left'
    ? diffEditor?.getOriginalEditor()
    : diffEditor?.getModifiedEditor();
  editor?.setSelection({
    startLineNumber: line,
    startColumn: column,
    endLineNumber: line,
    endColumn: column + 10
  });
  editor?.focus();
};

// ====================================
// 暴露方法
// ====================================

/**
 * 暴露给父组件的方法
 */
defineExpose({
  formatOriginal,
  formatModified,
  revealLineInCenter,
  setSelection
});
</script>

<style lang="scss" scoped>
/**
 * Monaco Diff Editor 容器样式
 */
.monaco-diff-editor-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}
</style>
