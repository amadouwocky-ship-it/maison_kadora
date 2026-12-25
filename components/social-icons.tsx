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
      <path d="M12 3.2c-3.1 0-5.1 2.2-5.1 5.3v1.9c-.4-.1-.9-.2-1.4-.1-.7.1-1.1.6-.9 1.2.2.5.8.7 1.5.9.2.1.4.3.3.6-.5 1.4-1.8 2.6-3.5 3.1-.4.1-.5.6-.1.9.8.5 1.8.8 2.8.9.3 0 .5.3.6.6.2.5.5 1 1.1 1 .7 0 1.4-.5 2.4-.5s1.4.7 2.3.7 1.4-.7 2.3-.7 1.7.5 2.4.5c.6 0 .9-.5 1.1-1 .1-.3.3-.6.6-.6 1-.1 2-.4 2.8-.9.4-.3.3-.8-.1-.9-1.7-.5-3-1.7-3.5-3.1-.1-.3.1-.5.3-.6.7-.2 1.3-.4 1.5-.9.2-.6-.2-1.1-.9-1.2-.5-.1-1 0-1.4.1V8.5c0-3.1-2-5.3-5.1-5.3z" />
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
