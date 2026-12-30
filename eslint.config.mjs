import { defineConfig, globalIgnores } from 'eslint/config'
import base from './skills/code-ts-guardrails/templates/eslint/base.mjs'

export default defineConfig(globalIgnores(['tests/fixtures/**']), base)
