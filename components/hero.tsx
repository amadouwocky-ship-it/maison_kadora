import { ArrowDown } from 'lucide-react'

export function Hero({
  desktopImage = '/images/hero-desktop.jpg',
  mobileVideo = '/videos/hero.mp4',
}: {
  desktopImage?: string
  mobileVideo?: string
}) {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative w-full overflow-hidden bg-sand">
      {/* Mobile: crisp video at native mobile width */}
      <div className="relative aspect-video w-full lg:hidden">
        <video
          key={mobileVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={desktopImage}
          aria-label="Présentation Maison Kadora : fleurs, beauté et coffrets cadeaux"
          className="h-full w-full object-cover object-center"
        >
          <source src={mobileVideo} />
        </video>
      </div>

      {/* Desktop: full-width 2K image with editorial shop intro in the left negative space */}
      <div className="relative hidden w-full lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={desktopImage}
          alt="Bouquet de roses burgundy et rosées, flacons de parfum dorés, soins ivoire et coffret cadeau Maison Kadora"
          className="block h-auto w-full"
        />

        <div className="absolute inset-0 mx-auto flex w-full max-w-6xl items-center px-8">
          <div className="max-w-md rounded-2xl bg-background/65 p-7 shadow-sm backdrop-blur-xs">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Boutique en ligne • Livraison express
            </p>
            <h1
              id="hero-title"
              className="mt-2 font-serif text-4xl leading-[1.1] text-wine xl:text-5xl"
            >
              L’Art d’Offrir
              <span className="block">par Maison Kadora</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-foreground/85 xl:text-base">
              Vêtements, sacs, bijoux, chaussures, beauté, bouquets &amp; coffrets cadeaux d’exception.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#univers"
                className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-wine"
              >
                Explorer nos Univers
              </a>
              <a
                href="#nouveautes"
                className="inline-flex h-11 items-center rounded-md border border-primary/40 bg-card/90 px-5 text-sm font-medium text-wine transition-colors hover:bg-secondary"
              >
                Voir la Boutique
              </a>
            </div>
          </div>
        </div>

        <a
          href="#univers"
          aria-label="Descendre vers nos univers et produits"
          className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-accent/60 bg-background/85 px-4 py-1.5 text-xs font-medium text-wine shadow-sm backdrop-blur-xs transition-colors hover:bg-card"
        >
          <span>Découvrir la boutique</span>
          <ArrowDown className="size-3.5 animate-bounce text-primary" aria-hidden />
        </a>
      </div>
    </section>
  )
}
