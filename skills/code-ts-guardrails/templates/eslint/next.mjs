import nextPlugin from '@next/eslint-plugin-next'
import { defineConfig } from 'eslint/config'

export default defineConfig({
  plugins: { '@next/next': nextPlugin },
  rules: {
    ...nextPlugin.configs.recommended.rules,
    ...nextPlugin.configs['core-web-vitals'].rules
  }
})
