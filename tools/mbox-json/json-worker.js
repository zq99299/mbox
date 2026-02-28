// JSON处理Web Worker
self.addEventListener('message', function(e) {
  const { action, data } = e.data;

  switch (action) {
    case 'format':
      try {
        const startTime = performance.now();
        const parsed = JSON.parse(data);
        const formatted = JSON.stringify(parsed, null, 2);
        const endTime = performance.now();
        self.postMessage({
          success: true,
          result: formatted,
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