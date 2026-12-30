'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  FolderTree,
  ImagePlus,
  LayoutDashboard,
  Lock,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { SalesChart, type SalesPoint } from '@/components/admin/sales-chart'
import { formatPrice } from '@/lib/catalog'
import { cn } from '@/lib/utils'

type TabId = 'overview' | 'orders' | 'products' | 'categories' | 'clients' | 'journal' | 'settings'

type OverviewData = {
  kpis: {
    totalRevenue: number
    totalOrders: number
    pendingOrders: number
    totalCustomers: number
    totalProducts: number
  }
  currentYear: number
  previousYear: number
  monthlySeries: SalesPoint[]
  annualSeries: SalesPoint[]
}

type AdminProduct = {
  id: string
  universeId: string
  name: string
  description: string
  price: number
  image: string
  images: string[]
  imageAlt: string
  keywords: string
  stock: number
}

type AdminUniverse = {
  id: string
  name: string
  description: string
  approachPhrase: string
  image: string
  imageAlt: string
  sortOrder: number
}

type AdminCustomer = {
  id: number
  fullName: string
  email: string
  phone: string
  address: string
  notes: string
  ordersCount: number
  totalSpent: number
}

type AdminOrder = {
  id: number
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  deliveryAddress: string
  notes: string
  totalAmount: number
  status: string
  createdAt: string
  items: Array<{
    productId: string
    productName: string
    selectedImage: string
    unitPrice: number
    quantity: number
    lineTotal: number
  }>
}

type AdminJournal = {
  id: number
  title: string
  category: string
  content: string
  entryDate: string
  createdAt: string
}

const ORDER_STATUSES: Record<string, { label: string; className: string }> = {
  pending: { label: 'En attente', className: 'bg-accent/25 text-accent-foreground' },
  confirmed: { label: 'Confirmée', className: 'bg-secondary text-wine' },
  delivering: { label: 'En livraison', className: 'bg-primary/15 text-primary' },
  delivered: { label: 'Livrée', className: 'bg-emerald-100 text-emerald-900' },
  cancelled: { label: 'Annulée', className: 'bg-destructive/15 text-destructive' },
}

const inputClasses =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60'

const primaryBtn =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-wine disabled:opacity-60'

