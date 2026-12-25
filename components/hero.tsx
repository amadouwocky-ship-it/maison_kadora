export function Hero() {
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden bg-sand">
      <h1 id="hero-title" className="sr-only">
        Maison Kadora — L’Art d’Offrir
      </h1>

      <div className="mx-auto w-full max-w-6xl lg:px-8">
        <div className="relative aspect-video w-full overflow-hidden lg:max-h-[620px]">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster="/images/hero-desktop.jpg"
            aria-label="Présentation Maison Kadora : fleurs, beauté et coffrets cadeaux"
            className="h-full w-full object-contain"
          >
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </section>
  )
}
