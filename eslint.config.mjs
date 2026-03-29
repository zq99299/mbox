import globals from 'globals'
import pluginJs from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser' // Vue解析器
import tsParser from '@typescript-eslint/parser' // TypeScript解析器

export default [
    {files: ['**/*.{js,mjs,cjs,ts,tsx,jsx,vue}']},
    {
        ignores: [
            'node_modules/',
            'dist/',
            'src/types/'
        ]
    },
    {
        languageOptions: {
            // 1. 设置Vue解析器，处理.vue文件
            parser: vueParser,
            // 2. 配置解析器选项，指定TypeScript解析器处理<script>内容
            parserOptions: {
                parser: tsParser, // 处理TypeScript代码
                ecmaVersion: 'latest',
                sourceType: 'module',
                extraFileExtensions: ['.vue'] // 支持.vue扩展名
            },
            // globals: globals.browser
            globals: {
                ...globals.browser,
                // 👇 核心：声明 chrome 是全局只读变量（解决报错！）
                chrome: 'readonly'
            }
        },
        rules: {
            // 允许 index.vue 作为组件名（保留你的企业级目录结构）
            'vue/multi-word-component-names': ['error', {
                ignores: ['index']
            }],
            'vue/max-attributes-per-line': ['warn', {
                singleline: 3,    // 单行最多3个属性（适合你的<div class :class>场景）
                multiline: 1      // 多行时每行只能1个属性（可简写，无需{max:1}）
            }],
            // any类型规则（设置为warn，允许特殊情况）
            '@typescript-eslint/no-explicit-any': ['warn', {
                ignoreRestArgs: true // 允许函数剩余参数使用any
            }],
        }
    },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/recommended']
]