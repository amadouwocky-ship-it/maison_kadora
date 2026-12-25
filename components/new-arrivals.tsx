'use client'

import { useMemo } from 'react'
import { Heart, SearchX } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { SectionHeading } from '@/components/section-heading'
import { useStore } from '@/components/store-provider'
import { cn } from '@/lib/utils'

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function NewArrivals() {
  const {
    universes,
    products,
    wishlist,
    showWishlistOnly,
    setShowWishlistOnly,
    selectedUniverse,
    setSelectedUniverse,
    query,
    setQuery,
  } = useStore()
  const normalizedQuery = normalize(query)
  const trimmedQuery = query.trim()

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedUniverse !== 'all' && product.universeId !== selectedUniverse) {
        return false
      }
      if (showWishlistOnly && !wishlist.includes(product.id)) {
        return false
      }
      if (normalizedQuery) {
        const haystack = normalize(
          `${product.name} ${product.keywords} ${product.description ?? ''}`,
        )
        if (!haystack.includes(normalizedQuery)) {
          return false
        }
      }
      return true
    })
  }, [products, selectedUniverse, showWishlistOnly, wishlist, normalizedQuery])

  const hasActiveFilters =
    selectedUniverse !== 'all' || showWishlistOnly || Boolean(normalizedQuery)

  const activeUniverse = useMemo(
    () => universes.find((u) => u.id === selectedUniverse) ?? null,
    [universes, selectedUniverse],
  )

  function resetAllFilters() {
    setSelectedUniverse('all')
    setShowWishlistOnly(false)
    setQuery('')
  }

  return (
    <section id="nouveautes" aria-labelledby="nouveautes-title" className="pt-12 pb-14 sm:pt-16 sm:pb-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="nouveautes-title" uppercase={false}>
          Nouveautés &amp; Coups de Cœur
        </SectionHeading>

        <div
          role="group"
          aria-label="Filtrer par univers"
          className="mt-6 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedUniverse('all')}
            aria-pressed={selectedUniverse === 'all'}
            className={cn(
              'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm',
              selectedUniverse === 'all'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-accent/50 bg-card text-foreground/80 hover:border-primary/60 hover:text-primary',
            )}
          >
            Tous
          </button>
          {universes.map((universe) => (
            <button
              key={universe.id}
              type="button"
              onClick={() => setSelectedUniverse(universe.id)}
              aria-pressed={selectedUniverse === universe.id}
              className={cn(
                'inline-flex h-9 items-center rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm',
                selectedUniverse === universe.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-accent/50 bg-card text-foreground/80 hover:border-primary/60 hover:text-primary',
              )}
            >
              {universe.name}
            </button>
          ))}
          {wishlist.length > 0 || showWishlistOnly ? (
            <button
              type="button"
              onClick={() => setShowWishlistOnly(!showWishlistOnly)}
              aria-pressed={showWishlistOnly}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors sm:text-sm',
                showWishlistOnly
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-accent/50 bg-card text-foreground/80 hover:border-primary/60 hover:text-primary',
              )}
            >
              <Heart className={cn('size-3.5', showWishlistOnly && 'fill-current')} aria-hidden />
              Favoris ({wishlist.length})
            </button>
          ) : null}
        </div>

        {activeUniverse && (activeUniverse.approachPhrase || activeUniverse.description) ? (
          <div
            role="status"
            className="mx-auto mt-6 max-w-2xl rounded-2xl border border-accent/60 bg-[#f4ead7] px-5 py-4 text-center shadow-xs"
          >
            <p className="font-serif text-base font-medium text-wine sm:text-lg">
              {activeUniverse.name}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/85">
              {activeUniverse.approachPhrase || activeUniverse.description}
            </p>
          </div>
        ) : null}

        {normalizedQuery ? (
          <p
            role="status"
            className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-muted-foreground"
          >
            {visibleProducts.length > 0
              ? `${visibleProducts.length} résultat${visibleProducts.length > 1 ? 's' : ''} pour`
              : 'Aucun résultat pour'}{' '}
            <span className="font-medium text-foreground">« {trimmedQuery} »</span>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-primary underline underline-offset-2 transition-colors hover:text-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Effacer la recherche
            </button>
          </p>
        ) : null}

        {visibleProducts.length === 0 ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-input bg-card/60 px-6 py-14 text-center">
            <SearchX className="size-7 text-primary" strokeWidth={1.5} aria-hidden />
            <p className="font-serif text-lg text-wine">
              {showWishlistOnly
                ? 'Aucun article dans vos favoris pour ces critères.'
                : 'Aucun trésor ne correspond à cette sélection.'}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Essayez un autre univers ou réinitialisez les filtres pour découvrir toute la
              collection.
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Voir toutes les nouveautés
              </button>
            ) : null}
          </div>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <li key={product.id} className="h-full">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
