export function Hero() {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden bg-sand">
      <h1 id="hero-title" className="sr-only">
        Maison Kadora — L’Art d’Offrir
      </h1>

      <div className="relative h-[440px] w-full sm:h-[520px] lg:h-[560px] xl:h-[620px]">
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
    </section>
  )
}
