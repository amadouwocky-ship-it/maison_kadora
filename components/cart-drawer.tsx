'use client'

import Image from 'next/image'
import { useState, type FormEvent } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { MAX_CART_QTY, useStore } from '@/components/store-provider'
import { formatPrice } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const primaryButtonClasses =
  'inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60'

const inputClasses =
  'h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60'

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    lines,
    cartCount,
    cartTotal,
    setQty,
    removeFromCart,
    clearCart,
    refreshCatalog,
  } = useStore()

  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart')
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string
    totalAmount: number
  } | null>(null)

  function resetDrawerState() {
    setStep('cart')
    setErrorMessage('')
    setConfirmedOrder(null)
  }

  async function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          notes,
          items: lines.map((line) => ({ id: line.product.id, qty: line.qty })),
        }),
      })

      const data = (await response.json()) as {
        error?: string
        orderNumber?: string
        totalAmount?: number
      }

      if (!response.ok || !data.orderNumber) {
        setErrorMessage(data.error || 'Impossible de valider la commande.')
        return
      }

      setConfirmedOrder({
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount ?? cartTotal,
      })
      clearCart()
      setCustomerName('')
      setCustomerEmail('')
      setCustomerPhone('')
      setDeliveryAddress('')
      setNotes('')
      setStep('confirmed')
      void refreshCatalog()
    } catch {
      setErrorMessage('Erreur réseau. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog.Root
      open={cartOpen}
      onOpenChange={(open) => {
        setCartOpen(open)
        if (!open) resetDrawerState()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/45 transition-opacity duration-300 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-accent/40 bg-background shadow-2xl outline-none transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full">
          <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
            <div className="flex items-baseline gap-2">
              {step === 'checkout' ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('')
                    setStep('cart')
                  }}
                  aria-label="Retour au panier"
                  className="mr-1 inline-flex size-8 items-center justify-center rounded-full text-foreground/75 transition-colors hover:bg-secondary hover:text-primary"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
              ) : null}
              <Dialog.Title className="font-serif text-xl text-wine">
                {step === 'checkout'
                  ? 'Finaliser la commande'
                  : step === 'confirmed'
                    ? 'Commande enregistrée'
                    : 'Votre panier'}
              </Dialog.Title>
              {step === 'cart' ? (
                <span className="text-sm text-muted-foreground">
                  {cartCount > 0
                    ? `(${cartCount} article${cartCount > 1 ? 's' : ''})`
                    : '(vide)'}
                </span>
              ) : null}
            </div>
            <Dialog.Close
              aria-label="Fermer le panier"
              className="inline-flex size-9 items-center justify-center rounded-full text-foreground/75 transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-5" strokeWidth={1.6} aria-hidden />
            </Dialog.Close>
          </header>

          {step === 'confirmed' && confirmedOrder ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
                <CheckCircle2 className="size-7" strokeWidth={1.6} aria-hidden />
              </span>
              <Dialog.Description className="mt-1 font-serif text-xl text-wine">
                Merci pour votre commande !
              </Dialog.Description>
              <p className="text-sm text-muted-foreground">
                Référence :{' '}
                <span className="font-semibold text-foreground">{confirmedOrder.orderNumber}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Montant total :{' '}
                <span className="font-semibold text-foreground">
                  {formatPrice(confirmedOrder.totalAmount)}
                </span>
              </p>
              <p className="mt-1 max-w-[30ch] text-sm leading-relaxed text-muted-foreground">
                Notre équipe vous contactera très rapidement par e-mail ou téléphone pour confirmer
                le créneau de livraison.
              </p>
              <Dialog.Close className={cn(primaryButtonClasses, 'mt-4 px-6')}>
                Continuer mes achats
              </Dialog.Close>
            </div>
          ) : lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
                <ShoppingBag className="size-6" strokeWidth={1.5} aria-hidden />
              </span>
              <Dialog.Description className="mt-1 font-serif text-lg text-foreground">
                Votre panier est encore vide.
              </Dialog.Description>
              <p className="max-w-[26ch] text-sm leading-relaxed text-muted-foreground">
                Découvrez nos nouveautés et laissez-vous inspirer par nos coups de cœur.
              </p>
              <Dialog.Close className={cn(primaryButtonClasses, 'mt-3 px-5')}>
                Découvrir les nouveautés
              </Dialog.Close>
            </div>
          ) : step === 'checkout' ? (
            <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-y-auto">
              <div className="flex-1 space-y-4 px-5 py-5 sm:px-6">
                <div className="rounded-lg border border-accent/40 bg-card px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {cartCount} article{cartCount > 1 ? 's' : ''}
                    </span>
                    <span className="font-semibold text-wine">{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="order-name" className="mb-1.5 block text-xs font-medium text-foreground">
                    Nom complet *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex. Aminata Diallo"
                    className={inputClasses}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-email" className="mb-1.5 block text-xs font-medium text-foreground">
                      E-mail *
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="nom@exemple.com"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label htmlFor="order-phone" className="mb-1.5 block text-xs font-medium text-foreground">
                      Téléphone *
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+221 77..."
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="order-address" className="mb-1.5 block text-xs font-medium text-foreground">
                    Adresse de livraison *
                  </label>
                  <textarea
                    id="order-address"
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Quartier, rue, repère de livraison…"
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60"
                  />
                </div>

                <div>
                  <label htmlFor="order-notes" className="mb-1.5 block text-xs font-medium text-foreground">
                    Mot cadeau ou instructions (optionnel)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Message pour la carte accompagnant le coffret…"
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60"
                  />
                </div>

                {errorMessage ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errorMessage}
                  </p>
                ) : null}
              </div>

              <footer className="border-t border-border bg-card px-5 py-5 sm:px-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className={cn(primaryButtonClasses, 'w-full')}
                >
                  {submitting ? 'Enregistrement…' : `Confirmer (${formatPrice(cartTotal)})`}
                </button>
              </footer>
            </form>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto px-5 py-1 sm:px-6">
                {lines.map(({ product, qty, lineTotal }, index) => (
                  <li
                    key={product.id}
                    className={cn('flex gap-4 py-4', index > 0 && 'border-t border-border')}
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                      <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-serif text-base leading-snug text-foreground">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Retirer ${product.name} du panier`}
                          className="-mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <Trash2 className="size-4" strokeWidth={1.6} aria-hidden />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatPrice(product.price)} l’unité
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                        <div className="flex items-center rounded-md border border-input bg-card">
                          <button
                            type="button"
                            onClick={() => setQty(product.id, qty - 1)}
                            aria-label={`Diminuer la quantité de ${product.name}`}
                            className="flex size-8 items-center justify-center rounded-l-md text-foreground/80 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <Minus className="size-3.5" aria-hidden />
                          </button>
                          <span className="w-7 text-center text-sm tabular-nums">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(product.id, qty + 1)}
                            disabled={qty >= Math.min(product.stock, MAX_CART_QTY)}
                            aria-label={`Augmenter la quantité de ${product.name}`}
                            className="flex size-8 items-center justify-center rounded-r-md text-foreground/80 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
                          >
                            <Plus className="size-3.5" aria-hidden />
                          </button>
                        </div>
                        <p className="text-sm font-medium tabular-nums text-foreground">
                          {formatPrice(lineTotal)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <footer className="border-t border-border bg-card px-5 py-5 sm:px-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sous-total</span>
                  <span className="font-medium tabular-nums text-foreground">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Livraison confirmée avec vous après validation.
                </p>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className={cn(primaryButtonClasses, 'mt-4 w-full')}
                >
                  Finaliser ma commande
                </button>
              </footer>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
