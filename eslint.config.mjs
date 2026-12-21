import globals from 'globals'
import pluginJs from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import pluginJSDoc from 'eslint-plugin-jsdoc'
import vueParser from 'vue-eslint-parser'
import tsParser from '@typescript-eslint/parser'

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
            parser: vueParser,
            parserOptions: {
                parser: tsParser,
                ecmaVersion: 'latest',
                sourceType: 'module',
                extraFileExtensions: ['.vue']
            },
            globals: {
                ...globals.browser,
                chrome: 'readonly'
            }
        },
        plugins: {
            jsdoc: pluginJSDoc
        },
        rules: {
            'vue/multi-word-component-names': ['error', {
                ignores: ['index']
            }],
            'vue/max-attributes-per-line': ['warn', {
                singleline: 3,
                multiline: 1
            }],
            '@typescript-eslint/no-explicit-any': ['warn', {
                ignoreRestArgs: true
            }],
            'jsdoc/require-jsdoc': ['warn', {
                require: {
                    FunctionDeclaration: true,
                    MethodDefinition: true,
                    ClassDeclaration: true,
                    ArrowFunctionExpression: false,
                }
            }],
            'jsdoc/require-param': 'warn',
            // 类型已在 TS 签名上声明，JSDoc 再写 {type} 属重复维护，故关闭
            'jsdoc/require-param-type': 'off',
            'jsdoc/require-returns': 'warn',
            'jsdoc/require-returns-type': 'off',
            'jsdoc/check-tag-names': ['warn', {
                // Vue 组件文档约定的自定义标签
                definedTags: ['component', 'updated']
            }],
            'jsdoc/check-types': 'warn',
        }
    },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/recommended']
]
