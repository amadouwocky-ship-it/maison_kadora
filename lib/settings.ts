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
  tiktokUrl: 'https://www.tiktok.com/@maisonkadora1?lang=fr',
  heroDesktopImage: '/images/hero-desktop.jpg',
  heroMobileVideo: '/videos/hero.mp4',
}
