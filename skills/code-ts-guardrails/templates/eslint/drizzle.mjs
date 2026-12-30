import drizzle from 'eslint-plugin-drizzle'
import { defineConfig } from 'eslint/config'

const databaseObjects = { drizzleObjectName: ['db', 'tx'] }

export default defineConfig({
  plugins: { drizzle },
  rules: {
    'drizzle/enforce-delete-with-where': ['error', databaseObjects],
    'drizzle/enforce-update-with-where': ['error', databaseObjects]
  }
})
