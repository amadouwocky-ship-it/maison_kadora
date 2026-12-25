type IconProps = {
  className?: string
}

export function FacebookIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" />
    </svg>
  )
}

export function InstagramIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function SnapchatIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 3c-3 0-5 2.1-5 5.2v2.2c-.8.2-1.5.5-1.5 1.1 0 .5.6.8 1.2 1-.3 1.4-1.5 2.6-3.2 3.1.4.6 1.5.9 2.7 1 .3.7.7 1.4 1.6 1.4.8 0 1.4-.5 2.5-.5s1.7.5 2.5.5c.9 0 1.3-.7 1.6-1.4 1.2-.1 2.3-.4 2.7-1-1.7-.5-2.9-1.7-3.2-3.1.6-.2 1.2-.5 1.2-1 0-.6-.7-.9-1.5-1.1V8.2C17 5.1 15 3 12 3z" />
    </svg>
  )
}

export function TikTokIcon({ className = 'size-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.3 6.4a4.8 4.8 0 0 1-3.3-3.1 4.6 4.6 0 0 1-.2-1.3h-3.1v13.2a2.7 2.7 0 1 1-1.9-2.6V9.4a5.8 5.8 0 1 0 5 5.8V8.4a7.8 7.8 0 0 0 4.5 1.4V6.7c-.3 0-.7-.1-1-.3z" />
    </svg>
  )
}
