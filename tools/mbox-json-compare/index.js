document.addEventListener('DOMContentLoaded', function() {
  const json1Input = document.getElementById('json1-input');
  const json2Input = document.getElementById('json2-input');
  const compareBtn = document.getElementById('compare-btn');
  const clearBtn = document.getElementById('clear-btn');
  const copyBtn = document.getElementById('copy-btn');
  const diffOutput = document.getElementById('diff-output');
  const errorMessage = document.getElementById('error-message');
  const successMessage = document.getElementById('success-message');
  const statAdded = document.getElementById('stat-added');
  const statModified = document.getElementById('stat-modified');
  const statDeleted = document.getElementById('stat-deleted');

  // 初始化Web Worker
  let jsonCompareWorker;
  try {
    jsonCompareWorker = new Worker('json-compare-worker.js');
    jsonCompareWorker.addEventListener('message', function(e) {
      const { success, diffs, error, time } = e.data;
      if (success) {
        // 更新统计信息
        statAdded.textContent = `添加: ${diffs.added.length}`;
        statModified.textContent = `修改: ${diffs.modified.length}`;
        statDeleted.textContent = `删除: ${diffs.deleted.length}`;
        
        // 显示差异
        diffOutput.innerHTML = generateDiffHTML(diffs);
        
        hideError();
        showSuccess(`JSON对比完成，用时: ${time.toFixed(2)}ms`);
      } else {
        showError(error);
      }
    });
  } catch (e) {
    console.warn('Web Worker不可用，将使用主线程处理JSON对比');
  }

  // 按钮点击动画函数
  function addButtonClickEffect(button) {
    button.classList.add('btn-clicked');
    setTimeout(() => {
      button.classList.remove('btn-clicked');
    }, 150);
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

  // 解析JSON
  function parseJSON(jsonString) {
    try {
      return JSON.parse(jsonString);
    } catch (e) {
      throw new Error('JSON格式错误: ' + e.message);
    }
  }

  // 对比两个JSON对象
  function compareJSON(obj1, obj2, path = '') {
    const diffs = {
      added: [],
      modified: [],
      deleted: []
    };

    // 检查obj1中的键
    for (const key in obj1) {
      if (obj1.hasOwnProperty(key)) {
        const currentPath = path ? `${path}.${key}` : key;
        
        if (!obj2.hasOwnProperty(key)) {
          // 键在obj1中存在，在obj2中不存在 - 删除
          diffs.deleted.push({
            path: currentPath,
            value: obj1[key]
          });
        } else if (typeof obj1[key] === 'object' && obj1[key] !== null && typeof obj2[key] === 'object' && obj2[key] !== null) {
          // 递归对比对象
          const nestedDiffs = compareJSON(obj1[key], obj2[key], currentPath);
          diffs.added.push(...nestedDiffs.added);
          diffs.modified.push(...nestedDiffs.modified);
          diffs.deleted.push(...nestedDiffs.deleted);
        } else if (obj1[key] !== obj2[key]) {
          // 值不同 - 修改
          diffs.modified.push({
            path: currentPath,
            oldValue: obj1[key],
            newValue: obj2[key]
          });
        }
      }
    }

    // 检查obj2中的键
    for (const key in obj2) {
      if (obj2.hasOwnProperty(key) && !obj1.hasOwnProperty(key)) {
        const currentPath = path ? `${path}.${key}` : key;
        // 键在obj2中存在，在obj1中不存在 - 添加
        diffs.added.push({
          path: currentPath,
          value: obj2[key]
        });
      }
    }

    return diffs;
  }

  // 生成差异显示HTML
  function generateDiffHTML(diffs) {
    let html = '';

    // 显示删除的项
    if (diffs.deleted.length > 0) {
      diffs.deleted.forEach(diff => {
        html += `<div class="diff-line diff-line-deleted">- ${diff.path}: ${JSON.stringify(diff.value)}</div>`;
      });
    }

    // 显示修改的项
    if (diffs.modified.length > 0) {
      diffs.modified.forEach(diff => {
        html += `<div class="diff-line diff-line-deleted">- ${diff.path}: ${JSON.stringify(diff.oldValue)}</div>`;
        html += `<div class="diff-line diff-line-added">+ ${diff.path}: ${JSON.stringify(diff.newValue)}</div>`;
      });
    }

    // 显示添加的项
    if (diffs.added.length > 0) {
      diffs.added.forEach(diff => {
        html += `<div class="diff-line diff-line-added">+ ${diff.path}: ${JSON.stringify(diff.value)}</div>`;
      });
    }

    if (html === '') {
      html = '<div style="text-align: center; color: var(--text-muted);">两个JSON完全相同</div>';
    }

    return html;
  }

  // 对比按钮点击事件
  compareBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const json1 = json1Input.value.trim();
    const json2 = json2Input.value.trim();

    if (!json1 || !json2) {
      showError('请输入两个JSON数据进行对比');
      return;
    }

    // 检查输入大小，如果超过500KB，使用Web Worker
    if (json1.length > 500 * 1024 || json2.length > 500 * 1024 && jsonCompareWorker) {
      // 使用Web Worker处理
      jsonCompareWorker.postMessage({ action: 'compare', json1: json1, json2: json2 });
    } else {
      // 使用主线程处理
      try {
        const startTime = performance.now();
        const obj1 = parseJSON(json1);
        const obj2 = parseJSON(json2);
        
        const diffs = compareJSON(obj1, obj2);
        const endTime = performance.now();
        
        // 更新统计信息
        statAdded.textContent = `添加: ${diffs.added.length}`;
        statModified.textContent = `修改: ${diffs.modified.length}`;
        statDeleted.textContent = `删除: ${diffs.deleted.length}`;
        
        // 显示差异
        diffOutput.innerHTML = generateDiffHTML(diffs);
        
        hideError();
        showSuccess(`JSON对比完成，用时: ${(endTime - startTime).toFixed(2)}ms`);
      } catch (e) {
        showError(e.message);
      }
    }
  });

  // 清空按钮点击事件
  clearBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    json1Input.value = '';
    json2Input.value = '';
    diffOutput.innerHTML = '';
    statAdded.textContent = '添加: 0';
    statModified.textContent = '修改: 0';
    statDeleted.textContent = '删除: 0';
    hideError();
    hideSuccess();
  });

  // 复制按钮点击事件
  copyBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const diffText = diffOutput.textContent;
    if (!diffText || diffText.includes('两个JSON完全相同')) {
      showError('没有可复制的内容');
      return;
    }

    navigator.clipboard.writeText(diffText).then(function() {
      showSuccess('复制成功!');
    }).catch(function() {
      showError('复制失败，请手动复制');
    });
  });
});