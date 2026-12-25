'use client'

import Link from 'next/link'
import { useState } from 'react'
import { HelpCircle, Mail, Minus, Phone, Plus } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import {
  FacebookIcon,
  InstagramIcon,
  SnapchatIcon,
  TikTokIcon,
} from '@/components/social-icons'
import type { Universe } from '@/lib/catalog'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/settings-db'
import { cn } from '@/lib/utils'

const navigationLinks = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#univers', label: 'Nos Univers' },
  { href: '#nouveautes', label: 'Nouveautés' },
  { href: '#sur-mesure', label: 'À propos' },
  { href: '#contact', label: 'Contact' },
]

const defaultUniverseLinks = [
  { href: '#univers', label: 'Kadora Bouquet' },
  { href: '#univers', label: 'Kadora Beauté' },
  { href: '#univers', label: 'Kadora Box' },
  { href: '#univers', label: 'Kadora Sacs' },
  { href: '#univers', label: 'Kadora Bijoux' },
  { href: '#univers', label: 'Kadora Chaussures' },
  { href: '#univers', label: 'Kadora Textile' },
]

const footerHeadingClasses = 'text-sm font-semibold tracking-wide text-primary-foreground'
const footerLinkClasses =
  'rounded-sm text-primary-foreground/75 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export function SiteFooter({
  settings = DEFAULT_SITE_SETTINGS,
  universes,
}: {
  settings?: SiteSettings
  universes?: Universe[]
}) {
  const [openSection, setOpenSection] = useState<'univers' | 'nav' | 'contact' | null>(null)

  const toggle = (section: 'univers' | 'nav' | 'contact') =>
    setOpenSection((prev) => (prev === section ? null : section))

  const universeLinks =
    universes && universes.length > 0
      ? universes.map((u) => ({ href: '#univers', label: u.name }))
      : defaultUniverseLinks

  const telHref = `tel:${settings.phone.replace(/\s+/g, '')}`

  const socialLinks = [
    { href: settings.facebookUrl, label: 'Maison Kadora sur Facebook', Icon: FacebookIcon, external: true },
    { href: settings.instagramUrl, label: 'Maison Kadora sur Instagram', Icon: InstagramIcon, external: true },
    { href: settings.snapchatUrl, label: 'Maison Kadora sur Snapchat', Icon: SnapchatIcon, external: true },
    { href: `mailto:${settings.email}`, label: 'Envoyer un e-mail à Maison Kadora', Icon: Mail, external: false },
    { href: settings.tiktokUrl, label: 'Maison Kadora sur TikTok', Icon: TikTokIcon, external: true },
  ]

  return (
    <footer id="contact" className="bg-background pb-4 sm:px-6 sm:pb-8 lg:px-8">
      <div className="mx-auto w-full max-w-6xl overflow-hidden border-t-2 border-accent bg-wine px-5 py-10 text-primary-foreground shadow-sm sm:rounded-b-2xl sm:px-10 sm:py-14">
        {/* Mobile brand header */}
        <div className="flex flex-col items-center text-center md:hidden">
          <BrandMark tone="light" />
          <p className="mt-3 max-w-xs font-serif text-xs leading-relaxed text-primary-foreground/75 italic">
            Le plaisir d’offrir et de se faire plaisir.
          </p>
        </div>

        {/* Mobile accordion sections */}
        <div className="mt-6 divide-y divide-primary-foreground/15 border-y border-primary-foreground/15 md:hidden">
          <div>
            <button
              type="button"
              onClick={() => toggle('univers')}
              aria-expanded={openSection === 'univers'}
              className="flex w-full items-center justify-between py-3.5 text-sm font-medium text-primary-foreground"
            >
              <span>Nos Univers</span>
              {openSection === 'univers' ? (
                <Minus className="size-4 text-primary-foreground/75" aria-hidden />
              ) : (
                <Plus className="size-4 text-primary-foreground/75" aria-hidden />
              )}
            </button>
            {openSection === 'univers' ? (
              <ul className="flex flex-col gap-2 pb-4 text-sm">
                {universeLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={footerLinkClasses}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            <button
              type="button"
              onClick={() => toggle('nav')}
              aria-expanded={openSection === 'nav'}
              className="flex w-full items-center justify-between py-3.5 text-sm font-medium text-primary-foreground"
            >
              <span>Navigation</span>
              {openSection === 'nav' ? (
                <Minus className="size-4 text-primary-foreground/75" aria-hidden />
              ) : (
                <Plus className="size-4 text-primary-foreground/75" aria-hidden />
              )}
            </button>
            {openSection === 'nav' ? (
              <ul className="flex flex-col gap-2 pb-4 text-sm">
                {navigationLinks.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={footerLinkClasses}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            <button
              type="button"
              onClick={() => toggle('contact')}
              aria-expanded={openSection === 'contact'}
              className="flex w-full items-center justify-between py-3.5 text-sm font-medium text-primary-foreground"
            >
              <span>Contact</span>
              {openSection === 'contact' ? (
                <Minus className="size-4 text-primary-foreground/75" aria-hidden />
              ) : (
                <Plus className="size-4 text-primary-foreground/75" aria-hidden />
              )}
            </button>
            {openSection === 'contact' ? (
              <ul className="flex flex-col gap-2.5 pb-4 text-sm">
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className={cn('inline-flex items-center gap-2.5', footerLinkClasses)}
                  >
                    <Mail className="size-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                    {settings.email}
                  </a>
                </li>
                <li>
                  <a
                    href={telHref}
                    className={cn('inline-flex items-center gap-2.5', footerLinkClasses)}
                  >
                    <Phone className="size-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                    {settings.phone}
                  </a>
                </li>
              </ul>
            ) : null}
          </div>
        </div>

        {/* Mobile centered social icons */}
        <ul className="mt-6 flex items-center justify-center gap-4 md:hidden" aria-label="Réseaux sociaux">
          {socialLinks.map(({ href, label, Icon, external }) => (
            <li key={label}>
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                aria-label={external ? `${label} (nouvel onglet)` : label}
                className="inline-flex size-8 items-center justify-center rounded-md text-primary-foreground/85 transition-colors hover:text-accent"
              >
                <Icon className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop 4-column grid */}
        <div className="hidden gap-10 md:grid md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <BrandMark tone="light" />
            <p className="mt-4 max-w-xs font-serif text-sm leading-relaxed text-primary-foreground/75 italic">
              Le plaisir d’offrir et de se faire plaisir.
            </p>
          </div>

          <nav aria-labelledby="footer-nav-title">
            <h2 id="footer-nav-title" className={footerHeadingClasses}>
              Navigation
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {navigationLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className={footerLinkClasses}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-universe-title">
            <h2 id="footer-universe-title" className={footerHeadingClasses}>
              Nos Univers
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {universeLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className={footerLinkClasses}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={footerHeadingClasses}>Contact &amp; Aide</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className={cn('inline-flex items-center gap-2.5', footerLinkClasses)}
                >
                  <Mail className="size-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                  {settings.email}
                </a>
              </li>
              <li>
                <a
                  href={telHref}
                  className={cn('inline-flex items-center gap-2.5', footerLinkClasses)}
                >
                  <Phone className="size-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                  {settings.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}?subject=Question%20fr%C3%A9quente`}
                  className={cn('inline-flex items-center gap-2.5', footerLinkClasses)}
                >
                  <HelpCircle className="size-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                  FAQ
                </a>
              </li>
            </ul>

            <ul className="mt-5 flex items-center gap-3.5" aria-label="Réseaux sociaux">
              {socialLinks.map(({ href, label, Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    aria-label={external ? `${label} (nouvel onglet)` : label}
                    className="inline-flex size-8 items-center justify-center rounded-md text-primary-foreground/85 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 pt-4 text-center text-xs text-primary-foreground/65 md:mt-12 md:flex-row md:border-t md:border-primary-foreground/15 md:pt-6 md:text-left">
          <p>
            © 2026 Maison Kadora. Tous droits réservés. — Conçu par{' '}
            <a
              href="https://wockytech.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-foreground/85 underline-offset-4 transition-colors hover:text-accent hover:underline"
            >
              WockyTech
            </a>
          </p>
          <ul className="flex items-center gap-6">
            <li>
              <Link
                href="/mentions-legales"
                className="underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
              >
                Mentions légales
              </Link>
            </li>
            <li>
              <Link
                href="/cgv"
                className="underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
              >
                CGV
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
