import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Mentions légales',
  description:
    'Mentions légales de Maison Kadora, maison de cadeaux : fleurs, beauté et coffrets sur-mesure.',
}

const headingClasses = 'font-serif text-xl text-wine'

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales" updatedAt="décembre 2026">
      <section>
        <h2 className={headingClasses}>Éditeur du site</h2>
        <p className="mt-2">
          Le présent site est édité par Maison Kadora, maison de cadeaux spécialisée dans les
          compositions florales, les soins de beauté et les coffrets sur-mesure, établie au
          Cameroun.
        </p>
        <p className="mt-2">
          Contact :{' '}
          <a href="mailto:service@kadora.com" className="text-primary underline underline-offset-2">
            service@kadora.com
          </a>{' '}
          —{' '}
          <a href="tel:+237620000000" className="text-primary underline underline-offset-2">
            +237 620 00 00 00
          </a>
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Hébergement</h2>
        <p className="mt-2">
          Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723,
          États-Unis (vercel.com).
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Propriété intellectuelle</h2>
        <p className="mt-2">
          L’ensemble des éléments du site (textes, visuels, identité graphique, marque et logo
          Maison Kadora) est la propriété exclusive de Maison Kadora. Toute reproduction ou représentation,
          totale ou partielle, sans autorisation écrite préalable est interdite.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Données personnelles</h2>
        <p className="mt-2">
          Les informations que vous nous transmettez (inscription au Club Maison Kadora, demandes par
          e-mail ou téléphone) sont utilisées uniquement pour vous répondre et vous envoyer nos
          actualités. Elles ne sont jamais revendues à des tiers.
        </p>
        <p className="mt-2">
          Vous pouvez exercer votre droit d’accès, de rectification ou de suppression en
          écrivant à{' '}
          <a href="mailto:service@kadora.com" className="text-primary underline underline-offset-2">
            service@kadora.com
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Cookies</h2>
        <p className="mt-2">
          Le site n’utilise aucun cookie publicitaire. Seules des mesures d’audience anonymes
          peuvent être réalisées pour améliorer votre expérience.
        </p>
      </section>
    </LegalPage>
  )
}
