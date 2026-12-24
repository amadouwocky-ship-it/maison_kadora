'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { useStore } from '@/components/store-provider'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '#accueil', label: 'Accueil', current: true },
  { href: '#univers', label: 'Nos Catégories', current: false },
  { href: '#sur-mesure', label: 'À propos', current: false },
  { href: '#contact', label: 'Contact', current: false },
]

const iconButtonClasses =
  'inline-flex size-9 sm:size-10 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

const badgeClasses =
  'absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold leading-none text-accent-foreground'

export function SiteHeader() {
  const {
    cartCount,
    setCartOpen,
    wishlist,
    showWishlistOnly,
    setShowWishlistOnly,
    query,
    setQuery,
  } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus()
    }
  }, [searchOpen])

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMenuOpen(false)
    document.getElementById('nouveautes')?.scrollIntoView({ behavior: 'smooth' })
  }

  function closeSearch() {
    setSearchOpen(false)
    setQuery('')
  }

  function handleWishlistClick() {
    setShowWishlistOnly(!showWishlistOnly)
    document.getElementById('nouveautes')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-3 sm:px-6 lg:px-8">
        {/* Mobile menu button on the left */}
        <button
          type="button"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className={cn(iconButtonClasses, 'lg:hidden')}
        >
          {menuOpen ? (
            <X className="size-5" strokeWidth={1.6} aria-hidden />
          ) : (
            <Menu className="size-5" strokeWidth={1.6} aria-hidden />
          )}
        </button>

        {/* Centered brand on mobile, left-aligned on desktop */}
        <a
          href="#accueil"
          aria-label="Maison Kadora — retour en haut de page"
          className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <BrandMark />
        </a>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.current ? 'page' : undefined}
                  className={cn(
                    'relative py-1 transition-colors hover:text-primary',
                    link.current
                      ? 'font-medium text-primary after:absolute after:inset-x-0 after:-bottom-1 after:mx-auto after:h-px after:w-6 after:bg-accent'
                      : 'text-foreground/75',
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1.5">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} role="search" className="hidden items-center lg:flex">
              <label htmlFor="site-search" className="sr-only">
                Rechercher un produit
              </label>
              <input
                ref={searchInputRef}
                id="site-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') closeSearch()
                }}
                placeholder="Bouquet, coffret…"
                className="h-9 w-44 rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60 xl:w-56"
              />
            </form>
          ) : null}
          <button
            type="button"
            aria-label={searchOpen ? 'Fermer la recherche' : 'Rechercher'}
            aria-expanded={searchOpen}
            onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            className={iconButtonClasses}
          >
            {searchOpen ? (
              <X className="size-5" strokeWidth={1.6} aria-hidden />
            ) : (
              <Search className="size-5" strokeWidth={1.6} aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={handleWishlistClick}
            aria-pressed={showWishlistOnly}
            aria-label={`Filtrer par mes favoris (${wishlist.length})`}
            className={cn(iconButtonClasses, 'relative hidden sm:inline-flex', showWishlistOnly && 'bg-secondary')}
          >
            <Heart
              className={cn(
                'size-5',
                (wishlist.length > 0 || showWishlistOnly) && 'fill-primary text-primary',
              )}
              strokeWidth={1.6}
              aria-hidden
            />
            {wishlist.length > 0 ? <span className={badgeClasses}>{wishlist.length}</span> : null}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
            className={cn(iconButtonClasses, 'relative')}
          >
            <ShoppingBag className="size-5" strokeWidth={1.6} aria-hidden />
            {cartCount > 0 ? (
              <span key={cartCount} className={cn(badgeClasses, 'badge-pop')}>
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Mobile inline search bar when Search icon is toggled */}
      {searchOpen ? (
        <div className="border-t border-border bg-background px-4 py-2.5 lg:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="flex items-center gap-2">
            <label htmlFor="mobile-top-search" className="sr-only">
              Rechercher un produit
            </label>
            <input
              id="mobile-top-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un bouquet, un coffret…"
              className="h-10 flex-1 rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/80"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground"
            >
              OK
            </button>
          </form>
        </div>
      ) : null}

      {menuOpen ? (
        <div id="mobile-menu" className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6">
            <nav aria-label="Navigation mobile">
              <ul className="flex flex-col">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={link.current ? 'page' : undefined}
                      className={cn(
                        'block rounded-md px-2 py-3 text-base transition-colors hover:bg-secondary/70 hover:text-primary',
                        link.current ? 'font-medium text-primary' : 'text-foreground/85',
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      handleWishlistClick()
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-3 text-left text-base text-foreground/85 hover:bg-secondary/70 hover:text-primary"
                  >
                    <Heart className="size-4 text-primary" aria-hidden />
                    Mes Favoris ({wishlist.length})
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  )
}
