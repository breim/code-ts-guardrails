import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import base from '../skills/code-ts-guardrails/templates/eslint/base.mjs'
import drizzle from '../skills/code-ts-guardrails/templates/eslint/drizzle.mjs'
import next from '../skills/code-ts-guardrails/templates/eslint/next.mjs'
import r3f from '../skills/code-ts-guardrails/templates/eslint/r3f.mjs'
import react from '../skills/code-ts-guardrails/templates/eslint/react.mjs'
import three from '../skills/code-ts-guardrails/templates/eslint/three.mjs'
import { ruleIds } from './lint.mjs'

const allocation = ['no-restricted-syntax']

const samples = [
  {
    name: 'three: new vector in setAnimationLoop',
    layer: three,
    source:
      'renderer.setAnimationLoop(() => mesh.position.copy(new THREE.Vector3()))',
    expected: allocation
  },
  {
    name: 'three: new vector in a function named animate',
    layer: three,
    source: 'export function animate() { mesh.position.copy(new Vector3()) }',
    expected: allocation
  },
  {
    name: 'three: clone in an update method',
    layer: three,
    source: 'export class Player { update() { this.next = this.now.clone() } }',
    expected: allocation
  },
  {
    name: 'three: reused vector',
    layer: three,
    source:
      'const next = new Vector3()\n\nexport function animate() { mesh.position.copy(next.set(1, 2, 3)) }',
    expected: []
  },
  {
    name: 'three: allocation in setup code',
    layer: three,
    source: 'export function createScene() { return new THREE.Scene() }',
    expected: []
  },
  {
    name: 'three: other classes in the loop',
    layer: three,
    source: 'export function update() { return new Map() }',
    expected: []
  },
  {
    name: 'r3f: new vector in useFrame',
    layer: r3f,
    source:
      'import { useFrame } from "@react-three/fiber"\n\nexport function Box() { useFrame(() => { ref.current.position.copy(new THREE.Vector3()) })\n\nreturn null }',
    filePath: 'Box.tsx',
    expected: ['@react-three/no-new-in-loop']
  },
  {
    name: 'react: conditional hook',
    layer: react,
    source:
      'import { useState } from "react"\n\nexport function Card(props: { on: boolean }) { if (props.on) useState(0)\n\nreturn null }',
    filePath: 'Card.tsx',
    expected: ['react-hooks/rules-of-hooks']
  },
  {
    name: 'react: an empty element with a closing tag',
    layer: react,
    source: 'export const card = <Card></Card>',
    filePath: 'Card.tsx',
    expected: ['@stylistic/jsx-self-closing-comp']
  },
  {
    name: 'react: a prop that is set to true',
    layer: react,
    source: 'export const card = <Card open={true} />',
    filePath: 'Card.tsx',
    expected: ['@stylistic/jsx-shorthand-boolean']
  },
  {
    name: 'react: a long fragment',
    layer: react,
    source: 'export const card = <React.Fragment><Card /></React.Fragment>',
    filePath: 'Card.tsx',
    expected: ['@stylistic/jsx-shorthand-fragment']
  },
  {
    name: 'react: a string in braces',
    layer: react,
    source: "export const card = <Card title={'Lamp'} />",
    filePath: 'Card.tsx',
    expected: ['@stylistic/jsx-curly-brace-presence']
  },
  {
    name: 'react: short JSX',
    layer: react,
    source: 'export const card = <><Card open title="Lamp" />{" "}</>',
    filePath: 'Card.tsx',
    expected: []
  },
  {
    name: 'next: plain img element',
    layer: next,
    source:
      'export default function Page() { return <img src="/logo.png" alt="Logo" /> }',
    filePath: 'app/page.tsx',
    expected: ['@next/next/no-img-element']
  },
  {
    name: 'drizzle: delete without where',
    layer: drizzle,
    source: 'export const clear = () => db.delete(users)',
    expected: ['drizzle/enforce-delete-with-where']
  },
  {
    name: 'drizzle: update without where in a transaction',
    layer: drizzle,
    source:
      'export const reset = () => tx.update(users).set({ active: false })',
    expected: ['drizzle/enforce-update-with-where']
  },
  {
    name: 'drizzle: delete with where',
    layer: drizzle,
    source:
      'export const remove = () => db.delete(users).where(eq(users.id, 1))',
    expected: []
  }
]

describe('stack layers on top of the base layer', () => {
  for (const { name, layer, source, filePath, expected } of samples) {
    test(name, async () => {
      const ids = await ruleIds([base, layer].flat(), source, filePath)
      assert.deepEqual(ids, expected)
    })
  }
})
