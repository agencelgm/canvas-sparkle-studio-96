import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { MessageCircle, PhoneCall } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import { leadSystemeConfig } from "@/data/leadSystemeConfig";

const LeadSystemeMerciPage = () => {
  const [params] = useSearchParams();
  const qualified = params.get("q") === "1";
  const whatsapp = `${leadSystemeConfig.whatsappUrl}?text=${encodeURIComponent(leadSystemeConfig.whatsappText)}`;

  return (
    <LeadShell>
      <Helmet>
        <title>Votre test du système | LGM</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <section className="section-charcoal">
        <div className="container-narrow py-12 text-center md:py-20">
          <p className="section-kicker">Demande reçue</p>
          <h1 className="font-display text-[clamp(2.1rem,5vw,3.6rem)] font-extrabold leading-[1] text-[color:var(--cobalt-light)] [text-wrap:balance]">
            C’est à vous de jouer : testez le système.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-platinum/80">
            Vous allez recevoir un message sur WhatsApp. Vous pouvez aussi lancer le test tout de suite.
          </p>

          <div className="mx-auto mt-8 grid max-w-xl gap-4">
            <a href={whatsapp} className="btn-cobalt w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Écrire sur WhatsApp
            </a>
            <a href={`tel:${leadSystemeConfig.novaPhoneHref}`} className="btn-cobalt-outline w-full">
              <PhoneCall className="h-4 w-4" aria-hidden="true" /> Appeler le numéro de test : {leadSystemeConfig.novaPhoneDisplay}
            </a>
          </div>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-6 text-platinum/65">
            Essayez de le mettre à l’épreuve : posez vos vraies questions, comme le ferait un client.
            {qualified && " Si le système vous plaît, vous pourrez réserver un rendez-vous pour l’installer chez vous."}
          </p>
        </div>
      </section>
    </LeadShell>
  );
};

export default LeadSystemeMerciPage;
