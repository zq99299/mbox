<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div ref="editorContainer" class="monaco-editor-container" />
</template>

<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as monaco from 'monaco-editor'
import '../../utils/monaco-env'

interface Props {
  value: string
  language?: string
  theme?: 'vs' | 'vs-dark' | 'hc-black'
  readOnly?: boolean
  options?: monaco.editor.IStandaloneEditorConstructionOptions
}

const props = withDefaults(defineProps<Props>(), {
  language: 'json',
  theme: 'vs-dark',
  readOnly: false,
  options: () => ({})
})

const emit = defineEmits<{
  (e: 'update:value', value: string): void
}>()

const editorContainer = ref<HTMLElement | null>(null)
let editor: monaco.editor.IStandaloneCodeEditor | null = null
let model: monaco.editor.ITextModel | null = null

onMounted(() => {
  if (editorContainer.value) {
    editor = monaco.editor.create(editorContainer.value, {
      value: props.value,
      language: props.language,
      theme: props.theme,
      readOnly: props.readOnly,
      automaticLayout: true,
      minimap: { enabled: false },
      lineNumbers: 'on',
      ...props.options
    })
    
    model = editor.getModel()
    
    editor.onDidChangeModelContent(() => {
      const value = editor?.getValue() || ''
      emit('update:value', value)
    })
  }
})

watch(() => props.value, (newValue) => {
  if (model && model.getValue() !== newValue) {
    model.setValue(newValue)
  }
})

watch(() => props.language, (newLanguage) => {
  if (model) {
    monaco.editor.setModelLanguage(model, newLanguage)
  }
})

watch(() => props.theme, (newTheme) => {
  monaco.editor.setTheme(newTheme)
})

onBeforeUnmount(() => {
  editor?.dispose()
  model?.dispose()
})
</script>

<style lang="scss" scoped>
.monaco-editor-container {
  width: 100%;
  height: 100%;
  min-height: 200px;
}
</style>
