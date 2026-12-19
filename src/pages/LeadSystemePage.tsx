import { Helmet } from "react-helmet-async";
import { Check, MessageCircle, PhoneCall, UserCheck } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import SystemeTestForm from "@/components/lead/SystemeTestForm";
import teamPhoto from "@/assets/cabinet-comptable-abidjan.jpg.asset.json";
import { leadSystemeConfig } from "@/data/leadSystemeConfig";
import { absUrl } from "@/lib/site";

const pains = [
  "Un client appelle à 21 h. Personne ne décroche. Il appelle votre concurrent.",
  "Un message arrive le dimanche. Il reste sans réponse jusqu’au lundi. Le prospect est déjà parti.",
  "Votre équipe est occupée, en congé ou en pause. Pendant ce temps, des ventes s’en vont.",
];

const steps = [
  {
    icon: UserCheck,
    title: "Vous remplissez le formulaire",
    body: "Deux minutes. Nous savons ainsi qui vous êtes et ce que vous faites.",
  },
  {
    icon: MessageCircle,
    title: "Vous recevez un message WhatsApp",
    body: "Écrivez, posez vos questions. Le système vous répond tout de suite, à toute heure.",
  },
  {
    icon: PhoneCall,
    title: "Vous appelez et vous jugez",
    body: "Appelez le numéro de test. Si le système vous plaît, nous l’installons chez vous.",
  },
];

const LeadSystemePage = () => (
  <LeadShell>
    <Helmet>
      <title>Testez le système qui répond à vos clients 24h/24 | LGM</title>
      <meta name="description" content="Testez gratuitement le système qui répond aux appels et aux messages de vos prospects, les qualifie et les relance, à toute heure." />
      <meta name="robots" content="noindex, follow" />
      <link rel="canonical" href={absUrl(leadSystemeConfig.path)} />
    </Helmet>

    <section className="section-charcoal">
      <div className="container-wide grid items-start gap-10 py-10 md:py-16 lg:grid-cols-[1fr_minmax(420px,0.95fr)] lg:gap-14">
        <div>
          <p className="section-kicker !mb-3">Entreprises · Test gratuit</p>
          <h1 className="max-w-3xl font-display text-[clamp(2.3rem,5.4vw,4.6rem)] font-extrabold leading-[0.98] text-[color:var(--cobalt-light)] [text-wrap:balance]">
            Vous perdez de l’argent parce que votre équipe n’est pas disponible 24h/24 et 7j/7.
          </h1>
          <p className="mt-5 max-w-2xl text-base font-semibold leading-7 text-platinum md:text-lg">
            Nous mettons en place un système qui répond à vos prospects, les qualifie et les relance. Testez-le avant de l’installer dans votre entreprise.
          </p>
          <ul className="mt-7 max-w-2xl space-y-3 border-l-2 border-[color:var(--cobalt)] pl-5">
            {pains.map((p) => (
              <li key={p} className="text-base leading-7 text-platinum/80">{p}</li>
            ))}
          </ul>
          <figure className="mt-8 hidden lg:block">
            <img src={teamPhoto.url} alt="Équipe réunie autour d’une table dans un bureau" className="aspect-[16/9] w-full rounded-xl border border-[color:var(--cobalt-border)] object-cover" loading="lazy" />
            <figcaption className="mt-2 text-xs text-platinum/55">
              Photo d’illustration : <a href="https://www.pexels.com/photo/diverse-team-in-business-meeting-at-lagos-office-30677714/" target="_blank" rel="noreferrer" className="underline">Ninthgrid / Pexels</a>
            </figcaption>
          </figure>
        </div>
        <div id="formulaire" className="min-w-0 scroll-mt-6">
          <SystemeTestForm />
        </div>
      </div>
    </section>

    <section className="section-platinum">
      <div className="container-wide py-12 md:py-16">
        <p className="section-kicker">Comment ça marche</p>
        <h2 className="public-h3 text-platinum-text">Trois étapes. Vous testez avant de décider.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, i) => (
            <article key={title} className="rounded-lg border border-[color:var(--platinum-border)] bg-background/5 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[color:var(--cobalt-subtle)] text-[color:var(--cobalt-dark)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-sm font-bold uppercase tracking-[0.14em] text-[color:var(--cobalt-dark)]">Étape 0{i + 1}</p>
              <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-platinum-text">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-platinum-muted">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 flex items-start gap-2 text-sm leading-6 text-platinum-muted">
          <Check className="mt-1 h-4 w-4 shrink-0 text-[color:var(--cobalt-dark)]" aria-hidden="true" />
          Tout le monde peut tester le système. Aucun paiement n’est demandé pour le test.
        </p>
      </div>
    </section>
  </LeadShell>
);

export default LeadSystemePage;
