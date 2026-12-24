import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const siteDescription =
  'Fleurs, beauté et coffrets cadeaux d’exception. Maison Kadora compose bouquets, rituels de beauté et coffrets sur-mesure pour toutes les occasions, avec livraison express et paiement sécurisé.'

export const metadata: Metadata = {
  title: {
    default: 'Maison Kadora — L’Art d’Offrir | Fleurs, beauté et coffrets cadeaux',
    template: '%s | Maison Kadora',
  },
  description: siteDescription,
  applicationName: 'Maison Kadora',
  generator: 'v0.app',
  openGraph: {
    title: 'Maison Kadora — L’Art d’Offrir',
    description: siteDescription,
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Maison Kadora',
    images: ['/images/logo-maison-kadora.jpg'],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/images/logo-maison-kadora.jpg',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#faf5ec',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable} bg-background`}>
      <body className="font-sans">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
