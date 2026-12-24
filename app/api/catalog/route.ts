import { NextRequest, NextResponse } from 'next/server'
import { getProducts, getUniverses } from '@/lib/catalog-db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const universeId = searchParams.get('universe')?.trim() || undefined
    const search = searchParams.get('q')?.trim() || undefined

    const [universes, products] = await Promise.all([
      getUniverses(),
      getProducts({ universeId, search }),
    ])

    return NextResponse.json({ universes, products })
  } catch (error) {
    console.error('GET /api/catalog error:', error)
    return NextResponse.json(
      { error: 'Impossible de charger le catalogue pour le moment.' },
      { status: 500 },
    )
  }
}
