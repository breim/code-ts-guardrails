import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import prettier from 'eslint-config-prettier/flat'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import { importX } from 'eslint-plugin-import-x'
import unicorn from 'eslint-plugin-unicorn'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import { configs } from 'typescript-eslint'

const thresholds = {
  complexity: 10,
  maxDepth: 3,
  maxParams: 4,
  maxLines: 300,
  maxLinesPerFunction: 30,
  maxLinesPerTestOrComponent: 50
}

const codeLines = max => ({ max, skipBlankLines: true, skipComments: true })

const testsAndComponents = [
  '**/*.{test,spec}.*',
  '**/{test,tests,__tests__}/**',
  '**/*.{jsx,tsx}'
]

const sizeRules = {
  complexity: ['error', thresholds.complexity],
  'max-depth': ['error', thresholds.maxDepth],
  'max-params': ['error', thresholds.maxParams],
  'max-lines': ['error', codeLines(thresholds.maxLines)],
  'max-lines-per-function': ['error', codeLines(thresholds.maxLinesPerFunction)]
}

const earlyReturnRules = {
  curly: ['error', 'multi-line'],
  'no-else-return': ['error', { allowElseIf: false }],
  'no-lonely-if': 'error',
  'unicorn/prefer-early-return': 'error'
}

const functionOrExport = type => ({
  selector: `:matches(${type}, ExportNamedDeclaration[declaration.type="${type}"], ExportDefaultDeclaration[declaration.type="${type}"])`
})
const functions = functionOrExport('FunctionDeclaration')
const overloads = functionOrExport('TSDeclareFunction')

const spacingRules = {
  '@stylistic/padding-line-between-statements': [
    'error',
    { blankLine: 'always', prev: 'import', next: '*' },
    { blankLine: 'any', prev: 'import', next: 'import' },
    { blankLine: 'always', prev: functions, next: '*' },
    { blankLine: 'always', prev: '*', next: functions },
    { blankLine: 'any', prev: overloads, next: functions },
    { blankLine: 'always', prev: 'if', next: '*' },
    { blankLine: 'any', prev: 'if', next: 'if' },
    { blankLine: 'always', prev: '*', next: 'return' }
  ],
  '@stylistic/lines-between-class-members': [
    'error',
    'always',
    { exceptAfterSingleLine: true }
  ],
  '@stylistic/spaced-comment': [
    'error',
    'always',
    {
      line: { markers: ['/', '#region', '#endregion'] },
      block: { markers: ['!', '#__PURE__', '@__PURE__'], balanced: true }
    }
  ]
}

export default defineConfig(
  globalIgnores([
    '**/{dist,build,coverage}/**',
    '**/{.next,.turbo,.output}/**',
    '**/next-env.d.ts'
  ]),
  js.configs.recommended,
  configs.recommended,
  importX.flatConfigs.typescript,
  prettier,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { '@stylistic': stylistic, 'import-x': importX, unicorn },
    settings: { 'import-x/resolver-next': [createTypeScriptImportResolver()] },
    rules: {
      ...sizeRules,
      ...earlyReturnRules,
      ...spacingRules,
      'import-x/no-cycle': 'error'
    }
  },
  {
    files: testsAndComponents,
    rules: {
      'max-lines-per-function': [
        'error',
        codeLines(thresholds.maxLinesPerTestOrComponent)
      ]
    }
  }
)
