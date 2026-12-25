import type { RowDataPacket } from 'mysql2/promise'
import { query } from '@/lib/db'
import type { Product, Universe } from '@/lib/catalog'

type UniverseRow = RowDataPacket & {
  id: string
  name: string
  description: string
  approach_phrase: string | null
  image: string
  image_alt: string
}

type ProductRow = RowDataPacket & {
  id: string
  universe_id: string
  name: string
  description: string | null
  price: number
  image: string
  image_alt: string
  keywords: string
  stock: number
}

type ProductImageRow = RowDataPacket & {
  product_id: string
  image_data: string
}

export async function getUniverses(): Promise<Universe[]> {
  const rows = await query<UniverseRow>(
    'SELECT id, name, description, approach_phrase, image, image_alt FROM universes ORDER BY sort_order ASC, name ASC',
  )
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    approachPhrase: row.approach_phrase ?? undefined,
    image: row.image,
    imageAlt: row.image_alt,
  }))
}

export async function getProducts(options?: {
  universeId?: string
  search?: string
}): Promise<Product[]> {
  const conditions: string[] = []
  const params: (string | number)[] = []

  if (options?.universeId) {
    conditions.push('universe_id = ?')
    params.push(options.universeId)
  }

  if (options?.search) {
    const like = `%${options.search.trim()}%`
    conditions.push('(name LIKE ? OR keywords LIKE ? OR description LIKE ?)')
    params.push(like, like, like)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const [rows, imageRows] = await Promise.all([
    query<ProductRow>(
      `SELECT id, universe_id, name, description, price, image, image_alt, keywords, stock
       FROM products
       ${whereClause}
       ORDER BY sort_order ASC, created_at DESC`,
      params,
    ),
    query<ProductImageRow>(
      'SELECT product_id, image_data FROM product_images ORDER BY sort_order ASC, id ASC',
    ),
  ])

  const imagesMap = new Map<string, string[]>()
  for (const img of imageRows) {
    const list = imagesMap.get(img.product_id) ?? []
    list.push(img.image_data)
    imagesMap.set(img.product_id, list)
  }

  return rows.map((row) => {
    const extraImages = imagesMap.get(row.id)
    const images = extraImages && extraImages.length > 0 ? extraImages : [row.image]
    return {
      id: row.id,
      universeId: row.universe_id,
      name: row.name,
      description: row.description ?? undefined,
      price: Number(row.price),
      image: images[0] ?? row.image,
      images,
      imageAlt: row.image_alt,
      keywords: row.keywords,
      stock: Number(row.stock),
    }
  })
}
