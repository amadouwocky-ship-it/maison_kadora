import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  id?: string
  children: ReactNode
  uppercase?: boolean
  className?: string
}

export function SectionHeading({
  id,
  children,
  uppercase = true,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex items-center justify-center gap-4 sm:gap-6', className)}>
      <span
        aria-hidden
        className="h-px w-12 bg-gradient-to-r from-transparent to-accent sm:w-24"
      />
      <h2
        id={id}
        className={cn(
          'text-center font-serif text-2xl leading-tight text-wine sm:text-[28px]',
          uppercase ? 'tracking-[0.14em] uppercase' : 'tracking-tight',
        )}
      >
        {children}
      </h2>
      <span
        aria-hidden
        className="h-px w-12 bg-gradient-to-l from-transparent to-accent sm:w-24"
      />
    </div>
  )
}
