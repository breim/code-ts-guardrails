import { ESLint } from 'eslint'

const unrelatedToSamples = new Set([
  'no-undef',
  '@typescript-eslint/no-unused-vars'
])

export async function lintText(layers, source, options = {}) {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: layers,
    ignore: false,
    fix: options.fix ?? false
  })
  const [result] = await eslint.lintText(source, {
    filePath: options.filePath ?? 'sample.ts'
  })

  return result
}

export async function ruleIds(layers, source, filePath) {
  const { messages } = await lintText(layers, source, { filePath })

  return messages
    .map(message => message.ruleId ?? message.message)
    .filter(id => !unrelatedToSamples.has(id))
}
