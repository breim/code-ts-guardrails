import { defineConfig } from 'eslint/config'
import { plugin } from 'typescript-eslint'

const testFunctions = {
  from: 'package',
  package: 'node:test',
  name: ['after', 'before', 'describe', 'it', 'suite', 'test']
}

export default defineConfig({
  files: ['**/*.{ts,tsx,mts,cts}'],
  ignores: ['**/*.config.{ts,mts,cts}'],
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname
    }
  },
  plugins: { '@typescript-eslint': plugin },
  rules: {
    '@typescript-eslint/no-floating-promises': [
      'error',
      { allowForKnownSafeCalls: [testFunctions] }
    ]
  }
})
