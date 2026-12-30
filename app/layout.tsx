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
  'Vêtements, sacs, bijoux, chaussures, fleurs, beauté et coffrets cadeaux d’exception au Sénégal. Maison Kadora vous habille et compose vos coffrets sur-mesure à Dakar, avec livraison express.'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.maisonkadora.com'),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Maison Kadora — L’Art d’Offrir | Vêtements, sacs, bijoux & coffrets',
    template: '%s | Maison Kadora',
  },
  description: siteDescription,
  keywords: [
    'Maison Kadora',
    'Kadora',
    'Maison Kadora Sénégal',
    'Maison Kadora Dakar',
    'vêtements Dakar',
    'boutique vêtements Sénégal',
    'sacs bijoux chaussures Dakar',
    'coffrets cadeaux Sénégal',
    'bouquets de fleurs Dakar',
  ],
  applicationName: 'Maison Kadora',
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'JQzt37ci9SDKto4qvxxQKKckIp36mFMNVQ1F7xxDOW8',
  },
  openGraph: {
    title: 'Maison Kadora — Vêtements, sacs, bijoux & coffrets au Sénégal',
    description: siteDescription,
    url: 'https://www.maisonkadora.com',
    type: 'website',
    locale: 'fr_SN',
    siteName: 'Maison Kadora',
    images: ['/images/logo-maison-kadora.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon-48x48.png',
    apple: '/icon-192.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Maison Kadora',
  url: 'https://www.maisonkadora.com',
  logo: 'https://www.maisonkadora.com/images/logo-maison-kadora.jpg',
  image: 'https://www.maisonkadora.com/images/hero-desktop.jpg',
  description: siteDescription,
  email: 'service@kadora.com',
  telephone: '+221330000000',
  priceRange: 'FCFA',
  sameAs: ['https://www.tiktok.com/@maisonkadora1?lang=fr'],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Dakar',
    addressCountry: 'SN',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable} bg-background`}>
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
