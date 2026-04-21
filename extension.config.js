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
      /**
       * Monaco Editor Webpack 插件
       *
       * 可配置选项：
       * - languages: 指定支持的语言列表（默认 40 种）
       * - features: 指定编辑器功能列表（默认 40 个）
       *
       * 默认支持的语言（40 种）：
       * ['bat', 'coffee', 'cpp', 'csharp', 'csp', 'css', 'dockerfile', 'fsharp', 'go',
       *  'handlebars', 'html', 'ini', 'java', 'json', 'less', 'lua', 'markdown', 'msdax',
       *  'mysql', 'objective', 'pgsql', 'php', 'postiats', 'powershell', 'pug', 'python',
       *  'r', 'razor', 'redis', 'redshift', 'ruby', 'sb', 'scss', 'solidity', 'sql',
       *  'swift', 'typescript', 'vb', 'xml', 'yaml']
       *
       * 默认支持的功能（40 个）：
       * ['accessibilityHelp', 'bracketMatching', 'caretOperations', 'clipboard', 'codelens',
       *  'colorDetector', 'comment', 'contextmenu', 'coreCommands', 'cursorUndo', 'dnd',
       *  'find', 'folding', 'format', 'gotoDeclarationCommands', 'gotoDeclarationMouse',
       *  'gotoError', 'gotoLine', 'hover', 'inPlaceReplace', 'inspectTokens', 'iPadShowKeyboard',
       *  'linesOperations', 'links', 'multicursor', 'parameterHints', 'quickCommand',
       *  'quickFixCommands', 'quickOutline', 'referenceSearch', 'rename', 'smartSelect',
       *  'snippets', 'suggest', 'toggleHighContrast', 'toggleTabFocusMode', 'transpose',
       *  'wordHighlighter', 'wordOperations']
       *
       * 示例配置：
       * new MonacoWebpackPlugin({
       *   languages: ['javascript', 'typescript', 'json', 'html', 'css'],
       *   features: ['bracketMatching', 'comment', 'find', 'format', 'suggest']
       * })
       */
      new MonacoWebpackPlugin()
    )
    return config
  }
}
