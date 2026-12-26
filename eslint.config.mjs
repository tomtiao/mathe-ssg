import vue from 'eslint-plugin-vue'

export default [
  { ignores: ['.nuxt/**', '.output/**', 'dist/**', 'public/**'] },
  ...vue.configs['flat/essential'],
  { rules: { 'vue/multi-word-component-names': 'off' } }
]
