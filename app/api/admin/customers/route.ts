import type { RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

type CustomerRow = RowDataPacket & {
  id: number
  full_name: string
  email: string
  phone: string
  address: string | null
  notes: string | null
  created_at: string
  orders_count: number | string
  total_spent: number | string
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const rows = await query<CustomerRow>(
      `SELECT c.id, c.full_name, c.email, c.phone, c.address, c.notes, c.created_at,
              COUNT(o.id) AS orders_count,
              COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
       FROM customers c
       LEFT JOIN orders o
         ON o.customer_phone = c.phone
         OR (c.email IS NOT NULL AND c.email <> '' AND LOWER(o.customer_email) = LOWER(c.email))
       GROUP BY c.id, c.full_name, c.email, c.phone, c.address, c.notes, c.created_at
       ORDER BY c.created_at DESC`,
    )

    return NextResponse.json({
      customers: rows.map((r) => ({
        id: Number(r.id),
        fullName: r.full_name,
        email: r.email ?? '',
        phone: r.phone,
        address: r.address ?? '',
        notes: r.notes ?? '',
        createdAt: r.created_at,
        ordersCount: Number(r.orders_count),
        totalSpent: Number(r.total_spent),
      })),
    })
  } catch (error) {
    console.error('GET /api/admin/customers error:', error)
    return NextResponse.json({ error: 'Erreur lors du chargement des clients.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as {
      fullName?: string
      email?: string
      phone?: string
      address?: string
      notes?: string
    }

    const fullName = body.fullName?.trim() || ''
    const email = body.email?.trim().toLowerCase() || ''
    const phone = body.phone?.trim() || ''

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: 'Nom, e-mail et téléphone sont obligatoires.' },
        { status: 400 },
      )
    }

    await query(
      `INSERT INTO customers (full_name, email, phone, address, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [fullName, email, phone, body.address?.trim() || null, body.notes?.trim() || null],
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('POST /api/admin/customers error:', error)
    return NextResponse.json(
      { error: 'Impossible d’ajouter le client (e-mail déjà enregistré).' },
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
      id?: number
      fullName?: string
      email?: string
      phone?: string
      address?: string
      notes?: string
    }

    const id = Number(body.id)
    const fullName = body.fullName?.trim() || ''
    const email = body.email?.trim().toLowerCase() || ''
    const phone = body.phone?.trim() || ''

    if (!id || !fullName || !email || !phone) {
      return NextResponse.json(
        { error: 'Identifiant, nom, e-mail et téléphone requis.' },
        { status: 400 },
      )
    }

    await query(
      `UPDATE customers
       SET full_name = ?, email = ?, phone = ?, address = ?, notes = ?
       WHERE id = ?`,
      [fullName, email, phone, body.address?.trim() || null, body.notes?.trim() || null, id],
    )

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/customers error:', error)
    return NextResponse.json({ error: 'Impossible de modifier le client.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const { searchParams } = new URL(request.url)
    const id = Number(searchParams.get('id'))
    if (!id) {
      return NextResponse.json({ error: 'Identifiant manquant.' }, { status: 400 })
    }

    await query('DELETE FROM customers WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/admin/customers error:', error)
    return NextResponse.json({ error: 'Impossible de supprimer le client.' }, { status: 500 })
  }
}
