'use client'

import Image from 'next/image'
import { useState, type FormEvent } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { CheckCircle2, X } from 'lucide-react'

const bespokeImage = '/images/sur-mesure.png'
const bespokeAlt =
  'Mains nouant un ruban burgundy autour d’un coffret cadeau crème, avec un parfum doré et des roses séchées en arrière-plan'

const inputClasses =
  'h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60'

export function BespokeBanner() {
  const [open, setOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [occasion, setOccasion] = useState('Anniversaire')
  const [budget, setBudget] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/bespoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          occasion,
          budget,
          message,
        }),
      })
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        setErrorMessage(data.error || 'Impossible d’envoyer la demande.')
        return
      }
      setSubmitted(true)
      setCustomerName('')
      setCustomerEmail('')
      setCustomerPhone('')
      setBudget('')
      setMessage('')
    } catch {
      setErrorMessage('Erreur réseau. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="sur-mesure"
      aria-labelledby="sur-mesure-title"
      className="relative overflow-hidden bg-sand"
    >
      <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block">
        <Image
          src={bespokeImage}
          alt={bespokeAlt}
          fill
          sizes="50vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-sand to-transparent"
        />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl md:grid-cols-2">
        <div className="px-4 py-14 text-center sm:px-6 md:py-20 md:pr-10 lg:px-8">
          <h2
            id="sur-mesure-title"
            className="font-serif text-3xl leading-tight text-wine sm:text-4xl"
          >
            L’Art du Sur-Mesure
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-foreground/80">
            Composez un coffret unique selon vos envies et offrez une attention inoubliable.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              setErrorMessage('')
              setOpen(true)
            }}
            className="mt-7 inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Personnaliser ma Box
          </button>
        </div>

        <div className="relative h-64 sm:h-80 md:hidden">
          <Image
            src={bespokeImage}
            alt={bespokeAlt}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/45 transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-accent/50 bg-background p-6 shadow-2xl outline-none">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-serif text-2xl text-wine">
                  Composer votre Box Sur-Mesure
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                  Partagez vos souhaits, nos artisans préparent une proposition personnalisée.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Fermer"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground/75 transition-colors hover:bg-secondary hover:text-primary"
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>

            {submitted ? (
              <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                  <CheckCircle2 className="size-6" aria-hidden />
                </span>
                <p className="font-serif text-lg text-wine">Demande enregistrée !</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Votre demande de coffret sur-mesure a bien été transmise à notre équipe. Nous vous
                  recontacterons très vite.
                </p>
                <Dialog.Close className="mt-2 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-wine">
                  Fermer
                </Dialog.Close>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="bespoke-name" className="mb-1 block text-xs font-medium">
                    Nom complet *
                  </label>
                  <input
                    id="bespoke-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Votre nom"
                    className={inputClasses}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bespoke-email" className="mb-1 block text-xs font-medium">
                      E-mail *
                    </label>
                    <input
                      id="bespoke-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="nom@exemple.com"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label htmlFor="bespoke-phone" className="mb-1 block text-xs font-medium">
                      Téléphone *
                    </label>
                    <input
                      id="bespoke-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+221 77..."
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bespoke-occasion" className="mb-1 block text-xs font-medium">
                      Occasion *
                    </label>
                    <select
                      id="bespoke-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className={inputClasses}
                    >
                      <option value="Anniversaire">Anniversaire</option>
                      <option value="Mariage / Fiançailles">Mariage / Fiançailles</option>
                      <option value="Remerciement">Remerciement</option>
                      <option value="Cadeau d’entreprise">Cadeau d’entreprise</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bespoke-budget" className="mb-1 block text-xs font-medium">
                      Budget indicatif (FCFA)
                    </label>
                    <input
                      id="bespoke-budget"
                      type="text"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="Ex. 50 000 FCFA"
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bespoke-message" className="mb-1 block text-xs font-medium">
                    Vos envies (fleurs, parfums, couleurs…) *
                  </label>
                  <textarea
                    id="bespoke-message"
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Décrivez le coffret idéal…"
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60"
                  />
                </div>

                {errorMessage ? (
                  <p role="alert" className="text-sm text-destructive">
                    {errorMessage}
                  </p>
                ) : null}

                <div className="flex justify-end gap-2 pt-2">
                  <Dialog.Close className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium text-foreground hover:bg-secondary">
                    Annuler
                  </Dialog.Close>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-wine disabled:opacity-60"
                  >
                    {submitting ? 'Envoi…' : 'Envoyer ma demande'}
                  </button>
                </div>
              </form>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
