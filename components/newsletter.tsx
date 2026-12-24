'use client'

import { useState, type FormEvent } from 'react'
import { Check } from 'lucide-react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'success'>('idle')
  const [errorMessage, setErrorMessage] = useState(
    'Veuillez saisir une adresse e-mail valide (ex. nom@exemple.com).',
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setErrorMessage('Veuillez saisir une adresse e-mail valide (ex. nom@exemple.com).')
      setStatus('error')
      return
    }

    setStatus('submitting')
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      })
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        setErrorMessage(data.error || 'Une erreur est survenue.')
        setStatus('error')
        return
      }
      setStatus('success')
    } catch {
      setErrorMessage('Erreur réseau. Veuillez réessayer.')
      setStatus('error')
    }
  }

  return (
    <section
      id="club"
      aria-labelledby="club-title"
      className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pb-20 lg:px-8"
    >
      <div className="rounded-2xl border border-accent/55 bg-card px-5 py-9 text-center shadow-[0_2px_14px_rgba(85,18,31,0.05)] sm:px-10 sm:py-11">
        <h2 id="club-title" className="font-serif text-2xl text-wine sm:text-[28px]">
          Rejoignez le Club Maison Kadora
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Recevez nos nouveautés, offres exclusives et conseils d’art d’offrir.
        </p>

        {status === 'success' ? (
          <p
            role="status"
            className="mx-auto mt-6 inline-flex max-w-md items-start gap-2.5 rounded-lg border border-accent/50 bg-secondary/60 px-4 py-3 text-left text-sm text-foreground"
          >
            <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2} aria-hidden />
            <span>
              Merci ! Votre adresse{' '}
              <span className="font-medium break-all">{email.trim()}</span> a bien été enregistrée.
              Vous recevrez bientôt de nos nouvelles.
            </span>
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-6 flex max-w-lg flex-row gap-2"
          >
            <div className="flex-1 text-left">
              <label htmlFor="newsletter-email" className="sr-only">
                Votre adresse e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Votre adresse e-mail"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (status === 'error') setStatus('idle')
                }}
                aria-invalid={status === 'error'}
                aria-describedby={status === 'error' ? 'newsletter-error' : undefined}
                className="h-11 w-full rounded-md border border-input bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60 aria-invalid:border-destructive"
              />
            </div>
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
            >
              {status === 'submitting' ? 'Envoi…' : 'S’inscrire'}
            </button>
          </form>
        )}

        {status === 'error' ? (
          <p id="newsletter-error" role="alert" className="mt-2 text-sm text-destructive">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </section>
  )
}
