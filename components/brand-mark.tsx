import Image from 'next/image'
import { cn } from '@/lib/utils'

type BrandMarkProps = {
  tone?: 'dark' | 'light'
  className?: string
}

export function BrandMark({ tone = 'dark', className }: BrandMarkProps) {
  const light = tone === 'light'

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden',
        light
          ? 'rounded-2xl border border-accent/50 bg-[#faf5ec] p-1.5 shadow-sm'
          : 'rounded-lg',
        className,
      )}
    >
      <Image
        src="/images/logo-maison-kadora.jpg"
        alt="Maison Kadora"
        width={160}
        height={160}
        priority
        className={cn(
          'object-contain',
          light ? 'size-24 sm:size-28' : 'size-14 sm:size-[68px]',
        )}
      />
    </span>
  )
}
