import MonacoWebpackPlugin from 'monaco-editor-webpack-plugin'

/** @type {import('extension').FileConfig} */
const profile = (name) => `./dist/extension-profile-${name}`

export default {
  browser: {
    chrome: { profile: profile('chrome') },
    chromium: { profile: profile('chromium') },
    edge: { profile: profile('edge') },
    firefox: { profile: profile('firefox') },
    'chromium-based': { profile: profile('chromium-based') },
    'gecko-based': { profile: profile('gecko-based') }
  },
  config: (config) => {
    config.plugins.push(
      new MonacoWebpackPlugin({
        languages: ['json', 'javascript', 'typescript', 'css', 'html', 'yaml', 'xml', 'python', 'java'],
        features: [
          'bracketMatching',
          'caretOperations',
          'clipboard',
          'codeAction',
          'codelens',
          'colorPicker',
          'comment',
          'contextmenu',
          'coreCommands',
          'cursorUndo',
          'dnd',
          'find',
          'folding',
          'fontZoom',
          'format',
          'gotoLine',
          'gotoSymbol',
          'hover',
          'iPadShowKeyboard',
          'inPlaceReplace',
          'indentation',
          'inlineHints',
          'inspectTokens',
          'linesOperations',
          'linkedEditing',
          'links',
          'multicursor',
          'parameterHints',
          'quickCommand',
          'quickOutline',
          'referenceSearch',
          'rename',
          'smartSelect',
          'snippets',
          'suggest',
          'toggleHighContrast',
          'toggleTabFocusMode',
          'transpose',
          'unusualLineTerminators',
          'viewportSemanticTokens',
          'wordHighlighter',
          'wordOperations',
          'wordPartOperations'
        ]
      })
    )
    if (config.devServer) {
      config.devServer.hot = false
      config.devServer.liveReload = false
    }
    return config
  }
}
