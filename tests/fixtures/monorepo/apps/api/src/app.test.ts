import { expect, test } from 'bun:test'
import { app } from './app'

test('lists the visible products', async () => {
  const response = await app.handle(new Request('http://localhost/products'))
  expect(await response.json()).toHaveLength(1)
})
