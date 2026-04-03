<template>
  <div ref="editorContainer" class="monaco-diff-editor-container"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as monaco from 'monaco-editor'
import '../../utils/monaco-env'

interface Props {
  originalValue: string
  modifiedValue: string
  language?: string
  theme?: 'vs' | 'vs-dark' | 'hc-black'
  readOnly?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  language: 'json',
  theme: 'vs-dark',
  readOnly: true
})
const emit = defineEmits<{
  (e: 'update:originalValue', value: string): void
  (e: 'update:modifiedValue', value: string): void
}>()
const editorContainer = ref<HTMLElement | null>(null)
let diffEditor: monaco.editor.IStandaloneDiffEditor | null = null
onMounted(() => {
  if (editorContainer.value) {
    diffEditor = monaco.editor.createDiffEditor(editorContainer.value, {
      theme: props.theme,
      readOnly: props.readOnly,
      automaticLayout: true,
      renderSideBySide: true,
      originalEditable: !props.readOnly,
    })
    
    const originalModel = monaco.editor.createModel(props.originalValue, props.language)
    const modifiedModel = monaco.editor.createModel(props.modifiedValue, props.language)
    
    diffEditor.setModel({
      original: originalModel,
      modified: modifiedModel
    })
  }
})
watch(() => props.originalValue, (newValue) => {
  const model = diffEditor?.getOriginalEditor().getModel()
  if (model && model.getValue() !== newValue) {
    model.setValue(newValue)
  }
})
watch(() => props.modifiedValue, (newValue) => {
  const model = diffEditor?.getModifiedEditor().getModel()
  if (model && model.getValue() !== newValue) {
    model.setValue(newValue)
  }
})
watch(() => props.theme, (newTheme) => {
  monaco.editor.setTheme(newTheme)
})
onBeforeUnmount(() => {
  diffEditor?.dispose()
})
</script>
<style lang="scss" scoped>
.monaco-diff-editor-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}
</style>
