import Image from 'next/image'

export function Hero() {
  return (
    <section
      id="accueil"
      aria-labelledby="hero-title"
      className="relative w-full overflow-hidden bg-[linear-gradient(to_right,#EEEDE8_0%,#EEEDE8_35%,#DDD5CA_65%,#DDD5CA_100%)]"
    >
      <h1 id="hero-title" className="sr-only">
        Maison Kadora — L’Art d’Offrir
      </h1>

      {/* Mobile: crisp video at native mobile width */}
      <div className="relative aspect-video w-full lg:hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/hero-desktop.jpg"
          aria-label="Présentation Maison Kadora : fleurs, beauté et coffrets cadeaux"
          className="h-full w-full object-cover object-center"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Desktop: native 1024x576 resolution (zero upscale/zoom) with seamless edge blend */}
      <div className="relative mx-auto hidden w-full max-w-[1024px] lg:block">
        <Image
          src="/images/hero-desktop.jpg"
          alt="Bouquet de roses burgundy et rosées, flacons de parfum dorés, soins ivoire et coffret cadeau Maison Kadora"
          width={1024}
          height={576}
          priority
          sizes="1024px"
          className="block h-auto w-full"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#EEEDE8] to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#DDD5CA] to-transparent"
        />
      </div>
    </section>
  )
}
