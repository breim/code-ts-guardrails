import assert from 'node:assert/strict'
import { mkdtemp, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { ESLint } from 'eslint'
import { format, resolveConfig } from 'prettier'
import base from '../skills/code-ts-guardrails/templates/eslint/base.mjs'
import { lintText, ruleIds } from './lint.mjs'

const thresholds = {
  complexity: 10,
  maxDepth: 3,
  maxParams: 4,
  maxLines: 300,
  maxLinesPerFunction: 30,
  maxLinesPerTestOrComponent: 50
}

const spacing = '@stylistic/padding-line-between-statements'

const inFunction = (...lines) =>
  `export function sample(a: number, log: (n: number) => void) {\n${lines.map(line => (line ? `  ${line}` : '')).join('\n')}\n}\n`

const samples = [
  {
    name: 'a return directly after a statement',
    source: inFunction('log(a)', 'return a'),
    expected: [spacing]
  },
  {
    name: 'a blank line before the return',
    source: inFunction('log(a)', '', 'return a'),
    expected: []
  },
  {
    name: 'a return that is the only statement',
    source: inFunction('return log(a)'),
    expected: []
  },
  {
    name: 'code directly after a guard',
    source: inFunction('if (a > 1) return', 'log(a)'),
    expected: [spacing]
  },
  {
    name: 'a return directly after a braced guard',
    source: inFunction('if (a > 1) {', '  return 1', '}', 'return a'),
    expected: [spacing]
  },
  {
    name: 'grouped one-line guards',
    source: inFunction('if (a > 1) return', 'if (a < 0) return', '', 'log(a)'),
    expected: []
  },
  {
    name: 'a multi-line if without braces',
    source: inFunction('if (a > 1)', '  log(a)'),
    expected: ['curly']
  },
  {
    name: 'code directly after the imports',
    source:
      "import { a } from 'a'\nimport { b } from 'b'\nexport const c = a + b\n",
    expected: [spacing]
  },
  {
    name: 'a blank line after the imports',
    source:
      "import { a } from 'a'\nimport { b } from 'b'\n\nexport const c = a + b\n",
    expected: []
  },
  {
    name: 'two functions without a blank line',
    source: 'export function first() {}\nfunction second() {}\n\nsecond()\n',
    expected: [spacing]
  },
  {
    name: 'code directly after a function',
    source: 'function first() {}\nfirst()\n',
    expected: [spacing]
  },
  {
    name: 'function overloads that stay together',
    source:
      'export function parse(value: string): string\nexport function parse(value: number): number\nexport function parse(value: unknown) {\n  return value\n}\n',
    expected: []
  },
  {
    name: 'two methods without a blank line',
    source:
      'export class Cart {\n  add() {\n    this.count = 1\n  }\n  clear() {\n    this.count = 0\n  }\n}\n',
    expected: ['@stylistic/lines-between-class-members']
  },
  {
    name: 'fields that stay together',
    source: 'export class Cart {\n  count = 0\n  total = 0\n}\n',
    expected: []
  },
  {
    name: 'a comment without a space',
    source: '//note\nexport const a = 1\n',
    expected: ['@stylistic/spaced-comment']
  },
  {
    name: 'comments that tools read',
    source:
      '/// <reference types="node" />\n//#region data\n/** The first value. */\nexport const a = /*#__PURE__*/ create()\n//#endregion\n',
    expected: []
  },
  {
    name: 'an else after a return',
    source: inFunction(
      'if (a > 1) {',
      '  return 1',
      '} else {',
      '  return a',
      '}'
    ),
    expected: ['no-else-return']
  },
  {
    name: 'an if that is alone in an else',
    source: inFunction(
      'if (a > 1) {',
      '  log(1)',
      '} else {',
      '  if (a < 0) {',
      '    log(0)',
      '  }',
      '}'
    ),
    expected: ['no-lonely-if']
  },
  {
    name: 'a function body that one if wraps',
    source: inFunction('if (a > 1) {', '  log(a)', '  log(a + 1)', '}'),
    expected: ['unicorn/prefer-early-return']
  }
]

describe('style rules', () => {
  for (const { name, source, expected } of samples) {
    test(name, async () => {
      assert.deepEqual(await ruleIds(base, source), expected)
    })
  }
})

const functionWithLines = (count, separator = '') => {
  const calls = Array.from({ length: count - 2 }, (_, index) => `log(${index})`)

  return `export function sample(log: (n: number) => void) {\n${calls.join(`\n${separator}`)}\n}\n`
}

const functionWithParams = count => {
  const names = Array.from({ length: count }, (_, index) => `p${index}`)

  return `export const sample = (${names.map(name => `${name}: number`).join(', ')}) => ${names.join(' + ')}\n`
}

const functionWithPaths = count => {
  const guards = Array.from(
    { length: count - 1 },
    (_, index) => `if (a === ${index}) return ${index}`
  )

  return inFunction(...guards, '', 'log(a)', '', 'return a')
}

const functionWithDepth = depth =>
  inFunction(
    'log(a)',
    '',
    `${'while (a) { '.repeat(depth)}log(a)${' }'.repeat(depth)}`
  )

const fileWithLines = count =>
  Array.from(
    { length: count },
    (_, index) => `export const v${index} = 0\n`
  ).join('')

const limits = [
  ['complexity', thresholds.complexity, functionWithPaths],
  ['max-depth', thresholds.maxDepth, functionWithDepth],
  ['max-params', thresholds.maxParams, functionWithParams],
  ['max-lines', thresholds.maxLines, fileWithLines],
  ['max-lines-per-function', thresholds.maxLinesPerFunction, functionWithLines]
]

describe('size limits', () => {
  for (const [rule, limit, build] of limits) {
    test(`${rule} accepts ${limit} and rejects ${limit + 1}`, async () => {
      assert.deepEqual(await ruleIds(base, build(limit)), [])
      assert.deepEqual(await ruleIds(base, build(limit + 1)), [rule])
    })
  }

  test('blank lines and comments do not count', async () => {
    const source = functionWithLines(
      thresholds.maxLinesPerFunction,
      '\n// note\n'
    )
    assert.deepEqual(await ruleIds(base, source), [])
  })

  for (const filePath of [
    'sample.test.ts',
    'tests/sample.ts',
    'src/Card.tsx'
  ]) {
    test(`${filePath} gets the higher function limit`, async () => {
      const limit = thresholds.maxLinesPerTestOrComponent
      const atLimit = functionWithLines(limit)
      const overLimit = functionWithLines(limit + 1)
      assert.deepEqual(await ruleIds(base, atLimit, filePath), [])
      assert.deepEqual(await ruleIds(base, overLimit, filePath), [
        'max-lines-per-function'
      ])
    })
  }
})

test('import-x/no-cycle reports a cycle of two files', async () => {
  const cwd = await realpath(await mkdtemp(join(tmpdir(), 'guardrails-')))
  const fileThatImports = (own, other) =>
    `import { ${other} } from './${other}'\n\nexport const ${own} = () => ${other}\n`
  await writeFile(join(cwd, 'a.ts'), fileThatImports('a', 'b'))
  await writeFile(join(cwd, 'b.ts'), fileThatImports('b', 'a'))
  const eslint = new ESLint({
    cwd,
    overrideConfigFile: true,
    overrideConfig: base
  })
  const [result] = await eslint.lintFiles(['a.ts'])
  assert.deepEqual(
    result.messages.map(message => message.ruleId),
    ['import-x/no-cycle']
  )
})

const longGuard = inFunction(
  'if (a > 1000 && Number.isInteger(a) && Number.isFinite(a) && a !== 4242) return',
  '',
  'log(a)'
)

describe('the lint-staged order leaves clean and stable code', () => {
  const formatAndFix = async source => {
    const options = {
      ...(await resolveConfig(import.meta.filename)),
      parser: 'typescript'
    }
    const formatted = await format(source, options)
    const { output } = await lintText(base, formatted, { fix: true })

    return format(output ?? formatted, options)
  }

  for (const { name, source } of [
    ...samples,
    { name: 'a long guard', source: longGuard }
  ]) {
    test(name, async () => {
      const once = await formatAndFix(source)
      const twice = await formatAndFix(once)
      const remaining = await ruleIds(base, once)
      assert.equal(twice, once)
      assert.ok(!remaining.includes(spacing) && !remaining.includes('curly'))
    })
  }
})
