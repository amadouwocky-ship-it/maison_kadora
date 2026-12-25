import crypto from 'node:crypto'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { NextRequest, NextResponse } from 'next/server'
import { getPool } from '@/lib/db'

type OrderItemInput = {
  id?: unknown
  qty?: unknown
  selectedImage?: unknown
}

type ProductDbRow = RowDataPacket & {
  id: string
  name: string
  price: number
  image: string
  stock: number
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `KAD-${datePart}-${randomPart}`
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customerName?: unknown
      customerEmail?: unknown
      customerPhone?: unknown
      deliveryAddress?: unknown
      notes?: unknown
      items?: unknown
    }

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : ''
    const customerEmail =
      typeof body.customerEmail === 'string' && body.customerEmail.trim()
        ? body.customerEmail.trim().toLowerCase()
        : null
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : ''
    const deliveryAddress =
      typeof body.deliveryAddress === 'string' ? body.deliveryAddress.trim() : ''
    const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
    const rawItems = Array.isArray(body.items) ? (body.items as OrderItemInput[]) : []

    if (customerName.length < 2) {
      return NextResponse.json(
        { error: 'Veuillez indiquer votre nom et prénom.' },
        { status: 400 },
      )
    }
    if (customerPhone.length < 6) {
      return NextResponse.json(
        { error: 'Veuillez saisir un numéro de téléphone valide.' },
        { status: 400 },
      )
    }
    if (deliveryAddress.length < 4) {
      return NextResponse.json(
        { error: 'Veuillez préciser l’adresse de livraison.' },
        { status: 400 },
      )
    }

    const normalizedItems = rawItems
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id.trim() : '',
        qty: typeof item.qty === 'number' ? Math.floor(item.qty) : 0,
        selectedImage:
          typeof item.selectedImage === 'string' && item.selectedImage.trim()
            ? item.selectedImage.trim()
            : '',
      }))
      .filter((item) => item.id && item.qty > 0 && item.qty <= 20)

    if (normalizedItems.length === 0) {
      return NextResponse.json({ error: 'Votre panier est vide.' }, { status: 400 })
    }

    const connection = await getPool().getConnection()
    try {
      await connection.beginTransaction()

      const ids = Array.from(new Set(normalizedItems.map((item) => item.id)))
      const placeholders = ids.map(() => '?').join(', ')
      const [productRows] = await connection.execute<ProductDbRow[]>(
        `SELECT id, name, price, image, stock FROM products WHERE id IN (${placeholders}) FOR UPDATE`,
        ids,
      )

      const productMap = new Map(productRows.map((row) => [row.id, row]))

      // Aggregate total qty per product id to check stock accurately
      const qtyByProduct = new Map<string, number>()
      for (const item of normalizedItems) {
        qtyByProduct.set(item.id, (qtyByProduct.get(item.id) ?? 0) + item.qty)
      }

      for (const [productId, totalQty] of qtyByProduct.entries()) {
        const product = productMap.get(productId)
        if (!product) {
          await connection.rollback()
          return NextResponse.json(
            { error: 'Un des articles sélectionnés n’est plus disponible.' },
            { status: 400 },
          )
        }
        if (product.stock < totalQty) {
          await connection.rollback()
          return NextResponse.json(
            {
              error: `Stock insuffisant pour « ${product.name} » (${product.stock} disponible${product.stock > 1 ? 's' : ''}).`,
            },
            { status: 409 },
          )
        }
      }

      let totalAmount = 0
      const resolvedLines: Array<{
        productId: string
        productName: string
        selectedImage: string
        unitPrice: number
        quantity: number
        lineTotal: number
      }> = []

      for (const item of normalizedItems) {
        const product = productMap.get(item.id)!
        const unitPrice = Number(product.price)
        const lineTotal = unitPrice * item.qty
        totalAmount += lineTotal
        resolvedLines.push({
          productId: product.id,
          productName: product.name,
          selectedImage: item.selectedImage || product.image,
          unitPrice,
          quantity: item.qty,
          lineTotal,
        })
      }

      const orderNumber = generateOrderNumber()
      const [orderResult] = await connection.execute<ResultSetHeader>(
        `INSERT INTO orders (order_number, customer_name, customer_email, customer_phone, delivery_address, notes, total_amount, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          notes || null,
          totalAmount,
        ],
      )

      const orderId = orderResult.insertId

      for (const line of resolvedLines) {
        await connection.execute(
          `INSERT INTO order_items (order_id, product_id, product_name, selected_image, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            line.productId,
            line.productName,
            line.selectedImage,
            line.unitPrice,
            line.quantity,
            line.lineTotal,
          ],
        )
      }

      for (const [productId, totalQty] of qtyByProduct.entries()) {
        await connection.execute(`UPDATE products SET stock = stock - ? WHERE id = ?`, [
          totalQty,
          productId,
        ])
      }

      // Upsert customer by phone
      const [existingCust] = await connection.execute<RowDataPacket[]>(
        'SELECT id FROM customers WHERE phone = ? LIMIT 1',
        [customerPhone],
      )
      if (existingCust.length > 0) {
        await connection.execute(
          'UPDATE customers SET full_name = ?, address = ?, email = COALESCE(?, email) WHERE id = ?',
          [customerName, deliveryAddress, customerEmail, existingCust[0].id],
        )
      } else {
        await connection.execute(
          'INSERT INTO customers (full_name, email, phone, address) VALUES (?, ?, ?, ?)',
          [customerName, customerEmail, customerPhone, deliveryAddress],
        )
      }

      await connection.commit()

      return NextResponse.json({
        ok: true,
        orderNumber,
        totalAmount,
      })
    } catch (txError) {
      await connection.rollback()
      throw txError
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error('POST /api/orders error:', error)
    return NextResponse.json(
      { error: 'Impossible d’enregistrer votre commande pour le moment.' },
      { status: 500 },
    )
  }
}
