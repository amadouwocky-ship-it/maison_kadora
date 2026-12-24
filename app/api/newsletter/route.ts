import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: unknown }
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: 'Veuillez saisir une adresse e-mail valide (ex. nom@exemple.com).' },
        { status: 400 },
      )
    }

    await query(
      `INSERT INTO newsletter_subscribers (email)
       VALUES (?)
       ON DUPLICATE KEY UPDATE email = VALUES(email)`,
      [email],
    )

    return NextResponse.json({
      ok: true,
      email,
      message: 'Inscription confirmée.',
    })
  } catch (error) {
    console.error('POST /api/newsletter error:', error)
    return NextResponse.json(
      { error: 'Une erreur est survenue lors de l’inscription. Veuillez réessayer.' },
      { status: 500 },
    )
  }
}
