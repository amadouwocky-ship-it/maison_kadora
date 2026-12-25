import type { RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getPool, query } from '@/lib/db'

export const dynamic = 'force-dynamic'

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
  sort_order: number
}

type ProductImageRow = RowDataPacket & {
  product_id: string
  image_data: string
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56)
}

function normalizeImages(images: unknown, fallbackImage?: string): string[] {
  const list = Array.isArray(images)
    ? images.filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
    : []
  if (list.length > 0) return list
  if (fallbackImage && fallbackImage.trim()) return [fallbackImage.trim()]
  return ['/images/product-bouquet.png']
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const [rows, imageRows] = await Promise.all([
      query<ProductRow>(
        `SELECT id, universe_id, name, description, price, image, image_alt, keywords, stock, sort_order
         FROM products
         ORDER BY sort_order ASC, created_at DESC`,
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

    return NextResponse.json({
      products: rows.map((r) => {
        const extra = imagesMap.get(r.id)
        const images = extra && extra.length > 0 ? extra : [r.image]
        return {
          id: r.id,
          universeId: r.universe_id,
          name: r.name,
          description: r.description ?? '',
          price: Number(r.price),
          image: images[0] ?? r.image,
          images,
          imageAlt: r.image_alt,
          keywords: r.keywords,
          stock: Number(r.stock),
          sortOrder: Number(r.sort_order),
        }
      }),
    })
  } catch (error) {
    console.error('GET /api/admin/products error:', error)
    return NextResponse.json({ error: 'Erreur lors du chargement des produits.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      id?: string
      universeId?: string
      name?: string
      description?: string
      price?: number
      image?: string
      images?: string[]
      imageAlt?: string
      keywords?: string
      stock?: number
    }

    const name = body.name?.trim() || ''
    const universeId = body.universeId?.trim() || ''
    const price = Number(body.price)
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 10)))
    const images = normalizeImages(body.images, body.image)
    const primaryImage = images[0]
    const imageAlt = body.imageAlt?.trim() || name
    const description = body.description?.trim() || ''
    const keywords = body.keywords?.trim() || ''
    const id = (body.id?.trim() ? slugify(body.id) : slugify(name)) || `prod-${Date.now()}`

    if (!name || !universeId || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: 'Nom, catégorie et prix positif sont obligatoires.' },
        { status: 400 },
      )
    }

    const connection = await getPool().getConnection()
    try {
      await connection.beginTransaction()
      await connection.execute(
        `INSERT INTO products (id, universe_id, name, description, price, image, image_alt, keywords, stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          universeId,
          name,
          description || null,
          Math.round(price),
          primaryImage,
          imageAlt,
          keywords,
          stock,
        ],
      )

      for (let i = 0; i < images.length; i++) {
        await connection.execute(
          `INSERT INTO product_images (product_id, image_data, sort_order) VALUES (?, ?, ?)`,
          [id, images[i], i],
        )
      }

      await connection.commit()
    } catch (txError) {
      await connection.rollback()
      throw txError
    } finally {
      connection.release()
    }

    return NextResponse.json({ ok: true, id })
  } catch (error) {
    console.error('POST /api/admin/products error:', error)
    return NextResponse.json(
      { error: 'Impossible d’ajouter le produit (identifiant déjà utilisé ou catégorie invalide).' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      id?: string
      universeId?: string
      name?: string
      description?: string
      price?: number
      image?: string
      images?: string[]
      imageAlt?: string
      keywords?: string
      stock?: number
    }

    const id = body.id?.trim() || ''
    const name = body.name?.trim() || ''
    const universeId = body.universeId?.trim() || ''
    const price = Number(body.price)
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 0)))
    const images = normalizeImages(body.images, body.image)
    const primaryImage = images[0]

    if (!id || !name || !universeId || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: 'Identifiant, nom, catégorie et prix positif requis.' },
        { status: 400 },
      )
    }

    const connection = await getPool().getConnection()
    try {
      await connection.beginTransaction()
      await connection.execute(
        `UPDATE products
         SET universe_id = ?, name = ?, description = ?, price = ?, image = ?, image_alt = ?, keywords = ?, stock = ?
         WHERE id = ?`,
        [
          universeId,
          name,
          body.description?.trim() || null,
          Math.round(price),
          primaryImage,
          body.imageAlt?.trim() || name,
          body.keywords?.trim() || '',
          stock,
          id,
        ],
      )

      await connection.execute('DELETE FROM product_images WHERE product_id = ?', [id])
      for (let i = 0; i < images.length; i++) {
        await connection.execute(
          `INSERT INTO product_images (product_id, image_data, sort_order) VALUES (?, ?, ?)`,
          [id, images[i], i],
        )
      }

      await connection.commit()
    } catch (txError) {
      await connection.rollback()
      throw txError
    } finally {
      connection.release()
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/products error:', error)
    return NextResponse.json({ error: 'Impossible de modifier le produit.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')?.trim() || ''
    if (!id) {
      return NextResponse.json({ error: 'Identifiant manquant.' }, { status: 400 })
    }

    await query('DELETE FROM products WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/admin/products error:', error)
    return NextResponse.json({ error: 'Impossible de supprimer le produit.' }, { status: 500 })
  }
}
