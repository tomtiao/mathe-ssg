import eslintConfigPrettier from 'eslint-config-prettier/flat'
import globals from 'globals'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['dist/**', 'coverage/**', 'public/material-icons/**', 'public/icons/**']
  },
  {
    files: ['scripts/**/*.{js,mjs}', 'eslint.config.mjs', 'vitest.config.mjs'],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  },
  {
    files: ['public/sw.js'],
    languageOptions: {
      globals: {
        ...globals.serviceworker
      }
    }
  },
  {
    files: ['tests/**/*.{ts,js,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    }
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/require-default-prop': 'off',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': 'error'
    }
  }
).append(eslintConfigPrettier)
