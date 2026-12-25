import { CartDrawer } from '@/components/cart-drawer'
import { Hero } from '@/components/hero'
import { NewArrivals } from '@/components/new-arrivals'
import { Newsletter } from '@/components/newsletter'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { StoreProvider } from '@/components/store-provider'
import { BespokeBanner } from '@/components/sur-mesure'
import { TrustBar } from '@/components/trust-bar'
import { Universes } from '@/components/universes'
import type { Product, Universe } from '@/lib/catalog'
import { getProducts, getUniverses } from '@/lib/catalog-db'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let universes: Universe[] = []
  let products: Product[] = []

  try {
    ;[universes, products] = await Promise.all([getUniverses(), getProducts()])
  } catch (error) {
    console.error('HomePage TiDB fetch error:', error)
  }

  return (
    <StoreProvider initialUniverses={universes} initialProducts={products}>
      <div className="flex min-h-dvh flex-col bg-background">
        <SiteHeader />
        <main className="flex-1">
          <Hero />
          <Universes universes={universes} />
          <NewArrivals />
          <BespokeBanner />
          <TrustBar />
          <Newsletter />
        </main>
        <SiteFooter />
        <CartDrawer />
      </div>
    </StoreProvider>
  )
}
