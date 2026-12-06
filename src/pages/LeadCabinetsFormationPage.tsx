import { Helmet } from "react-helmet-async";
import { ArrowRight } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import { CABINETS_WEBINAR_URL } from "@/data/leadAgenceConfig";

// Page non qualifiee des cabinets comptables : invitation au webinaire gratuit.
const LeadCabinetsFormationPage = () => (
  <LeadShell>
    <Helmet>
      <title>Formation gratuite pour cabinets comptables | LGM</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <section className="section-charcoal min-h-[70vh]">
      <div className="container-narrow py-16 text-center md:py-24">
        <p className="section-kicker">Merci pour vos réponses</p>
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-extrabold leading-[1.02] text-[color:var(--cobalt-light)] [text-wrap:balance]">
          Nous ne pouvons pas gérer votre campagne publicitaire pour le moment.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base font-semibold leading-7 text-platinum md:text-lg">
          C’est ce que montrent vos réponses. Mais nous avons une formation pour vous. Elle vous montre comment accroître votre chiffre d’affaires en 2027. Sans investir des millions en publicité. Sans recruter une grosse équipe commerciale.
        </p>
        <a href={CABINETS_WEBINAR_URL} className="btn-cobalt mt-8 w-full sm:w-auto">
          Je m’inscris au webinaire gratuit <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="mt-3 text-xs font-semibold text-platinum/60">Gratuit · En direct · En ligne</p>
      </div>
    </section>
  </LeadShell>
);

export default LeadCabinetsFormationPage;
