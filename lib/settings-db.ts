import type { RowDataPacket } from 'mysql2/promise'
import { query } from '@/lib/db'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/settings'

type SettingRow = RowDataPacket & {
  setting_key: string
  setting_value: string
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await query<SettingRow>('SELECT setting_key, setting_value FROM site_settings')
    const map = new Map(rows.map((r) => [r.setting_key, r.setting_value]))
    return {
      phone: map.get('phone') || DEFAULT_SITE_SETTINGS.phone,
      email: map.get('email') || DEFAULT_SITE_SETTINGS.email,
      facebookUrl: map.get('facebook_url') || DEFAULT_SITE_SETTINGS.facebookUrl,
      instagramUrl: map.get('instagram_url') || DEFAULT_SITE_SETTINGS.instagramUrl,
      snapchatUrl: map.get('snapchat_url') || DEFAULT_SITE_SETTINGS.snapchatUrl,
      tiktokUrl: map.get('tiktok_url') || DEFAULT_SITE_SETTINGS.tiktokUrl,
      heroDesktopImage: map.get('hero_desktop_image') || DEFAULT_SITE_SETTINGS.heroDesktopImage,
      heroMobileVideo: map.get('hero_mobile_video') || DEFAULT_SITE_SETTINGS.heroMobileVideo,
    }
  } catch (error) {
    console.error('getSiteSettings error:', error)
    return DEFAULT_SITE_SETTINGS
  }
}
