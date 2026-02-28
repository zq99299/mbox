document.addEventListener('DOMContentLoaded', function() {
  const jsonInput = document.getElementById('json-input');
  const jsonOutput = document.getElementById('json-output');
  const formatBtn = document.getElementById('format-btn');
  const clearBtn = document.getElementById('clear-btn');
  const copyBtn = document.getElementById('copy-btn');
  const errorMessage = document.getElementById('error-message');
  const successMessage = document.getElementById('success-message');

  // 从URL参数获取JSON数据（如果有）
  const urlParams = new URLSearchParams(window.location.search);
  const dataParam = urlParams.get('data');
  if (dataParam) {
    try {
      const decodedData = decodeURIComponent(dataParam);
      jsonInput.value = decodedData;
    } catch (e) {
      showError('无法解析URL参数中的JSON数据');
    }
  }

  // 初始化Web Worker
  let jsonWorker;
  try {
    jsonWorker = new Worker('json-worker.js');
    jsonWorker.addEventListener('message', function(e) {
      const { success, result, error, time } = e.data;
      if (success) {
        // 显示格式化结果并添加语法高亮
        jsonOutput.innerHTML = syntaxHighlight(result);
        hideError();
        console.log(`JSON格式化完成，用时: ${time.toFixed(2)}ms`);
      } else {
        showError('JSON格式错误: ' + error);
      }
    });
  } catch (e) {
    console.warn('Web Worker不可用，将使用主线程处理JSON');
  }

  // 按钮点击动画函数
  function addButtonClickEffect(button) {
    button.classList.add('btn-clicked');
    setTimeout(() => {
      button.classList.remove('btn-clicked');
    }, 150);
  }

  // 格式化按钮点击事件
  formatBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }

    // 检查输入大小，如果超过1MB，使用Web Worker
    if (input.length > 1024 * 1024 && jsonWorker) {
      // 使用Web Worker处理
      jsonWorker.postMessage({ action: 'format', data: input });
    } else {
      // 使用主线程处理
      try {
        const startTime = performance.now();
        // 解析JSON
        const parsed = JSON.parse(input);
        // 格式化JSON
        const formatted = JSON.stringify(parsed, null, 2);
        const endTime = performance.now();
        // 显示格式化结果并添加语法高亮
        jsonOutput.innerHTML = syntaxHighlight(formatted);
        hideError();
        showSuccess('JSON格式化成功!');
        console.log(`JSON格式化完成，用时: ${(endTime - startTime).toFixed(2)}ms`);
      } catch (e) {
        showError('JSON格式错误: ' + e.message);
      }
    }
  });

  // 清空按钮点击事件
  clearBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    jsonInput.value = '';
    jsonOutput.innerHTML = '';
    hideError();
    hideSuccess();
  });

  // 复制按钮点击事件
  copyBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const output = jsonOutput.textContent;
    if (!output) {
      showError('没有可复制的内容');
      return;
    }

    navigator.clipboard.writeText(output).then(function() {
      // 显示复制成功提示
      showSuccess('复制成功!');
    }).catch(function() {
      showError('复制失败，请手动复制');
    });
  });

  // 语法高亮函数
  function syntaxHighlight(json) {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/"(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, function (match) {
      let cls = 'number';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'key';
        } else {
          cls = 'string';
        }
      } else if (/true|false/.test(match)) {
        cls = 'boolean';
      } else if (/null/.test(match)) {
        cls = 'null';
      }
      return '<span class="' + cls + '">' + match + '</span>';
    });
  }

  // 显示错误信息
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    successMessage.style.display = 'none';
  }

  // 隐藏错误信息
  function hideError() {
    errorMessage.style.display = 'none';
  }

  // 显示成功信息
  function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    errorMessage.style.display = 'none';
    
    // 3秒后自动隐藏成功信息
    setTimeout(function() {
      successMessage.style.display = 'none';
    }, 3000);
  }

  // 隐藏成功信息
  function hideSuccess() {
    successMessage.style.display = 'none';
  }
});