import type { RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

type UniverseRow = RowDataPacket & {
  id: string
  name: string
  description: string
  approach_phrase: string | null
  image: string
  image_alt: string
  sort_order: number
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const rows = await query<UniverseRow>(
      'SELECT id, name, description, approach_phrase, image, image_alt, sort_order FROM universes ORDER BY sort_order ASC, name ASC',
    )
    return NextResponse.json({
      universes: rows.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        approachPhrase: r.approach_phrase ?? '',
        image: r.image,
        imageAlt: r.image_alt,
        sortOrder: Number(r.sort_order),
      })),
    })
  } catch (error) {
    console.error('GET /api/admin/universes error:', error)
    return NextResponse.json(
      { error: 'Erreur lors du chargement des catégories.' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      id?: string
      name?: string
      description?: string
      approachPhrase?: string
      image?: string
      imageAlt?: string
      sortOrder?: number
    }

    const name = body.name?.trim() || ''
    const description = body.description?.trim() || ''
    const approachPhrase = body.approachPhrase?.trim() || ''
    const image = body.image?.trim() || '/images/univers-box.png'
    const imageAlt = body.imageAlt?.trim() || name
    const sortOrder = Math.floor(Number(body.sortOrder ?? 10))
    const id = (body.id?.trim() ? slugify(body.id) : slugify(name)) || `cat-${Date.now()}`

    if (!name || !description) {
      return NextResponse.json(
        { error: 'Le nom et la description sont obligatoires.' },
        { status: 400 },
      )
    }

    await query(
      `INSERT INTO universes (id, name, description, approach_phrase, image, image_alt, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, description, approachPhrase || null, image, imageAlt, sortOrder],
    )

    return NextResponse.json({ ok: true, id })
  } catch (error) {
    console.error('POST /api/admin/universes error:', error)
    return NextResponse.json(
      { error: 'Impossible de créer la catégorie (identifiant déjà utilisé).' },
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
      name?: string
      description?: string
      approachPhrase?: string
      image?: string
      imageAlt?: string
      sortOrder?: number
    }

    const id = body.id?.trim() || ''
    const name = body.name?.trim() || ''
    const description = body.description?.trim() || ''
    const approachPhrase = body.approachPhrase?.trim() || ''

    if (!id || !name || !description) {
      return NextResponse.json(
        { error: 'Identifiant, nom et description requis.' },
        { status: 400 },
      )
    }

    await query(
      `UPDATE universes
       SET name = ?, description = ?, approach_phrase = ?, image = ?, image_alt = ?, sort_order = ?
       WHERE id = ?`,
      [
        name,
        description,
        approachPhrase || null,
        body.image?.trim() || '/images/univers-box.png',
        body.imageAlt?.trim() || name,
        Math.floor(Number(body.sortOrder ?? 0)),
        id,
      ],
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/universes error:', error)
    return NextResponse.json({ error: 'Impossible de modifier la catégorie.' }, { status: 500 })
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

    const linked = await query<RowDataPacket & { cnt: number }>(
      'SELECT COUNT(*) AS cnt FROM products WHERE universe_id = ?',
      [id],
    )
    if (Number(linked[0]?.cnt ?? 0) > 0) {
      return NextResponse.json(
        {
          error:
            'Cette catégorie contient encore des produits. Déplacez ou supprimez ces produits avant de la supprimer.',
        },
        { status: 409 },
      )
    }

    await query('DELETE FROM universes WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/admin/universes error:', error)
    return NextResponse.json({ error: 'Impossible de supprimer la catégorie.' }, { status: 500 })
  }
}
