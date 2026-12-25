import Image from 'next/image'

const heroDesktopImage = '/images/hero-desktop.jpg'
const heroMobileImage = '/images/hero-mobile.jpg'
const heroAlt =
  'Bouquet de roses burgundy et rosées, flacons de parfum dorés, soins ivoire et coffret cadeau Maison Kadora burgundy noué d’un ruban doré sur marbre clair'

export function Hero() {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden bg-sand">
      <h1 id="hero-title" className="sr-only">
        Maison Kadora — L’Art d’Offrir
      </h1>

      {/* Mobile hero photo only */}
      <div className="relative h-[440px] w-full sm:h-[520px] lg:hidden">
        <Image
          src={heroMobileImage}
          alt={heroAlt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Desktop hero photo only */}
      <div className="relative hidden h-[520px] w-full lg:block xl:h-[600px]">
        <Image
          src={heroDesktopImage}
          alt={heroAlt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
    </section>
  )
}
