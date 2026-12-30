import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { describe, test } from 'node:test'

const root = resolve(import.meta.dirname, '..')
const skillDirectory = join(root, 'skills/code-ts-guardrails')
const skill = await readFile(join(skillDirectory, 'SKILL.md'), 'utf8')
const guides = (await readdir(join(skillDirectory, 'references'))).map(name =>
  join(skillDirectory, 'references', name)
)
const documents = [
  join(root, 'README.md'),
  join(skillDirectory, 'SKILL.md'),
  ...guides
]

const frontmatterField = name =>
  skill.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1] ?? ''

describe('the skill format', () => {
  test('the name matches the directory and the spec', () => {
    const name = frontmatterField('name')
    assert.equal(name, basename(skillDirectory))
    assert.match(name, /^(?=.{1,64}$)[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  test('the description fits in 1024 characters', () => {
    const { length } = frontmatterField('description')
    assert.ok(length > 0 && length <= 1024)
  })

  test('SKILL.md has fewer than 500 lines', () => {
    assert.ok(skill.split('\n').length < 500)
  })

  test('SKILL.md links to each guide', () => {
    for (const guide of guides) {
      assert.ok(skill.includes(`(references/${basename(guide)})`), guide)
    }
  })
})

describe('links and paths', () => {
  for (const document of documents) {
    test(basename(document), async () => {
      const text = await readFile(document, 'utf8')
      const links = [...text.matchAll(/\]\((?!https?:)([^)#]+)\)/g)]
      const templates = [...text.matchAll(/`(\.\.\/templates\/[^`]*)`/g)]
      for (const [, path] of [...links, ...templates]) {
        assert.ok(existsSync(join(dirname(document), path)), path)
      }
    })
  }
})

test('the version table matches the versions that the tests use', async () => {
  const { devDependencies } = JSON.parse(
    await readFile(join(root, 'package.json'), 'utf8')
  )
  const rows = [...skill.matchAll(/^\| `([^`]+)` +\| (\d+\.\d+\.\S+)/gm)]
  assert.deepEqual(
    Object.fromEntries(rows.map(([, name, version]) => [name, version])),
    devDependencies
  )
})
