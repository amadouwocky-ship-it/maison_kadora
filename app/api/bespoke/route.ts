import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customerName?: unknown
      customerEmail?: unknown
      customerPhone?: unknown
      occasion?: unknown
      budget?: unknown
      message?: unknown
    }

    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : ''
    const customerEmail =
      typeof body.customerEmail === 'string' ? body.customerEmail.trim().toLowerCase() : ''
    const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : ''
    const occasion = typeof body.occasion === 'string' ? body.occasion.trim() : ''
    const budget = typeof body.budget === 'string' ? body.budget.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''

    if (customerName.length < 2) {
      return NextResponse.json({ error: 'Veuillez indiquer votre nom.' }, { status: 400 })
    }
    if (!EMAIL_PATTERN.test(customerEmail)) {
      return NextResponse.json(
        { error: 'Veuillez saisir une adresse e-mail valide.' },
        { status: 400 },
      )
    }
    if (customerPhone.length < 6) {
      return NextResponse.json(
        { error: 'Veuillez indiquer un numéro de téléphone.' },
        { status: 400 },
      )
    }
    if (!occasion) {
      return NextResponse.json({ error: 'Veuillez préciser l’occasion.' }, { status: 400 })
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Décrivez vos envies en quelques mots (10 caractères minimum).' },
        { status: 400 },
      )
    }

    await query(
      `INSERT INTO bespoke_requests (customer_name, customer_email, customer_phone, occasion, budget, message)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [customerName, customerEmail, customerPhone, occasion, budget || null, message],
    )

    return NextResponse.json({
      ok: true,
      message: 'Votre demande sur-mesure a bien été transmise.',
    })
  } catch (error) {
    console.error('POST /api/bespoke error:', error)
    return NextResponse.json(
      { error: 'Impossible d’envoyer votre demande pour le moment.' },
      { status: 500 },
    )
  }
}
