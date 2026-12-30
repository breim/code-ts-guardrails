import { defineConfig } from 'eslint/config'

const loopName = '/^(animate|tick|update|fixedUpdate|render|loop|step)$/'

const frameLoop = `:matches(${[
  'CallExpression[callee.property.name="setAnimationLoop"]',
  'CallExpression[callee.name="requestAnimationFrame"]',
  `FunctionDeclaration[id.name=${loopName}]`,
  `VariableDeclarator[id.name=${loopName}]`,
  `MethodDefinition[key.name=${loopName}]`
].join(', ')})`

const mathTypes =
  '/^(Vector[234]|Matrix[34]|Quaternion|Euler|Color|Box[23]|Sphere|Plane|Ray|Raycaster)$/'

const allocations = [
  'NewExpression[callee.object.name="THREE"]',
  `NewExpression[callee.name=${mathTypes}]`,
  'CallExpression[callee.property.name="clone"][arguments.length=0]'
]

export default defineConfig({
  rules: {
    'no-restricted-syntax': [
      'error',
      ...allocations.map(allocation => ({
        selector: `${frameLoop} ${allocation}`,
        message:
          'Do not allocate in the frame loop. Create the object once and reuse it with set() or copy().'
      }))
    ]
  }
})
