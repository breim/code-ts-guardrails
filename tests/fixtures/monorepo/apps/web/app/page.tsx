import type { Product } from '@shop/db'
import { Viewer } from './viewer'

const featured: Product = { id: 1, name: 'Lamp', price: 40 }

export default function Page() {
  const title = featured.name.toUpperCase()
  return (
    <main>
      <h1>{title}</h1>
      <Viewer />
    </main>
  )
}