async function readAndCompressImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Lecture impossible'))
    reader.readAsDataURL(file)
  })

  if (file.size <= 350 * 1024) {
    return dataUrl
  }

  return new Promise<string>((resolve) => {
    const img = new window.Image()
    img.onload = () => {
      const maxDim = 1200
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/webp', 0.85))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

export function AdminDashboard() {
  const router = useRouter()
  const [tab, setTab] = useState<TabId>('overview')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [universes, setUniverses] = useState<AdminUniverse[]>([])
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [journals, setJournals] = useState<AdminJournal[]>([])

  // Product form state
  const [productFormOpen, setProductFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [pName, setPName] = useState('')
  const [pUniverseId, setPUniverseId] = useState('')
  const [pPrice, setPPrice] = useState('')
  const [pStock, setPStock] = useState('10')
  const [pImages, setPImages] = useState<string[]>([])
  const [pKeywords, setPKeywords] = useState('')
  const [pDescription, setPDescription] = useState('')
  const [readingImages, setReadingImages] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Category form state
  const [catFormOpen, setCatFormOpen] = useState(false)
  const [editingCatId, setEditingCatId] = useState<string | null>(null)
  const [cName, setCName] = useState('')
  const [cDescription, setCDescription] = useState('')
  const [cApproachPhrase, setCApproachPhrase] = useState('')
  const [cImage, setCImage] = useState('')
  const [cSortOrder, setCSortOrder] = useState('1')
  const [readingCatImage, setReadingCatImage] = useState(false)
  const catFileInputRef = useRef<HTMLInputElement>(null)

  // Client form state
  const [clientFormOpen, setClientFormOpen] = useState(false)
  const [editingClientId, setEditingClientId] = useState<number | null>(null)
  const [clName, setClName] = useState('')
  const [clEmail, setClEmail] = useState('')
  const [clPhone, setClPhone] = useState('')
  const [clAddress, setClAddress] = useState('')
  const [clNotes, setClNotes] = useState('')

  // Journal form state
  const [journalFormOpen, setJournalFormOpen] = useState(false)
  const [editingJournalId, setEditingJournalId] = useState<number | null>(null)
  const [jTitle, setJTitle] = useState('')
  const [jCategory, setJCategory] = useState('Général')
  const [jDate, setJDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [jContent, setJContent] = useState('')

  // Store settings state ("Ma Boutique")
  const [sPhone, setSPhone] = useState('+221 33 000 00 00')
  const [sEmail, setSEmail] = useState('service@kadora.com')
  const [sFacebook, setSFacebook] = useState('https://www.facebook.com/')
  const [sInstagram, setSInstagram] = useState('https://www.instagram.com/')
  const [sSnapchat, setSSnapchat] = useState('https://www.snapchat.com/')
  const [sTiktok, setSTiktok] = useState('https://www.tiktok.com/@maisonkadora1?lang=fr')
  const [sHeroImage, setSHeroImage] = useState('/images/hero-desktop.jpg')
  const [sHeroVideo, setSHeroVideo] = useState('/videos/hero.mp4')
  const [savingSettings, setSavingSettings] = useState(false)
  const heroImageInputRef = useRef<HTMLInputElement>(null)
  const heroVideoInputRef = useRef<HTMLInputElement>(null)

  const notify = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text })
    window.setTimeout(() => setFeedback(null), 4000)
  }

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [ovRes, prRes, unRes, cuRes, orRes, joRes, stRes] = await Promise.all([
        fetch('/api/admin/overview', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/admin/universes', { cache: 'no-store' }),
        fetch('/api/admin/customers', { cache: 'no-store' }),
        fetch('/api/admin/orders', { cache: 'no-store' }),
        fetch('/api/admin/journals', { cache: 'no-store' }),
        fetch('/api/admin/settings', { cache: 'no-store' }),
      ])

      if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData)
      if (prRes.ok) {
        const d = (await prRes.json()) as { products: AdminProduct[] }
        setProducts(d.products)
      }
      if (unRes.ok) {
        const d = (await unRes.json()) as { universes: AdminUniverse[] }
        setUniverses(d.universes)
        if (!pUniverseId && d.universes[0]) setPUniverseId(d.universes[0].id)
      }
      if (cuRes.ok) {
        const d = (await cuRes.json()) as { customers: AdminCustomer[] }
        setCustomers(d.customers)
      }
      if (orRes.ok) {
        const d = (await orRes.json()) as { orders: AdminOrder[] }
        setOrders(d.orders)
      }
      if (joRes.ok) {
        const d = (await joRes.json()) as { journals: AdminJournal[] }
        setJournals(d.journals)
      }
      if (stRes.ok) {
        const d = (await stRes.json()) as {
          settings?: {
            phone: string
            email: string
            facebookUrl: string
            instagramUrl: string
            snapchatUrl: string
            tiktokUrl: string
            heroDesktopImage: string
            heroMobileVideo: string
          }
        }
        if (d.settings) {
          setSPhone(d.settings.phone)
          setSEmail(d.settings.email)
          setSFacebook(d.settings.facebookUrl)
          setSInstagram(d.settings.instagramUrl)
          setSSnapchat(d.settings.snapchatUrl)
          setSTiktok(d.settings.tiktokUrl)
          setSHeroImage(d.settings.heroDesktopImage)
          setSHeroVideo(d.settings.heroMobileVideo)
        }
      }
    } catch {
      notify('err', 'Erreur lors du chargement des données.')
    } finally {
      setLoading(false)
    }
  }, [pUniverseId])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  // --- Product handlers ---
  function openNewProduct() {
    setEditingProductId(null)
    setPName('')
    setPUniverseId(universes[0]?.id ?? '')
    setPPrice('')
    setPStock('10')
    setPImages([])
    setPKeywords('')
    setPDescription('')
    setProductFormOpen(true)
  }

  function openEditProduct(p: AdminProduct) {
    setEditingProductId(p.id)
    setPName(p.name)
    setPUniverseId(p.universeId)
    setPPrice(String(p.price))
    setPStock(String(p.stock))
    setPImages(p.images && p.images.length > 0 ? p.images : [p.image])
    setPKeywords(p.keywords)
    setPDescription(p.description)
    setProductFormOpen(true)
  }

  async function handleProductFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setReadingImages(true)
    try {
      const encoded = await Promise.all(files.map((file) => readAndCompressImage(file)))
      setPImages((prev) => [...prev, ...encoded])
    } catch {
      notify('err', 'Impossible de lire une ou plusieurs images.')
    } finally {
      setReadingImages(false)
    }
  }

  function setPrimaryImage(index: number) {
    setPImages((prev) => {
      if (index <= 0 || index >= prev.length) return prev
      const chosen = prev[index]
      return [chosen, ...prev.filter((_, i) => i !== index)]
    })
  }

  function removeProductImage(index: number) {
    setPImages((prev) => prev.filter((_, i) => i !== index))
  }

  async function saveProduct(e: FormEvent) {
    e.preventDefault()
    if (pImages.length === 0) {
      notify('err', 'Veuillez choisir au moins une image pour le produit.')
      return
    }
    const method = editingProductId ? 'PATCH' : 'POST'
    const res = await fetch('/api/admin/products', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingProductId ?? undefined,
        name: pName,
        universeId: pUniverseId,
        price: Number(pPrice),
        stock: Number(pStock),
        image: pImages[0],
        images: pImages,
        imageAlt: pName,
        keywords: pKeywords,
        description: pDescription,
      }),
    })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      notify('err', data.error || 'Erreur lors de la sauvegarde.')
      return
    }
    setProductFormOpen(false)
    notify('ok', editingProductId ? 'Produit mis à jour.' : 'Produit ajouté.')
    void loadAll()
  }

  async function deleteProduct(id: string) {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) {
      notify('ok', 'Produit supprimé.')
      void loadAll()
    }
  }

  // --- Category handlers ---
  function openNewCategory() {
    setEditingCatId(null)
    setCName('')
    setCDescription('')
    setCApproachPhrase('')
    setCImage('')
    setCSortOrder(String(universes.length + 1))
    setCatFormOpen(true)
  }

  function openEditCategory(u: AdminUniverse) {
    setEditingCatId(u.id)
    setCName(u.name)
    setCDescription(u.description)
    setCApproachPhrase(u.approachPhrase || '')
    setCImage(u.image)
    setCSortOrder(String(u.sortOrder))
    setCatFormOpen(true)
  }

  async function handleCategoryFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setReadingCatImage(true)
    try {
      const encoded = await readAndCompressImage(file)
      setCImage(encoded)
    } catch {
      notify('err', 'Impossible de lire l’image sélectionnée.')
    } finally {
      setReadingCatImage(false)
    }
  }

  async function saveCategory(e: FormEvent) {
    e.preventDefault()
    if (!cImage) {
      notify('err', 'Veuillez choisir une image pour la catégorie.')
      return
    }
    const method = editingCatId ? 'PATCH' : 'POST'
    const res = await fetch('/api/admin/universes', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingCatId ?? undefined,
        name: cName,
        description: cDescription,
        approachPhrase: cApproachPhrase,
        image: cImage,
        imageAlt: cName,
        sortOrder: Number(cSortOrder),
      }),
    })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      notify('err', data.error || 'Erreur lors de la sauvegarde.')
      return
    }
    setCatFormOpen(false)
    notify('ok', editingCatId ? 'Catégorie mise à jour.' : 'Catégorie ajoutée.')
    void loadAll()
  }

  async function deleteCategory(id: string) {
    const res = await fetch(`/api/admin/universes?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      notify('err', data.error || 'Impossible de supprimer.')
      return
    }
    notify('ok', 'Catégorie supprimée.')
    void loadAll()
  }

  // --- Client handlers ---
  function openNewClient() {
    setEditingClientId(null)
    setClName('')
    setClEmail('')
    setClPhone('')
    setClAddress('')
    setClNotes('')
    setClientFormOpen(true)
  }

  function openEditClient(c: AdminCustomer) {
    setEditingClientId(c.id)
    setClName(c.fullName)
    setClEmail(c.email)
    setClPhone(c.phone)
    setClAddress(c.address)
    setClNotes(c.notes)
    setClientFormOpen(true)
  }

  async function saveClient(e: FormEvent) {
    e.preventDefault()
    const method = editingClientId ? 'PATCH' : 'POST'
    const res = await fetch('/api/admin/customers', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingClientId ?? undefined,
        fullName: clName,
        email: clEmail,
        phone: clPhone,
        address: clAddress,
        notes: clNotes,
      }),
    })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      notify('err', data.error || 'Erreur lors de la sauvegarde.')
      return
    }
    setClientFormOpen(false)
    notify('ok', editingClientId ? 'Client mis à jour.' : 'Client ajouté.')
    void loadAll()
  }

  async function deleteClient(id: number) {
    const res = await fetch(`/api/admin/customers?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      notify('ok', 'Client supprimé.')
      void loadAll()
    }
  }

  // --- Order handlers ---
  async function updateOrderStatus(id: number, status: string) {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) {
      notify('ok', 'Statut de la commande mis à jour.')
      void loadAll()
    }
  }

  async function deleteOrder(id: number) {
    const res = await fetch(`/api/admin/orders?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      notify('ok', 'Commande supprimée.')
      void loadAll()
    }
  }

  // --- Journal handlers ---
  function openNewJournal() {
    setEditingJournalId(null)
    setJTitle('')
    setJCategory('Général')
    setJDate(new Date().toISOString().slice(0, 10))
    setJContent('')
    setJournalFormOpen(true)
  }

  function openEditJournal(j: AdminJournal) {
    setEditingJournalId(j.id)
    setJTitle(j.title)
    setJCategory(j.category)
    setJDate(j.entryDate)
    setJContent(j.content)
    setJournalFormOpen(true)
  }

  async function saveJournal(e: FormEvent) {
    e.preventDefault()
    const method = editingJournalId ? 'PATCH' : 'POST'
    const res = await fetch('/api/admin/journals', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingJournalId ?? undefined,
        title: jTitle,
        category: jCategory,
        entryDate: jDate,
        content: jContent,
      }),
    })
    const data = (await res.json()) as { error?: string }
    if (!res.ok) {
      notify('err', data.error || 'Erreur lors de la sauvegarde.')
      return
    }
    setJournalFormOpen(false)
    notify('ok', editingJournalId ? 'Note modifiée.' : 'Note ajoutée au journal.')
    void loadAll()
  }

  async function deleteJournal(id: number) {
    const res = await fetch(`/api/admin/journals?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      notify('ok', 'Note supprimée.')
      void loadAll()
    }
  }

  // --- Store settings ("Ma Boutique") handlers ---
  async function handleHeroImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const encoded = await readAndCompressImage(file)
      setSHeroImage(encoded)
    } catch {
      notify('err', 'Impossible de lire cette photo.')
    }
  }

  async function handleHeroVideoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 4.5 * 1024 * 1024) {
      notify('err', 'La vidéo est trop lourde (4,5 Mo maximum).')
      return
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Lecture impossible'))
        reader.readAsDataURL(file)
      })
      setSHeroVideo(dataUrl)
    } catch {
      notify('err', 'Impossible de lire cette vidéo.')
    }
  }

  async function saveSettings(e: FormEvent) {
    e.preventDefault()
    setSavingSettings(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: sPhone,
          email: sEmail,
          facebookUrl: sFacebook,
          instagramUrl: sInstagram,
          snapchatUrl: sSnapchat,
          tiktokUrl: sTiktok,
          heroDesktopImage: sHeroImage,
          heroMobileVideo: sHeroVideo,
        }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        notify('err', data.error || 'Impossible d’enregistrer.')
        return
      }
      notify('ok', 'Informations de votre boutique enregistrées !')
      void loadAll()
    } catch {
      notify('err', 'Erreur réseau lors de l’enregistrement.')
    } finally {
      setSavingSettings(false)
    }
  }

  async function handleLockAdmin() {
    await fetch('/api/admin/auth', { method: 'DELETE' })
    router.refresh()
  }

  const universeNameById = new Map(universes.map((u) => [u.id, u.name]))

  const tabs: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
    { id: 'orders', label: 'Commandes & Livraison', icon: ShoppingBag, count: orders.length },
    { id: 'products', label: 'Produits', icon: Package, count: products.length },
    { id: 'categories', label: 'Catégories', icon: FolderTree, count: universes.length },
    { id: 'clients', label: 'Clients', icon: Users, count: customers.length },
    { id: 'journal', label: 'Journal', icon: BookOpen, count: journals.length },
    { id: 'settings', label: 'Ma Boutique', icon: Settings },
  ]

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Maison Kadora — retour à la boutique">
              <BrandMark />
            </Link>
            <span className="hidden rounded-full border border-accent/60 bg-card px-3 py-1 text-xs font-medium text-wine sm:inline-block">
              Administration
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary sm:text-sm"
            >
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} aria-hidden />
              <span className="hidden sm:inline">Actualiser</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLockAdmin()}
              aria-label="Se déconnecter de l’administration"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary sm:text-sm"
            >
              <Lock className="size-4" aria-hidden />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-wine sm:text-sm"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Boutique
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {feedback ? (
          <div
            role="status"
            className={cn(
              'mb-6 rounded-xl border px-4 py-3 text-sm',
              feedback.type === 'ok'
                ? 'border-accent/60 bg-card text-foreground'
                : 'border-destructive/50 bg-destructive/10 text-destructive',
            )}
          >
            {feedback.text}
          </div>
        ) : null}

        {/* KPI summary cards */}
        <section aria-label="Indicateurs clés" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-accent/50 bg-card p-3.5 sm:p-5">
            <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase sm:text-xs">
              Chiffre d’affaires
            </p>
            <p className="mt-1.5 font-serif text-lg text-wine sm:mt-2 sm:text-2xl">
              {formatPrice(overview?.kpis.totalRevenue ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-accent/50 bg-card p-3.5 sm:p-5">
            <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase sm:text-xs">
              Commandes
            </p>
            <p className="mt-1.5 font-serif text-lg text-wine sm:mt-2 sm:text-2xl">
              {overview?.kpis.totalOrders ?? orders.length}{' '}
              <span className="block font-sans text-[11px] font-normal text-muted-foreground sm:inline sm:text-xs">
                ({overview?.kpis.pendingOrders ?? 0} en cours)
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-accent/50 bg-card p-3.5 sm:p-5">
            <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase sm:text-xs">
              Produits actifs
            </p>
            <p className="mt-1.5 font-serif text-lg text-wine sm:mt-2 sm:text-2xl">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-accent/50 bg-card p-3.5 sm:p-5">
            <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase sm:text-xs">
              Clients
            </p>
            <p className="mt-1.5 font-serif text-lg text-wine sm:mt-2 sm:text-2xl">{customers.length}</p>
          </div>
        </section>

        {/* Tabs */}
        <nav
          aria-label="Sections d’administration"
          className="mt-6 flex flex-wrap gap-2 border-b border-border pb-3 sm:mt-8"
        >
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:gap-2 sm:px-4 sm:text-sm',
                tab === id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground/80 hover:bg-secondary hover:text-primary',
              )}
            >
              <Icon className="size-3.5 sm:size-4" aria-hidden />
              <span>{label === 'Commandes & Livraison' ? 'Commandes' : label}</span>
              {typeof count === 'number' ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs',
                    tab === id ? 'bg-primary-foreground/20' : 'bg-secondary text-foreground',
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        {/* Tab: Overview */}
        {tab === 'overview' ? (
          <div className="mt-6 space-y-6">
            {overview ? (
              <SalesChart
                monthlySeries={overview.monthlySeries}
                annualSeries={overview.annualSeries}
                currentYear={overview.currentYear}
                previousYear={overview.previousYear}
              />
            ) : null}

            <div className="rounded-2xl border border-accent/50 bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-xl text-wine">Dernières commandes à livrer</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-sm font-medium text-primary underline underline-offset-4 hover:text-wine"
                >
                  Tout voir
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  Aucune commande enregistrée pour le moment.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {orders.slice(0, 5).map((order) => (
                    <li
                      key={order.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-base font-semibold text-wine">
                            {order.customerName}
                          </span>
                          <span className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground/80">
                            {order.orderNumber}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/85">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-3.5 text-primary" aria-hidden />
                            {order.deliveryAddress}
                          </span>
                          <a
                            href={`tel:${order.customerPhone}`}
                            className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-2"
                          >
                            <Phone className="size-3.5" aria-hidden />
                            {order.customerPhone}
                          </a>
                        </div>
                        {order.items.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {order.items.map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.selectedImage}
                                  alt={item.productName}
                                  className="size-5 rounded object-cover"
                                />
                                {item.quantity} × {item.productName}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-medium',
                            ORDER_STATUSES[order.status]?.className ?? 'bg-secondary',
                          )}
                        >
                          {ORDER_STATUSES[order.status]?.label ?? order.status}
                        </span>
                        <span className="text-base font-semibold text-wine">
                          {formatPrice(order.totalAmount)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}

        {/* Tab: Orders */}
        {tab === 'orders' ? (
          <div className="mt-6 space-y-4">
            <h2 className="font-serif text-2xl text-wine">Commandes &amp; Informations de livraison</h2>
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-input bg-card p-10 text-center text-sm text-muted-foreground">
                Aucune commande enregistrée pour le moment.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-accent/50 bg-card p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-serif text-lg text-wine">{order.orderNumber}</h3>
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-0.5 text-xs font-medium',
                              ORDER_STATUSES[order.status]?.className ?? 'bg-secondary',
                            )}
                          >
                            {ORDER_STATUSES[order.status]?.label ?? order.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Passée le {new Date(order.createdAt).toLocaleString('fr-FR')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Statut de ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) => void updateOrderStatus(order.id, e.target.value)}
                          className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium"
                        >
                          {Object.entries(ORDER_STATUSES).map(([key, val]) => (
                            <option key={key} value={key}>
                              {val.label}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => void deleteOrder(order.id)}
                          aria-label={`Supprimer ${order.orderNumber}`}
                          className="inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground hover:border-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 text-sm">
                        <p className="font-semibold text-foreground">{order.customerName}</p>
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="size-4 shrink-0 text-primary" aria-hidden />
                          <a href={`tel:${order.customerPhone}`} className="hover:underline">
                            {order.customerPhone}
                          </a>
                        </p>
                        {order.customerEmail ? (
                          <p className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="size-4 shrink-0 text-primary" aria-hidden />
                            <a href={`mailto:${order.customerEmail}`} className="hover:underline">
                              {order.customerEmail}
                            </a>
                          </p>
                        ) : null}
                        <p className="flex items-start gap-2 text-muted-foreground">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                          <span>{order.deliveryAddress}</span>
                        </p>
                        {order.notes ? (
                          <p className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-foreground">
                            Note / mot cadeau : {order.notes}
                          </p>
                        ) : null}
                      </div>

                      <div className="rounded-xl border border-border bg-background p-3.5 text-sm">
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          Articles &amp; photos choisies
                        </p>
                        <ul className="mt-2.5 space-y-2.5">
                          {order.items.map((item, idx) => (
                            <li key={idx} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-accent/50 bg-muted">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={item.selectedImage}
                                    alt={item.productName}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">
                                    {item.quantity} × {item.productName}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground">
                                    Photo sélectionnée par le client
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 font-medium tabular-nums">
                                {formatPrice(item.lineTotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex justify-between border-t border-border pt-2.5 font-semibold text-wine">
                          <span>Total</span>
                          <span>{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* Tab: Products */}
        {tab === 'products' ? (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl text-wine">Gestion des Produits</h2>
              <button type="button" onClick={openNewProduct} className={primaryBtn}>
                <Plus className="size-4" aria-hidden />
                Ajouter un produit
              </button>
            </div>

            {productFormOpen ? (
              <form
                onSubmit={saveProduct}
                className="rounded-2xl border border-accent/60 bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-wine">
                    {editingProductId ? 'Modifier le produit' : 'Nouveau produit'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setProductFormOpen(false)}
                    aria-label="Fermer le formulaire"
                  >
                    <X className="size-5 text-muted-foreground" />
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Nom *</label>
                    <input
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className={inputClasses}
                      placeholder="Ex. Bouquet Éclat"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Catégorie *</label>
                    <select
                      required
                      value={pUniverseId}
                      onChange={(e) => setPUniverseId(e.target.value)}
                      className={inputClasses}
                    >
                      {universes.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Prix (FCFA) *</label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className={inputClasses}
                      placeholder="25000"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Stock *</label>
                    <input
                      required
                      type="number"
                      min={0}
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Mots pour trouver le produit (optionnel)
                    </label>
                    <input
                      value={pKeywords}
                      onChange={(e) => setPKeywords(e.target.value)}
                      className={inputClasses}
                      placeholder="Ex. roses, cadeau, anniversaire"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="mb-1.5 block text-xs font-medium">
                      Images du produit * ({pImages.length} sélectionnée{pImages.length > 1 ? 's' : ''})
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => void handleProductFilesChange(e)}
                      className="sr-only"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={readingImages}
                        className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-background px-4 text-sm font-medium text-wine transition-colors hover:bg-secondary disabled:opacity-60"
                      >
                        <ImagePlus className="size-4" aria-hidden />
                        {readingImages
                          ? 'Chargement…'
                          : pImages.length > 0
                            ? 'Ajouter d’autres images'
                            : 'Choisir des images'}
                      </button>
                      <span className="text-xs text-muted-foreground">
                        Vous pouvez sélectionner plusieurs images en une ou plusieurs fois.
                      </span>
                    </div>

                    {pImages.length > 0 ? (
                      <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
                        {pImages.map((imgSrc, idx) => (
                          <div
                            key={`${idx}-${imgSrc.slice(0, 24)}`}
                            className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`Aperçu ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            {idx === 0 ? (
                              <span className="absolute bottom-1 left-1 rounded bg-primary/90 px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                                Principale
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(idx)}
                                title="Définir comme image principale"
                                className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium text-foreground shadow-xs hover:bg-accent"
                              >
                                <Star className="size-2.5" aria-hidden />
                                Principale
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeProductImage(idx)}
                              aria-label={`Retirer l’image ${idx + 1}`}
                              className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-background/90 text-destructive shadow-xs hover:bg-destructive hover:text-white"
                            >
                              <X className="size-3.5" aria-hidden />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="mb-1 block text-xs font-medium">Description</label>
                    <textarea
                      rows={2}
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setProductFormOpen(false)}
                    className="h-10 rounded-md border border-input px-4 text-sm"
                  >
                    Annuler
                  </button>
                  <button type="submit" className={primaryBtn}>
                    Enregistrer
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <article
                  key={p.id}
                  className="flex gap-4 rounded-2xl border border-accent/50 bg-card p-4"
                >
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={p.image} alt={p.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate font-serif text-base text-wine">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {universeNameById.get(p.universeId) ?? p.universeId} • Stock : {p.stock} •{' '}
                      {p.images?.length || 1} photo{(p.images?.length || 1) > 1 ? 's' : ''}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{formatPrice(p.price)}</p>
                    <div className="mt-auto flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs hover:bg-secondary"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(p.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        Supprimer
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {/* Tab: Categories */}
        {tab === 'categories' ? (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl text-wine">Gestion des Catégories (Univers)</h2>
              <button type="button" onClick={openNewCategory} className={primaryBtn}>
                <Plus className="size-4" aria-hidden />
                Ajouter une catégorie
              </button>
            </div>

            {catFormOpen ? (
              <form
                onSubmit={saveCategory}
                className="rounded-2xl border border-accent/60 bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-wine">
                    {editingCatId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCatFormOpen(false)}
                    aria-label="Fermer le formulaire"
                  >
                    <X className="size-5 text-muted-foreground" />
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Nom *</label>
                    <input
                      required
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      className={inputClasses}
                      placeholder="Ex. Kadora Gourmand"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium">Image de la catégorie *</label>
                    <input
                      ref={catFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleCategoryFileChange(e)}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => catFileInputRef.current?.click()}
                        disabled={readingCatImage}
                        className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-background px-4 text-sm font-medium text-wine transition-colors hover:bg-secondary disabled:opacity-60"
                      >
                        <ImagePlus className="size-4" aria-hidden />
                        {readingCatImage
                          ? 'Chargement…'
                          : cImage
                            ? 'Changer l’image'
                            : 'Choisir une image'}
                      </button>
                      {cImage ? (
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={cImage} alt="Aperçu catégorie" className="h-full w-full object-cover" />
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium">Description *</label>
                    <textarea
                      required
                      rows={2}
                      value={cDescription}
                      onChange={(e) => setCDescription(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium">
                      Phrase d’approche (affichée quand le client clique sur la catégorie)
                    </label>
                    <textarea
                      rows={2}
                      value={cApproachPhrase}
                      onChange={(e) => setCApproachPhrase(e.target.value)}
                      placeholder="Ex. Des créations uniques pour faire plaisir simplement, même si vous ne savez pas encore quoi choisir."
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Position dans la liste</label>
                    <input
                      type="number"
                      value={cSortOrder}
                      onChange={(e) => setCSortOrder(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCatFormOpen(false)}
                    className="h-10 rounded-md border border-input px-4 text-sm"
                  >
                    Annuler
                  </button>
                  <button type="submit" className={primaryBtn}>
                    Enregistrer
                  </button>
                </div>
              </form>
            ) : null}

            <div className="grid gap-4 md:grid-cols-3">
              {universes.map((u) => (
                <article
                  key={u.id}
                  className="flex flex-col rounded-2xl border border-accent/50 bg-card p-4"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted">
                    <Image src={u.image} alt={u.name} fill sizes="320px" className="object-cover" />
                  </div>
                  <h3 className="mt-3 font-serif text-lg text-wine">{u.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {u.description}
                  </p>
                  {u.approachPhrase ? (
                    <p className="mt-2 flex-1 rounded-lg bg-[#fafafa] px-2.5 py-1.5 text-[11px] italic text-foreground/85">
                      « {u.approachPhrase} »
                    </p>
                  ) : (
                    <span className="flex-1" />
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditCategory(u)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs hover:bg-secondary"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCategory(u.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      Supprimer
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {/* Tab: Clients */}
        {tab === 'clients' ? (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl text-wine">Gestion des Clients</h2>
              <button type="button" onClick={openNewClient} className={primaryBtn}>
                <Plus className="size-4" aria-hidden />
                Ajouter un client
              </button>
            </div>

            {clientFormOpen ? (
              <form
                onSubmit={saveClient}
                className="rounded-2xl border border-accent/60 bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-wine">
                    {editingClientId ? 'Modifier le client' : 'Nouveau client'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setClientFormOpen(false)}
                    aria-label="Fermer le formulaire"
                  >
                    <X className="size-5 text-muted-foreground" />
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Nom complet *</label>
                    <input
                      required
                      value={clName}
                      onChange={(e) => setClName(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">E-mail *</label>
                    <input
                      required
                      type="email"
                      value={clEmail}
                      onChange={(e) => setClEmail(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Téléphone *</label>
                    <input
                      required
                      value={clPhone}
                      onChange={(e) => setClPhone(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium">Adresse de livraison</label>
                    <input
                      value={clAddress}
                      onChange={(e) => setClAddress(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Notes</label>
                    <input
                      value={clNotes}
                      onChange={(e) => setClNotes(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setClientFormOpen(false)}
                    className="h-10 rounded-md border border-input px-4 text-sm"
                  >
                    Annuler
                  </button>
                  <button type="submit" className={primaryBtn}>
                    Enregistrer
                  </button>
                </div>
              </form>
            ) : null}

            {customers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-input bg-card p-10 text-center text-sm text-muted-foreground">
                Aucun client enregistré. Les clients sont ajoutés automatiquement lors de chaque
                commande.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {customers.map((c) => (
                  <article
                    key={c.id}
                    className="flex flex-col rounded-2xl border border-accent/50 bg-card p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-lg text-wine">{c.fullName}</h3>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-wine">
                        {c.ordersCount} cmd
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{c.email}</p>
                    <p className="text-xs text-muted-foreground">{c.phone}</p>
                    {c.address ? (
                      <p className="mt-2 text-xs text-foreground/80">{c.address}</p>
                    ) : null}
                    <p className="mt-2 text-sm font-semibold text-primary">
                      Total achats : {formatPrice(c.totalSpent)}
                    </p>
                    <div className="mt-auto flex gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => openEditClient(c)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs hover:bg-secondary"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteClient(c.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        Supprimer
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* Tab: Journal */}
        {tab === 'journal' ? (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl text-wine">Journal &amp; Notes de bord</h2>
              <button type="button" onClick={openNewJournal} className={primaryBtn}>
                <Plus className="size-4" aria-hidden />
                Nouvelle note
              </button>
            </div>

            {journalFormOpen ? (
              <form
                onSubmit={saveJournal}
                className="rounded-2xl border border-accent/60 bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-wine">
                    {editingJournalId ? 'Modifier la note' : 'Écrire dans le journal'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setJournalFormOpen(false)}
                    aria-label="Fermer le formulaire"
                  >
                    <X className="size-5 text-muted-foreground" />
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium">Titre *</label>
                    <input
                      required
                      value={jTitle}
                      onChange={(e) => setJTitle(e.target.value)}
                      placeholder="Ex. Bilan journée, commande spéciale, réassort…"
                      className={inputClasses}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium">Catégorie</label>
                      <select
                        value={jCategory}
                        onChange={(e) => setJCategory(e.target.value)}
                        className={inputClasses}
                      >
                        <option value="Général">Général</option>
                        <option value="Ventes">Ventes</option>
                        <option value="Stock">Stock</option>
                        <option value="Fournisseurs">Fournisseurs</option>
                        <option value="Idées">Idées</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">Date</label>
                      <input
                        type="date"
                        required
                        value={jDate}
                        onChange={(e) => setJDate(e.target.value)}
                        className={inputClasses}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-medium">Contenu de la note *</label>
                    <textarea
                      required
                      rows={5}
                      value={jContent}
                      onChange={(e) => setJContent(e.target.value)}
                      placeholder="Écrivez vos observations, tâches du jour, dépenses ou rappels…"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setJournalFormOpen(false)}
                    className="h-10 rounded-md border border-input px-4 text-sm"
                  >
                    Annuler
                  </button>
                  <button type="submit" className={primaryBtn}>
                    Enregistrer
                  </button>
                </div>
              </form>
            ) : null}

            {journals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-input bg-card p-10 text-center text-sm text-muted-foreground">
                Aucune note dans votre journal pour le moment. Cliquez sur « Nouvelle note » pour
                commencer.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {journals.map((j) => (
                  <article
                    key={j.id}
                    className="flex flex-col rounded-2xl border border-accent/50 bg-card p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-wine">
                            {j.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="size-3.5" aria-hidden />
                            {new Date(`${j.entryDate}T00:00:00`).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="mt-2 font-serif text-lg text-wine">{j.title}</h3>
                      </div>
                    </div>

                    <p className="mt-2.5 flex-1 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
                      {j.content}
                    </p>

                    <div className="mt-4 flex gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        onClick={() => openEditJournal(j)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs hover:bg-secondary"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteJournal(j.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        Supprimer
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* Tab: Ma Boutique (Settings) */}
        {tab === 'settings' ? (
          <form onSubmit={saveSettings} className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-wine">Ma Boutique</h2>
                <p className="text-sm text-muted-foreground">
                  Modifiez simplement votre numéro, vos réseaux sociaux et la photo/vidéo d’accueil.
                </p>
              </div>
              <button type="submit" disabled={savingSettings} className={primaryBtn}>
                {savingSettings ? 'Enregistrement…' : 'Enregistrer les changements'}
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="space-y-4 rounded-2xl border border-accent/50 bg-card p-5">
                <h3 className="font-serif text-lg text-wine">Coordonnées &amp; Réseaux sociaux</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Numéro de téléphone</label>
                    <input
                      type="text"
                      value={sPhone}
                      onChange={(e) => setSPhone(e.target.value)}
                      placeholder="+221 33 000 00 00"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Adresse e-mail</label>
                    <input
                      type="email"
                      value={sEmail}
                      onChange={(e) => setSEmail(e.target.value)}
                      placeholder="service@kadora.com"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Lien Facebook</label>
                    <input
                      type="url"
                      value={sFacebook}
                      onChange={(e) => setSFacebook(e.target.value)}
                      placeholder="https://facebook.com/..."
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Lien Instagram</label>
                    <input
                      type="url"
                      value={sInstagram}
                      onChange={(e) => setSInstagram(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Lien Snapchat</label>
                    <input
                      type="url"
                      value={sSnapchat}
                      onChange={(e) => setSSnapchat(e.target.value)}
                      placeholder="https://snapchat.com/..."
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Lien TikTok</label>
                    <input
                      type="url"
                      value={sTiktok}
                      onChange={(e) => setSTiktok(e.target.value)}
                      placeholder="https://tiktok.com/@..."
                      className={inputClasses}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-5 rounded-2xl border border-accent/50 bg-card p-5">
                <h3 className="font-serif text-lg text-wine">Photo &amp; Vidéo d’accueil</h3>

                <div>
                  <label className="mb-1.5 block text-xs font-medium">
                    Photo d’accueil (pour ordinateur)
                  </label>
                  <input
                    ref={heroImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleHeroImageChange(e)}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => heroImageInputRef.current?.click()}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-background px-4 text-sm font-medium text-wine hover:bg-secondary"
                    >
                      <ImagePlus className="size-4" aria-hidden />
                      Choisir une photo
                    </button>
                    {sHeroImage !== '/images/hero-desktop.jpg' ? (
                      <button
                        type="button"
                        onClick={() => setSHeroImage('/images/hero-desktop.jpg')}
                        className="text-xs text-muted-foreground underline underline-offset-2 hover:text-primary"
                      >
                        Remettre la photo d’origine
                      </button>
                    ) : null}
                  </div>
                  {sHeroImage ? (
                    <div className="mt-3 aspect-video w-full max-w-xs overflow-hidden rounded-lg border border-border bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={sHeroImage} alt="Aperçu accueil" className="h-full w-full object-cover" />
                    </div>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium">
                    Vidéo d’accueil (pour téléphone, 4,5 Mo max)
                  </label>
                  <input
                    ref={heroVideoInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={(e) => void handleHeroVideoChange(e)}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => heroVideoInputRef.current?.click()}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-accent bg-background px-4 text-sm font-medium text-wine hover:bg-secondary"
                    >
                      <Video className="size-4" aria-hidden />
                      Choisir une vidéo
                    </button>
                    {sHeroVideo !== '/videos/hero.mp4' ? (
                      <button
                        type="button"
                        onClick={() => setSHeroVideo('/videos/hero.mp4')}
                        className="text-xs text-muted-foreground underline underline-offset-2 hover:text-primary"
                      >
                        Remettre la vidéo d’origine
                      </button>
                    ) : null}
                  </div>
                  {sHeroVideo ? (
                    <div className="mt-3 aspect-video w-full max-w-xs overflow-hidden rounded-lg border border-border bg-muted">
                      <video
                        key={sHeroVideo}
                        src={sHeroVideo}
                        controls
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>
              </section>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={savingSettings} className={primaryBtn}>
                {savingSettings ? 'Enregistrement…' : 'Enregistrer les changements'}
              </button>
            </div>
          </form>
        ) : null}
      </main>
    </div>
  )
}
