import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  const envConfigured = Boolean(
    process.env.TIDB_HOST && process.env.TIDB_USER && process.env.TIDB_PASSWORD,
  )

  if (!envConfigured) {
    return NextResponse.json(
      {
        ok: false,
        envConfigured: false,
        error:
          'Variables TIDB_HOST, TIDB_USER ou TIDB_PASSWORD manquantes sur Vercel (Settings -> Environment Variables).',
      },
      { status: 500 },
    )
  }

  try {
    await query('SELECT 1 AS ok')
    return NextResponse.json({
      ok: true,
      envConfigured: true,
      database: process.env.TIDB_DATABASE || 'kadora',
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown TiDB error'
    console.error('GET /api/health error:', error)
    return NextResponse.json(
      {
        ok: false,
        envConfigured: true,
        error: message,
      },
      { status: 500 },
    )
  }
}
