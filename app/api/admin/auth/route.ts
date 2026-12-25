import { NextRequest, NextResponse } from 'next/server'
import { COOKIE_NAME, createAdminSessionValue, verifyAdminPin } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { pin?: unknown }
    const pin = typeof body.pin === 'string' ? body.pin : ''

    if (!verifyAdminPin(pin)) {
      return NextResponse.json({ error: 'Code incorrect.' }, { status: 401 })
    }

    const response = NextResponse.json({ ok: true })
    response.cookies.set(COOKIE_NAME, createAdminSessionValue(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365 * 5,
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Erreur de vérification.' }, { status: 400 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
