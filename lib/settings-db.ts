import type { RowDataPacket } from 'mysql2/promise'
import { query } from '@/lib/db'

export type SiteSettings = {
  phone: string
  email: string
  facebookUrl: string
  instagramUrl: string
  snapchatUrl: string
  tiktokUrl: string
  heroDesktopImage: string
  heroMobileVideo: string
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  phone: '+221 33 000 00 00',
  email: 'service@kadora.com',
  facebookUrl: 'https://www.facebook.com/',
  instagramUrl: 'https://www.instagram.com/',
  snapchatUrl: 'https://www.snapchat.com/',
  tiktokUrl: 'https://www.tiktok.com/',
  heroDesktopImage: '/images/hero-desktop.jpg',
  heroMobileVideo: '/videos/hero.mp4',
}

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
