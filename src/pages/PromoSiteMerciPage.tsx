import { Helmet } from "react-helmet-async";
import { MessageCircle } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import { promoSiteConfig as c } from "@/data/promoSiteConfig";

const PromoSiteMerciPage = () => (
  <LeadShell>
    <Helmet>
      <title>{`Demande reçue | Site internet à ${c.promoPrice} F | LGM`}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <section className="section-charcoal">
      <div className="container-narrow py-14 text-center md:py-20">
        <p className="section-kicker !mb-3">Demande reçue</p>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-extrabold uppercase leading-[0.98] text-platinum">
          Merci. Votre site est en route.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-platinum/85 md:text-lg">
          Notre équipe vous écrit sur WhatsApp pour confirmer les détails de votre entreprise et recevoir vos photos ou votre logo.
        </p>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-platinum/85 md:text-lg">
          Nous bâtissons ensuite votre site en {c.buildDays} jours. S’il vous plaît, vous réglez {c.promoPrice} F dans les {c.payDays} jours qui suivent la livraison.
        </p>
        <a
          href={`${c.whatsappUrl}?text=${encodeURIComponent("Bonjour, je viens de faire ma demande de site internet à 47 000 F. Voici mes photos et mon logo :")}`}
          target="_blank"
          rel="noreferrer"
          className="btn-cobalt mt-8"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Envoyer mes photos sur WhatsApp
        </a>
      </div>
    </section>
  </LeadShell>
);

export default PromoSiteMerciPage;
