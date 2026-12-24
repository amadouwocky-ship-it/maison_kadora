import Image from 'next/image'

const heroDesktopImage = '/images/hero-desktop.jpg'
const heroMobileImage = '/images/hero-mobile.jpg'
const heroAlt =
  'Bouquet de roses burgundy et rosées, flacons de parfum dorés, soins ivoire et coffret cadeau Maison Kadora burgundy noué d’un ruban doré sur marbre clair'

export function Hero() {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden bg-sand">
      {/* Mobile portrait hero image */}
      <div className="absolute inset-0 lg:hidden">
        <Image
          src={heroMobileImage}
          alt={heroAlt}
          fill
          preload
          sizes="100vw"
          className="object-cover object-bottom"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-sand/90 via-sand/55 to-sand/15"
        />
      </div>

      {/* Desktop landscape hero image */}
      <div className="absolute inset-y-0 right-0 hidden w-[62%] lg:block">
        <Image
          src={heroDesktopImage}
          alt={heroAlt}
          fill
          preload
          sizes="62vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-sand to-transparent"
        />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl min-h-[420px] items-start pt-10 sm:min-h-[480px] lg:min-h-[560px] lg:grid-cols-2 lg:items-center lg:pt-0">
        <div className="px-5 pb-36 text-center sm:px-6 lg:px-8 lg:py-20 lg:text-left">
          <h1
            id="hero-title"
            className="rise mx-auto max-w-lg font-serif text-[2.25rem] leading-[1.08] text-wine sm:text-5xl lg:mx-0 lg:text-[4.25rem]"
          >
            L’Art d’Offrir
            <span className="block">par Maison Kadora</span>
          </h1>
          <p className="rise rise-1 mx-auto mt-4 max-w-sm text-sm leading-relaxed text-foreground/85 sm:text-base lg:mx-0 lg:mt-5 lg:text-lg">
            Fleurs, beauté et coffrets cadeaux d’exception.
          </p>
          <div className="rise rise-2 mt-6 lg:mt-8">
            <a
              href="#univers"
              className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-xs font-medium tracking-wide text-primary-foreground shadow-sm transition-colors hover:bg-wine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:px-6 sm:text-sm"
            >
              Explorer les Collections
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
