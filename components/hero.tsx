import Image from 'next/image'

export function Hero() {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative w-full overflow-hidden bg-sand">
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

      {/* Desktop: full 16:9 image without cropping */}
      <div className="hidden w-full lg:block">
        <Image
          src="/images/hero-desktop.jpg"
          alt="Bouquet de roses burgundy et rosées, flacons de parfum dorés, soins ivoire et coffret cadeau Maison Kadora"
          width={1920}
          height={1080}
          priority
          sizes="100vw"
          className="block h-auto w-full"
        />
      </div>
    </section>
  )
}
