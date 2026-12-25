'use client'

import Image from 'next/image'
import { SectionHeading } from '@/components/section-heading'
import { useStore } from '@/components/store-provider'
import type { Universe } from '@/lib/catalog'

export function Universes({ universes }: { universes: Universe[] }) {
  const { setSelectedUniverse, setShowWishlistOnly } = useStore()

  function handleSelectUniverse(universeId: string) {
    setShowWishlistOnly(false)
    setSelectedUniverse(universeId)
    document.getElementById('nouveautes')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="univers"
      aria-labelledby="univers-title"
      className="bg-[#DDC293] py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="univers-title">Nos Univers</SectionHeading>

        <div className="mt-7 grid gap-4 md:mt-10 md:grid-cols-3 md:gap-6 lg:gap-8">
          {universes.map((universe) => (
            <article
              key={universe.id}
              className="group rounded-2xl border border-accent/55 bg-card p-1.5 shadow-[0_2px_14px_rgba(85,18,31,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(85,18,31,0.12)] sm:p-2"
            >
              {/* Horizontal card on mobile, vertical card on md+ */}
              <div className="flex h-full flex-row items-center gap-3.5 rounded-xl border border-accent/35 p-2.5 md:flex-col md:items-stretch md:gap-0 md:p-5">
                <div className="relative aspect-[4/3] w-36 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-44 md:aspect-[4/5] md:w-full">
                  <Image
                    src={universe.image}
                    alt={universe.imageAlt}
                    fill
                    sizes="(min-width: 768px) 33vw, 160px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start text-left md:items-center md:pt-5 md:text-center">
                  <h3 className="font-serif text-sm tracking-[0.12em] text-wine uppercase sm:text-base md:text-xl md:tracking-[0.16em]">
                    {universe.name}
                  </h3>
                  <p className="mt-1 mb-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground md:mt-2.5 md:mb-5 md:line-clamp-none md:max-w-[30ch] md:text-sm">
                    {universe.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectUniverse(universe.id)}
                    aria-label={`Découvrir l’univers ${universe.name}`}
                    className="mt-auto inline-flex h-8 items-center rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-10 md:px-6 md:text-sm"
                  >
                    Découvrir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
