'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Heart } from 'lucide-react'
import { useStore } from '@/components/store-provider'
import { formatPrice, type Product } from '@/lib/catalog'
import { cn } from '@/lib/utils'

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const [justAdded, setJustAdded] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const timerRef = useRef<number | null>(null)
  const saved = wishlist.includes(product.id)
  const outOfStock = product.stock <= 0

  const gallery = product.images && product.images.length > 0 ? product.images : [product.image]
  const currentImage = gallery[activeIndex] ?? product.image
  const hasMultiple = gallery.length > 1

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    [],
  )

  function handleAdd() {
    if (outOfStock) return
    addToCart(product.id, currentImage)
    setJustAdded(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1800)
  }

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-accent/45 bg-card p-2.5 shadow-[0_2px_10px_rgba(85,18,31,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/75 hover:shadow-[0_12px_28px_rgba(85,18,31,0.1)]">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <Image
          src={currentImage}
          alt={product.imageAlt}
          fill
          sizes="(min-width: 1024px) 280px, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Retirer ${product.name} des favoris`
              : `Ajouter ${product.name} aux favoris`
          }
          className={cn(
            'absolute top-2.5 right-2.5 z-10 flex size-9 items-center justify-center rounded-full border border-accent/40 bg-background/90 backdrop-blur-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            saved ? 'text-primary' : 'text-foreground/65',
          )}
        >
          <Heart
            className={cn('size-4', saved && 'fill-current')}
            strokeWidth={1.75}
            aria-hidden
          />
        </button>

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
              }
              aria-label={`Image précédente de ${product.name}`}
              className="absolute top-1/2 left-2 z-10 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground opacity-90 shadow-xs backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
              aria-label={`Image suivante de ${product.name}`}
              className="absolute top-1/2 right-2 z-10 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground opacity-90 shadow-xs backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
            <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-1">
              {gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Voir image ${idx + 1} de ${product.name}`}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    idx === activeIndex
                      ? 'w-4 bg-primary'
                      : 'w-1.5 bg-background/80 hover:bg-background',
                  )}
                />
              ))}
            </div>
          </>
        ) : null}

        {product.stock > 0 && product.stock <= 3 ? (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-background/90 px-2.5 py-0.5 text-[11px] font-medium text-wine backdrop-blur-sm">
            Plus que {product.stock}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col items-center px-1.5 pt-4 pb-1 text-center">
        <h3 className="font-serif text-[17px] leading-snug text-foreground sm:text-lg">
          {product.name}
        </h3>
        <p className="mt-1 text-sm font-medium tracking-wide text-foreground/75">
          {formatPrice(product.price)}
        </p>
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className={cn(
            'mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm',
            justAdded
              ? 'bg-accent text-accent-foreground'
              : 'bg-primary text-primary-foreground hover:bg-wine',
          )}
        >
          {outOfStock ? (
            'Épuisé'
          ) : justAdded ? (
            <>
              <Check className="size-4" aria-hidden />
              Ajouté
            </>
          ) : (
            <>
              <span className="sm:hidden">Ajouter</span>
              <span className="hidden sm:inline">Ajouter au panier</span>
            </>
          )}
        </button>
      </div>
    </article>
  )
}
