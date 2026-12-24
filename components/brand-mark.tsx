import { Crown } from 'lucide-react'
import { cn } from '@/lib/utils'

type BrandMarkProps = {
  tone?: 'dark' | 'light'
  className?: string
}

export function BrandMark({ tone = 'dark', className }: BrandMarkProps) {
  const light = tone === 'light'

  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="flex flex-col items-center leading-none">
        <Crown aria-hidden className="mb-0.5 size-3.5 text-accent" strokeWidth={1.75} />
        <span
          className={cn(
            'font-serif text-[26px] leading-none tracking-tight',
            light ? 'text-primary-foreground' : 'text-wine',
          )}
        >
          K
        </span>
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            'font-serif text-base leading-none tracking-[0.18em] sm:text-lg',
            light ? 'text-primary-foreground' : 'text-wine',
          )}
        >
          MAISON KADORA
        </span>
        <span
          className={cn(
            'mt-1.5 font-serif text-[11px] leading-none italic',
            light ? 'text-primary-foreground/75' : 'text-muted-foreground',
          )}
        >
          L’art de bien offrir
        </span>
      </span>
    </span>
  )
}
