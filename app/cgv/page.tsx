import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Conditions générales de vente',
  description:
    'Conditions générales de vente de Maison Kadora : commande, prix, livraison et retours.',
}

const headingClasses = 'font-serif text-xl text-wine'

export default function CgvPage() {
  return (
    <LegalPage title="Conditions générales de vente" updatedAt="décembre 2026">
      <section>
        <h2 className={headingClasses}>Objet</h2>
        <p className="mt-2">
          Les présentes conditions régissent la vente des produits Maison Kadora : bouquets, rituels de
          beauté, coffrets cadeaux et compositions sur-mesure, proposés sur ce site.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Produits</h2>
        <p className="mt-2">
          Nos créations sont réalisées à la main. De légères variations de teintes, de
          contenants ou de composition peuvent exister d’une pièce à l’autre, sans altérer leur
          qualité.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Prix</h2>
        <p className="mt-2">
          Les prix sont indiqués en francs CFA (FCFA), toutes taxes comprises. Le montant total
          dû est celui affiché au moment de la confirmation de votre commande.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Commande et paiement</h2>
        <p className="mt-2">
          Après avoir composé votre panier, nos équipes confirment votre commande et son
          règlement par e-mail ou par téléphone. Le paiement en ligne étant en cours de
          déploiement, aucune donnée bancaire n’est collectée sur ce site pour le moment.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Livraison</h2>
        <p className="mt-2">
          Maison Kadora livre en express à domicile et en point relais. Les zones desservies, les frais
          et les délais vous sont communiqués lors de la confirmation de votre commande.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Rétractation et retours</h2>
        <p className="mt-2">
          S’agissant de produits frais ou personnalisés, les bouquets et coffrets ouverts ne
          peuvent être repris. Tout coffret endommagé pendant le transport doit être signalé à
          la livraison ou dans un délai de 24 heures à{' '}
          <a href="mailto:service@kadora.com" className="text-primary underline underline-offset-2">
            service@kadora.com
          </a>
          , avec une photo à l’appui.
        </p>
      </section>

      <section>
        <h2 className={headingClasses}>Litiges</h2>
        <p className="mt-2">
          Les présentes conditions sont soumises au droit camerounais. En cas de difficulté, nous
          privilégions toujours une solution amiable : contactez-nous à{' '}
          <a href="mailto:service@kadora.com" className="text-primary underline underline-offset-2">
            service@kadora.com
          </a>
          .
        </p>
      </section>
    </LegalPage>
  )
}
