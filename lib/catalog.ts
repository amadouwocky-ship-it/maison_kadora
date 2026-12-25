export type Universe = {
  id: string
  name: string
  description: string
  approachPhrase?: string
  image: string
  imageAlt: string
}

export type Product = {
  id: string
  universeId: string
  name: string
  description?: string
  price: number
  image: string
  images?: string[]
  imageAlt: string
  keywords: string
  stock: number
}

export function formatPrice(value: number) {
  const amount = value.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0')
  return `${amount}\u00a0FCFA`
}
