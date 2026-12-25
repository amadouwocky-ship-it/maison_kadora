import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { query } from '@/lib/db'
import { DEFAULT_SITE_SETTINGS } from '@/lib/settings'
import { getSiteSettings } from '@/lib/settings-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  const settings = await getSiteSettings()
  return NextResponse.json({ settings })
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    const body = (await request.json()) as Partial<typeof DEFAULT_SITE_SETTINGS>

    const entries: Array<[string, string]> = [
      ['phone', (body.phone ?? DEFAULT_SITE_SETTINGS.phone).trim()],
      ['email', (body.email ?? DEFAULT_SITE_SETTINGS.email).trim()],
      ['facebook_url', (body.facebookUrl ?? DEFAULT_SITE_SETTINGS.facebookUrl).trim()],
      ['instagram_url', (body.instagramUrl ?? DEFAULT_SITE_SETTINGS.instagramUrl).trim()],
      ['snapchat_url', (body.snapchatUrl ?? DEFAULT_SITE_SETTINGS.snapchatUrl).trim()],
      ['tiktok_url', (body.tiktokUrl ?? DEFAULT_SITE_SETTINGS.tiktokUrl).trim()],
      [
        'hero_desktop_image',
        (body.heroDesktopImage ?? DEFAULT_SITE_SETTINGS.heroDesktopImage).trim(),
      ],
      [
        'hero_mobile_video',
        (body.heroMobileVideo ?? DEFAULT_SITE_SETTINGS.heroMobileVideo).trim(),
      ],
    ]

    for (const [key, value] of entries) {
      await query(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value],
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('PATCH /api/admin/settings error:', error)
    return NextResponse.json(
      { error: 'Impossible d’enregistrer les paramètres.' },
      { status: 500 },
    )
  }
}
