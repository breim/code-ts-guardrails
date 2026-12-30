import stylistic from '@stylistic/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig } from 'eslint/config'

export default defineConfig(reactHooks.configs.flat.recommended, {
  plugins: { '@stylistic': stylistic },
  rules: {
    '@stylistic/jsx-self-closing-comp': 'error',
    '@stylistic/jsx-shorthand-boolean': 'error',
    '@stylistic/jsx-shorthand-fragment': 'error',
    '@stylistic/jsx-curly-brace-presence': ['error', 'never']
  }
})
