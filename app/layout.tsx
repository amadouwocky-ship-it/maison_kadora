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
  'Fleurs, beauté, sacs, bijoux, chaussures, textile et coffrets cadeaux d’exception au Sénégal. Maison Kadora compose bouquets, rituels de beauté et coffrets sur-mesure à Dakar, avec livraison express.'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.maisonkadora.com'),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Maison Kadora — L’Art d’Offrir au Sénégal | Fleurs, beauté et coffrets cadeaux',
    template: '%s | Maison Kadora',
  },
  description: siteDescription,
  keywords: [
    'Maison Kadora',
    'Kadora',
    'Maison Kadora Sénégal',
    'Maison Kadora Dakar',
    'boutique cadeaux Dakar',
    'bouquets de fleurs Dakar',
    'coffrets cadeaux Sénégal',
    'beauté parfums Dakar',
    'sacs bijoux chaussures Dakar',
  ],
  applicationName: 'Maison Kadora',
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Maison Kadora — L’Art d’Offrir au Sénégal',
    description: siteDescription,
    url: 'https://www.maisonkadora.com',
    type: 'website',
    locale: 'fr_SN',
    siteName: 'Maison Kadora',
    images: ['/images/logo-maison-kadora.jpg'],
  },
  icons: {
    icon: [
      {
        url: '/images/logo-maison-kadora.jpg',
        type: 'image/jpeg',
      },
    ],
    shortcut: '/images/logo-maison-kadora.jpg',
    apple: '/images/logo-maison-kadora.jpg',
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
