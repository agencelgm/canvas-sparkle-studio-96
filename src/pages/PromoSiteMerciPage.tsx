import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { MessageCircle, PenLine } from "lucide-react";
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
          Vous allez recevoir un message sur WhatsApp. Appelez-nous avec le bouton du message : notre assistante prend les détails de votre entreprise en 5 minutes.
        </p>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-platinum/85 md:text-lg">
          Nous bâtissons ensuite votre site en {c.buildDays} jours. Vous n’avez rien à payer maintenant : quand le site vous plaît, vous réglez {c.promoPrice} F dans les {c.payDays} jours, et nous branchons votre nom de domaine.
        </p>
        <a
          href={`${c.whatsappUrl}?text=${encodeURIComponent("Bonjour, je viens de faire ma demande de site internet à 47 000 F. Voici mes photos et mon logo :")}`}
          target="_blank"
          rel="noreferrer"
          className="btn-cobalt mt-8"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Envoyer mes photos sur WhatsApp
        </a>
        <div className="mx-auto mt-10 max-w-xl rounded-xl border border-[rgba(240,217,150,0.2)] p-5">
          <p className="text-base font-bold text-platinum">Vous préférez ne pas appeler ?</p>
          <p className="mt-2 text-sm leading-6 text-platinum/80">Répondez par écrit à quelques questions sur votre entreprise : nous bâtissons votre site avec vos réponses.</p>
          <Link to={c.infosPath} className="btn-cobalt mt-4">
            <PenLine className="h-4 w-4" aria-hidden="true" /> Donner les infos par écrit
          </Link>
        </div>
      </div>
    </section>
  </LeadShell>
);

export default PromoSiteMerciPage;
