'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'

export function AdminLock() {
  const router = useRouter()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        setError(data.error || 'Code incorrect.')
        setPin('')
        return
      }
      router.refresh()
    } catch {
      setError('Erreur réseau. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-accent/60 bg-card p-6 text-center shadow-lg sm:p-8">
        <div className="flex justify-center">
          <BrandMark />
        </div>

        <div className="mt-5 flex justify-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
            <Lock className="size-5" aria-hidden />
          </span>
        </div>

        <h1 className="mt-3 font-serif text-2xl text-wine">Accès Administration</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Saisissez votre code PIN à chiffres pour accéder à la gestion.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-pin" className="sr-only">
              Code d’accès
            </label>
            <input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              required
              autoFocus
              value={pin}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '')
                setPin(digitsOnly)
                if (error) setError('')
              }}
              placeholder="••••••"
              className="h-12 w-full rounded-md border border-input bg-background px-4 text-center font-mono text-xl tracking-[0.45em] text-foreground placeholder:tracking-[0.35em] focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring/60"
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting || pin.length === 0}
            className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-wine disabled:opacity-60"
          >
            {submitting ? 'Vérification…' : 'Déverrouiller'}
          </button>
        </form>

        <div className="mt-5">
          <Link
            href="/"
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-primary"
          >
            Retour à la boutique
          </Link>
        </div>
      </div>
    </div>
  )
}
