import type { RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

const ALLOWED_STATUSES = new Set(['pending', 'confirmed', 'delivering', 'delivered', 'cancelled'])

type OrderRow = RowDataPacket & {
  id: number
  order_number: string
  customer_name: string
  customer_email: string | null
  customer_phone: string
  delivery_address: string
  notes: string | null
  total_amount: number
  status: string
  created_at: string
}

type OrderItemRow = RowDataPacket & {
  order_id: number
  product_id: string
  product_name: string
  selected_image: string | null
  product_fallback_image: string | null
  unit_price: number
  quantity: number
  line_total: number
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const [orderRows, itemRows] = await Promise.all([
      query<OrderRow>(
        `SELECT id, order_number, customer_name, customer_email, customer_phone,
                delivery_address, notes, total_amount, status, created_at
         FROM orders
         ORDER BY created_at DESC`,
      ),
      query<OrderItemRow>(
        `SELECT oi.order_id, oi.product_id, oi.product_name, oi.selected_image,
                p.image AS product_fallback_image,
                oi.unit_price, oi.quantity, oi.line_total
         FROM order_items oi
         LEFT JOIN products p ON p.id = oi.product_id`,
      ),
    ])

    const itemsByOrder = new Map<number, Array<{
      productId: string
      productName: string
      selectedImage: string
      unitPrice: number
      quantity: number
      lineTotal: number
    }>>()

    for (const item of itemRows) {
      const orderId = Number(item.order_id)
      const list = itemsByOrder.get(orderId) ?? []
      list.push({
        productId: item.product_id,
        productName: item.product_name,
        selectedImage: item.selected_image || item.product_fallback_image || '/images/product-bouquet.png',
        unitPrice: Number(item.unit_price),
        quantity: Number(item.quantity),
        lineTotal: Number(item.line_total),
      })
      itemsByOrder.set(orderId, list)
    }

    return NextResponse.json({
      orders: orderRows.map((o) => ({
        id: Number(o.id),
        orderNumber: o.order_number,
        customerName: o.customer_name,
        customerEmail: o.customer_email ?? '',
        customerPhone: o.customer_phone,
        deliveryAddress: o.delivery_address,
        notes: o.notes ?? '',
        totalAmount: Number(o.total_amount),
        status: o.status,
        createdAt: o.created_at,
        items: itemsByOrder.get(Number(o.id)) ?? [],
      })),
    })
  } catch (error) {
    console.error('GET /api/admin/orders error:', error)
    return NextResponse.json({ error: 'Erreur lors du chargement des commandes.' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as { id?: number; status?: string }
    const id = Number(body.id)
    const status = body.status?.trim() || ''

    if (!id || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Statut ou commande invalide.' }, { status: 400 })
    }

    await query('UPDATE orders SET status = ? WHERE id = ?', [status, id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/orders error:', error)
    return NextResponse.json({ error: 'Impossible de mettre à jour le statut.' }, { status: 500 })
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

    await query('DELETE FROM orders WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('DELETE /api/admin/orders error:', error)
    return NextResponse.json({ error: 'Impossible de supprimer la commande.' }, { status: 500 })
  }
}
