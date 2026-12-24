import type { SVGProps } from 'react'

const strokeProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...strokeProps} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...strokeProps} {...props}>
      <path
        fill="currentColor"
        stroke="none"
        d="M14.5 8.5h2.3V5.4h-2.3a4.3 4.3 0 0 0-4.3 4.3v2.1H8v3.1h2.2v5.7h3.1v-5.7h2.4l.5-3.1h-2.9V9.8c0-.7.5-1.3 1.2-1.3Z"
      />
    </svg>
  )
}

export function PinterestIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...strokeProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10.2 18.4c.7-1.9 1.4-4.3 1.9-6.5" />
      <path d="M11.7 11.9c.4-.9 1.3-1.5 2.3-1.5 1.6 0 2.6 1.1 2.6 2.8 0 2.3-1.6 4-3.6 4-1.1 0-2-.5-2.4-1.3" />
    </svg>
  )
}
