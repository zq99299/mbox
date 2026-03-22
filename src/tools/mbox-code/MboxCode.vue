<template>
  <div class="mbox-code">
    <div id="monacoDiffContainer" class="monaco-diff-container"></div>
  </div>
</template>

<script>
import * as monaco from 'monaco-editor';

export default {
  name: 'monacoAPP',
  data() {
    return {};
  },
  mounted() {
    const options = {
      // 分别控制左右两侧编辑器
      originalEditable: true,  // 左侧可编辑
      modifiedEditable: true,  // 右侧可编辑
      // 也可以传递给内部编辑器的选项
      originalEditorOptions: {readOnly: false},
      modifiedEditorOptions: {readOnly: false}
    }
    const diffEditor = monaco.editor.createDiffEditor(document.getElementById('monacoDiffContainer'),
        options);
    // 设置左右两侧的内容（必须设置才能显示）
    diffEditor.setModel({
      original: monaco.editor.createModel('原始代码内容', 'json'),
      modified: monaco.editor.createModel('修改后代码内容', 'json')
    });
  },
  methods: {}
};
</script>

<style scoped>
.mbox-code {
  height: 800px;
}

.monaco-diff-container {
  height: 800px;
}
</style>