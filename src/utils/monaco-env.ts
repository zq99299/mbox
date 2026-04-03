const workerPathMap: Record<string, string> = {
  'json': 'json.worker.js',
  'typescript': 'ts.worker.js',
  'javascript': 'typescript.worker.js',
  'css': 'css.worker.js',
  'html': 'html.worker.js',
  'yaml': 'editor.worker.js',
  'xml': 'editor.worker.js',
  'python': 'editor.worker.js',
  'java': 'editor.worker.js',
}

function getWorkerUrl(label: string): string {
  const workerFile = workerPathMap[label] || 'editor.worker.js'
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
    return chrome.runtime.getURL(workerFile)
  }
  return workerFile
}

const workerCache: Map<string, Worker> = new Map()

function initMonacoEnvironment(): void {
  if (typeof self !== 'undefined') {
    (self as any).MonacoEnvironment = {
      getWorker: function (_workerId: string, label: string) {
        const cacheKey = label
        if (workerCache.has(cacheKey)) {
          return workerCache.get(cacheKey)!
        }
        
        const workerUrl = getWorkerUrl(label)
        console.log('[Monaco] Creating worker:', workerUrl)
        
        try {
          const worker = new Worker(workerUrl)
          
          worker.onerror = (e) => {
            console.error('[Monaco] Worker error:', e.message)
            e.preventDefault()
          }
          
          worker.onmessageerror = (e) => {
            console.error('[Monaco] Worker message error:', e)
          }
          
          workerCache.set(cacheKey, worker)
          return worker
        } catch (err) {
          console.error('[Monaco] Failed to create worker:', err)
          throw err
        }
      },
      getWorkerUrl: function (_workerId: string, label: string) {
        return getWorkerUrl(label)
      }
    }
  }
}

initMonacoEnvironment()

export { initMonacoEnvironment }
