'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product, Universe } from '@/lib/catalog'

export const MAX_CART_QTY = 20

const CART_STORAGE_KEY = 'kadora_cart_v2'
const WISHLIST_STORAGE_KEY = 'kadora_wishlist_v1'

type CartEntry = {
  key: string
  id: string
  selectedImage: string
  qty: number
}

export type CartLine = {
  key: string
  product: Product
  selectedImage: string
  qty: number
  lineTotal: number
}

type StoreValue = {
  universes: Universe[]
  products: Product[]
  refreshCatalog: () => Promise<void>
  lines: CartLine[]
  cartCount: number
  cartTotal: number
  addToCart: (id: string, selectedImage?: string) => void
  setQty: (key: string, qty: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  wishlist: string[]
  toggleWishlist: (id: string) => void
  showWishlistOnly: boolean
  setShowWishlistOnly: (value: boolean) => void
  selectedUniverse: string
  setSelectedUniverse: (id: string) => void
  query: string
  setQuery: (value: string) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) {
    throw new Error('useStore doit être utilisé à l’intérieur d’un StoreProvider')
  }
  return store
}

function makeCartKey(id: string, selectedImage: string) {
  return `${id}::${selectedImage}`
}

export function StoreProvider({
  children,
  initialUniverses,
  initialProducts,
}: {
  children: ReactNode
  initialUniverses: Universe[]
  initialProducts: Product[]
}) {
  const [universes, setUniverses] = useState<Universe[]>(initialUniverses)
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [entries, setEntries] = useState<CartEntry[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedUniverse, setSelectedUniverse] = useState<string>('all')
  const [showWishlistOnly, setShowWishlistOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY)
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as unknown
        if (Array.isArray(parsed)) {
          setEntries(
            parsed.filter(
              (item): item is CartEntry =>
                Boolean(item) &&
                typeof item.key === 'string' &&
                typeof item.id === 'string' &&
                typeof item.selectedImage === 'string' &&
                typeof item.qty === 'number' &&
                item.qty > 0,
            ),
          )
        }
      }
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as unknown
        if (Array.isArray(parsed)) {
          setWishlist(parsed.filter((item): item is string => typeof item === 'string'))
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries))
    } catch {
      // Ignore storage quota errors
    }
  }, [entries, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist, hydrated])

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )

  const announce = useCallback((message: string) => {
    // Alternating an invisible character makes a repeated identical message announce again.
    setAnnouncement((current) => (current === message ? `${message}\u200b` : message))
  }, [])

  const refreshCatalog = useCallback(async () => {
    try {
      const response = await fetch('/api/catalog', { cache: 'no-store' })
      if (!response.ok) return
      const data = (await response.json()) as {
        universes?: Universe[]
        products?: Product[]
      }
      if (Array.isArray(data.universes)) setUniverses(data.universes)
      if (Array.isArray(data.products)) setProducts(data.products)
    } catch {
      // Keep current catalog if network fails
    }
  }, [])

  const addToCart = useCallback(
    (id: string, selectedImage?: string) => {
      const product = productById.get(id)
      if (!product || product.stock <= 0) return
      const chosenImage = selectedImage || product.image
      const key = makeCartKey(id, chosenImage)
      const maxAllowed = Math.min(product.stock, MAX_CART_QTY)

      setEntries((current) => {
        const existing = current.find((entry) => entry.key === key)
        if (existing) {
          return current.map((entry) =>
            entry.key === key ? { ...entry, qty: Math.min(entry.qty + 1, maxAllowed) } : entry,
          )
        }
        return [...current, { key, id, selectedImage: chosenImage, qty: 1 }]
      })
      announce(`${product.name} ajouté au panier.`)
    },
    [announce, productById],
  )

  const setQty = useCallback(
    (key: string, qty: number) => {
      setEntries((current) => {
        if (qty <= 0) {
          return current.filter((entry) => entry.key !== key)
        }
        return current.map((entry) => {
          if (entry.key !== key) return entry
          const product = productById.get(entry.id)
          const maxAllowed = product ? Math.min(product.stock, MAX_CART_QTY) : MAX_CART_QTY
          return { ...entry, qty: Math.min(qty, maxAllowed) }
        })
      })
    },
    [productById],
  )

  const removeFromCart = useCallback(
    (key: string) => {
      setEntries((current) => {
        const target = current.find((entry) => entry.key === key)
        if (target) {
          const product = productById.get(target.id)
          if (product) announce(`${product.name} retiré du panier.`)
        }
        return current.filter((entry) => entry.key !== key)
      })
    },
    [announce, productById],
  )

  const clearCart = useCallback(() => {
    setEntries([])
  }, [])

  const toggleWishlist = useCallback(
    (id: string) => {
      const product = productById.get(id)
      if (!product) return
      const isSaved = wishlist.includes(id)
      setWishlist(isSaved ? wishlist.filter((item) => item !== id) : [...wishlist, id])
      announce(
        isSaved
          ? `${product.name} retiré de vos favoris.`
          : `${product.name} ajouté à vos favoris.`,
      )
    },
    [announce, productById, wishlist],
  )

  const lines = useMemo<CartLine[]>(
    () =>
      entries.flatMap((entry) => {
        const product = productById.get(entry.id)
        return product
          ? [
              {
                key: entry.key,
                product,
                selectedImage: entry.selectedImage || product.image,
                qty: entry.qty,
                lineTotal: product.price * entry.qty,
              },
            ]
          : []
      }),
    [entries, productById],
  )

  const cartCount = useMemo(
    () => entries.reduce((total, entry) => total + entry.qty, 0),
    [entries],
  )

  const cartTotal = useMemo(
    () => lines.reduce((total, line) => total + line.lineTotal, 0),
    [lines],
  )

  const value = useMemo<StoreValue>(
    () => ({
      universes,
      products,
      refreshCatalog,
      lines,
      cartCount,
      cartTotal,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWishlist,
      showWishlistOnly,
      setShowWishlistOnly,
      selectedUniverse,
      setSelectedUniverse,
      query,
      setQuery,
    }),
    [
      universes,
      products,
      refreshCatalog,
      lines,
      cartCount,
      cartTotal,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartOpen,
      wishlist,
      toggleWishlist,
      showWishlistOnly,
      selectedUniverse,
      query,
    ],
  )

  return (
    <StoreContext.Provider value={value}>
      {children}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </StoreContext.Provider>
  )
}
