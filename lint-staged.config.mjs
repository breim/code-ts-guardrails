import { join } from 'node:path'

const ignoreFile = join(import.meta.dirname, '.prettierignore')
const format = `prettier --write --ignore-path "${ignoreFile}"`

export default {
  '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': [
    format,
    'eslint --fix --max-warnings 0 --no-warn-ignored',
    format
  ],
  '*.{json,md,css,yml,yaml}': format
}
