import Image from 'next/image'
import { cn } from '@/lib/utils'

type BrandMarkProps = {
  tone?: 'dark' | 'light'
  className?: string
}

export function BrandMark({ tone = 'dark', className }: BrandMarkProps) {
  const light = tone === 'light'

  return (
    <span className={cn('flex items-center gap-2.5 sm:gap-3', className)}>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full border border-accent/60 bg-[#faf5ec] shadow-xs sm:size-12">
        <Image
          src="/images/logo-maison-kadora.jpg"
          alt="Logo Maison Kadora"
          fill
          sizes="48px"
          className="scale-[1.32] object-cover object-[50%_24%]"
        />
      </span>
      <span className="flex flex-col text-left">
        <span
          className={cn(
            'font-serif text-sm leading-none tracking-[0.18em] sm:text-lg',
            light ? 'text-primary-foreground' : 'text-wine',
          )}
        >
          MAISON KADORA
        </span>
        <span
          className={cn(
            'mt-1 font-serif text-[10px] leading-none italic sm:mt-1.5 sm:text-[11px]',
            light ? 'text-primary-foreground/75' : 'text-muted-foreground',
          )}
        >
          Le plaisir d’offrir et de se faire plaisir.
        </span>
      </span>
    </span>
  )
}
