import { Headphones, Lock, Truck } from 'lucide-react'

const commitments = [
  {
    icon: Truck,
    title: 'Livraison express',
    text: 'À domicile et en point relais',
  },
  {
    icon: Lock,
    title: 'Paiement sécurisé',
    text: 'Transactions 100 % cryptées',
  },
  {
    icon: Headphones,
    title: 'Service client 7j/7',
    text: 'À votre écoute au quotidien',
  },
]

export function TrustBar() {
  return (
    <section aria-label="Nos engagements" className="pt-8 sm:pt-14">
      <ul className="mx-auto grid w-full max-w-6xl grid-cols-3 divide-x divide-border px-2 sm:divide-x-0 sm:gap-6 sm:px-6 lg:px-8">
        {commitments.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex flex-col items-center justify-center gap-1.5 px-2 text-center sm:flex-row sm:justify-start sm:gap-3 sm:px-0 sm:text-left"
          >
            <Icon aria-hidden className="size-5 shrink-0 text-primary sm:size-7" strokeWidth={1.5} />
            <div>
              <p className="text-[11px] leading-tight font-semibold text-foreground sm:text-sm">
                {title}
              </p>
              <p className="hidden text-[13px] leading-relaxed text-muted-foreground sm:block">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
