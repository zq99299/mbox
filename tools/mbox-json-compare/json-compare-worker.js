// JSON对比Web Worker
self.addEventListener('message', function(e) {
  const { action, json1, json2 } = e.data;

  switch (action) {
    case 'compare':
      try {
        const startTime = performance.now();
        const obj1 = JSON.parse(json1);
        const obj2 = JSON.parse(json2);
        
        const diffs = compareJSON(obj1, obj2);
        const endTime = performance.now();
        
        self.postMessage({
          success: true,
          diffs: diffs,
          time: endTime - startTime
        });
      } catch (error) {
        self.postMessage({
          success: false,
          error: error.message
        });
      }
      break;
    default:
      self.postMessage({ success: false, error: '未知操作' });
  }
});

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