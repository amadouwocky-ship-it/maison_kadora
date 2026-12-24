import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandMark } from '@/components/brand-mark'

type LegalPageProps = {
  title: string
  updatedAt: string
  children: ReactNode
}

export function LegalPage({ title, updatedAt, children }: LegalPageProps) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-20 w-full max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Maison Kadora — retour à l’accueil"
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandMark />
          </Link>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-md text-sm font-medium text-primary transition-colors hover:text-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Retour à l’accueil</span>
            <span className="sr-only sm:hidden">Retour à l’accueil</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="font-serif text-3xl leading-tight text-wine sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Dernière mise à jour : {updatedAt}</p>
        <div className="mt-8 flex flex-col gap-8 text-sm leading-relaxed text-foreground/85 sm:text-base">
          {children}
        </div>
      </main>
    </div>
  )
}
