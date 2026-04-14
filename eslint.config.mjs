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
            'jsdoc/require-param-type': 'warn',
            'jsdoc/require-returns': 'warn',
            'jsdoc/require-returns-type': 'warn',
            'jsdoc/check-tag-names': 'warn',
            'jsdoc/check-types': 'warn',
        }
    },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/recommended']
]
