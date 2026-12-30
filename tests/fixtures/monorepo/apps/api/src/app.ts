import type { Product } from '@shop/db'
import { Elysia } from 'elysia'

const catalog: Product[] = [{ id: 1, name: 'Lamp', price: 40 }]

export const app = new Elysia().get('/products', () => {
  const visible = catalog.filter(product => product.price > 0)
  return visible
})
