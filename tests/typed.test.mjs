import assert from 'node:assert/strict'
import { mkdtemp, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { rm } from 'node:fs/promises'
import { ESLint } from 'eslint'
import base from '../skills/code-ts-guardrails/templates/eslint/base.mjs'
import typed from '../skills/code-ts-guardrails/templates/eslint/typed.mjs'

const save = 'declare function save(): Promise<void>\n\n'
const rule = '@typescript-eslint/no-floating-promises'

const samples = [
  ['missing.ts', `${save}export const run = () => {\n  save()\n}\n`, [rule]],
  [
    'awaited.ts',
    `${save}export const run = async () => {\n  await save()\n}\n`,
    []
  ],
  ['ignored.ts', `${save}export const run = () => {\n  void save()\n}\n`, []],
  ['tool.config.ts', `${save}save()\n`, []]
]

describe('the typed layer', () => {
  let cwd

  before(async () => {
    cwd = await realpath(await mkdtemp(join(tmpdir(), 'guardrails-typed-')))
    const tsconfig = { compilerOptions: { strict: true, types: [] } }
    await writeFile(join(cwd, 'tsconfig.json'), JSON.stringify(tsconfig))
    for (const [name, source] of samples) {
      await writeFile(join(cwd, name), source)
    }
  })

  after(() => rm(cwd, { recursive: true }))

  for (const [name, , expected] of samples) {
    test(name, async () => {
      const eslint = new ESLint({
        cwd,
        overrideConfigFile: true,
        overrideConfig: [base, typed].flat()
      })
      const [result] = await eslint.lintFiles([name])
      assert.deepEqual(
        result.messages.map(message => message.ruleId ?? message.message),
        expected
      )
    })
  }
})
