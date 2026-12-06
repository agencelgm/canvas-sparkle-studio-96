import { Helmet } from "react-helmet-async";
import { ArrowRight, BarChart3, Check, Megaphone, PhoneCall, Play } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import DiagnosticModal from "@/components/diagnostic/DiagnosticModal";
import { leadCabinetsConfig } from "@/data/leadCabinetsConfig";
import { useAbTest } from "@/hooks/useAbTest";
import { absUrl, breadcrumbSchema } from "@/lib/site";

const problems = [
  {
    title: "Le bouche-à-oreille ne suffit plus",
    body: "Les recommandations restent utiles. Mais elles ne suffisent pas à remplir votre agenda, surtout pendant la saison des bilans.",
  },
  {
    title: "Le cabinet d’à côté est visible. Le vôtre ne l’est pas.",
    body: "Une entreprise qui cherche un cabinet comptable compare ce qu’elle voit. Si elle ne vous trouve pas, elle contacte un autre cabinet.",
  },
  {
    title: "Vous êtes comptable, pas publicitaire",
    body: "Créer les annonces, suivre les campagnes et corriger ce qui ne fonctionne pas demande du temps. Nous nous en chargeons.",
  },
];

const steps = [
  {
    number: "01",
    title: "Vous remplissez le formulaire",
    body: "Quelques questions nous permettent de vérifier si nous pouvons aider votre cabinet.",
  },
  {
    number: "02",
    title: "Nous gérons vos campagnes",
    body: "Nous préparons, lançons et suivons vos campagnes publicitaires du début à la fin.",
  },
  {
    number: "03",
    title: "Vous recevez les appels",
    body: "Des entreprises d’Abidjan qui ont besoin d’un cabinet comptable vous contactent.",
  },
];

const deliverables = [
  {
    icon: Megaphone,
    title: "Vos campagnes publicitaires gérées",
    body: "Préparation, diffusion et optimisation. Vous n’avez pas à gérer la partie publicitaire.",
  },
  {
    icon: PhoneCall,
    title: "Des prospects qualifiés avec leurs coordonnées",
    body: "Vous recevez leurs informations pour les rappeler et vérifier leurs besoins comptables.",
  },
  {
    icon: BarChart3,
    title: "Un suivi des résultats",
    body: "Vous savez ce que vos campagnes produisent et ce que nous ajustons.",
  },
];

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Campagnes publicitaires pour cabinets comptables à Abidjan",
  description: "Gestion des campagnes publicitaires des cabinets comptables à Abidjan pour recevoir des prospects qualifiés.",
  provider: { "@type": "Organization", name: "Agence LGM" },
  areaServed: "Abidjan, Côte d’Ivoire",
};

const cabinetBreadcrumb = breadcrumbSchema([
  { name: "Accueil", path: "/" },
  { name: "Cabinets comptables à Abidjan", path: "/lead-cabinets-comptables" },
]);

const getEmbedUrl = (rawUrl: string) => {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace("www.", "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed${url.pathname}`;
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = url.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
};

const CabinetVideo = () => {
  const url = leadCabinetsConfig.videoUrl.trim();
  const embedUrl = url ? getEmbedUrl(url) : null;

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-xl border border-[color:var(--cobalt-border)] bg-charcoal shadow-2xl">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={leadCabinetsConfig.videoTitle}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : url ? (
          <video className="h-full w-full object-cover" controls playsInline poster={leadCabinetsConfig.videoPoster}>
            <source src={url} />
            Votre navigateur ne peut pas lire cette vidéo.
          </video>
        ) : (
          <>
            <img
              src={leadCabinetsConfig.videoPoster}
              alt="Professionnels africains réunis autour d’une table dans un bureau"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-charcoal/25" aria-hidden="true" />
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-left">
              <div>
                <p className="font-display text-xl font-bold text-platinum">Votre présentation LGM</p>
                <p className="mt-1 text-xs font-semibold text-platinum/80">Cabinets comptables · 1 min 30 à 2 min</p>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[color:var(--cobalt)] text-[color:var(--cobalt-ink)]" aria-hidden="true">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
            </div>
          </>
        )}
      </div>
      <figcaption className="mt-3 text-xs text-platinum/55">
        Photo d’illustration : <a href="https://www.pexels.com/photo/diverse-team-in-business-meeting-at-lagos-office-30677714/" target="_blank" rel="noreferrer" className="underline">Ninthgrid / Pexels</a>
      </figcaption>
    </figure>
  );
};

const LeadCabinetsComptablesPage = () => {
  const ab = useAbTest("lead-cabinets-comptables");
  const openForm = () => {
    const el = document.getElementById("formulaire");
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16), behavior: reduce ? "auto" : "smooth" });
  };
  const ctaLabel = ab.content.cta ?? "Voir si nous pouvons vous aider";

  return (
    <LeadShell>
      <div className="lead-cabinets">
        <Helmet>
          <title>Prospects qualifiés pour cabinets comptables | LGM</title>
          <meta name="description" content="Cabinets comptables à Abidjan : LGM gère vos campagnes publicitaires pour vous faire recevoir des appels de prospects qualifiés." />
          <meta name="robots" content="noindex, follow" />
          <link rel="canonical" href={absUrl("/lead-cabinets-comptables")} />
          <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
          <script type="application/ld+json">{JSON.stringify(cabinetBreadcrumb)}</script>
        </Helmet>

        <section className="section-charcoal">
          <div className="container-wide grid items-start gap-10 py-10 md:py-16 lg:grid-cols-[1fr_minmax(420px,0.95fr)] lg:gap-14">
            <div>
              <p className="section-kicker !mb-3">Cabinets d’expertise comptable · Abidjan</p>
              <h1 className="max-w-3xl font-display text-[clamp(2.45rem,5.8vw,4.8rem)] font-extrabold leading-[0.98] text-[color:var(--cobalt-light)] [text-wrap:balance]">
                {ab.content.headline ?? "Faites sonner le téléphone de votre cabinet comptable avec des prospects qualifiés"}
              </h1>
              <p className="mt-5 max-w-2xl text-base font-semibold leading-7 text-platinum md:text-lg">
                {ab.content.subtitle ?? "Pour les cabinets d’Abidjan. Nous gérons vos campagnes publicitaires. Vous recevez les appels."}
              </p>
              <button type="button" onClick={openForm} className="btn-cobalt mt-7 w-full sm:w-auto">
                {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-xs font-semibold text-platinum/60">Gratuit · Sans engagement · Quelques minutes</p>
              <p className="mt-8 max-w-2xl border-l-2 border-[color:var(--cobalt)] pl-5 text-base leading-7 text-platinum/75">
                Notre travail n’est pas de vous trouver des clients. C’est de faire sonner votre téléphone avec des prospects qualifiés : des entreprises d’Abidjan qui ont besoin d’un cabinet comptable.
              </p>
            </div>
            <div id="formulaire" className="scroll-mt-6">
              <DiagnosticModal
                inline
                source={leadCabinetsConfig.leadSource}
                onClose={() => {}}
                variant={ab.variant}
                experimentId={ab.experimentId}
                nonQualifiedPath={leadCabinetsConfig.nonQualifiedPath}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-[color:var(--cobalt-border)] bg-charcoal-soft">
          <div className="container-narrow py-12 md:py-16">
            <CabinetVideo />
          </div>
        </section>

        <section className="section-platinum">
          <div className="container-wide grid gap-8 py-12 md:py-16 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <div>
              <p className="section-kicker !mb-3">Le problème</p>
              <h2 className="public-h3 text-platinum-text">Votre expertise ne suffit pas si les entreprises ne vous voient pas.</h2>
            </div>
            <div>
              {problems.map((item, index) => (
                <article key={item.title} className="grid gap-2 border-t border-[color:var(--platinum-border)] py-5 first:pt-0 sm:grid-cols-[2.5rem_1fr] sm:gap-4">
                  <span className="font-display text-2xl font-extrabold text-[color:var(--cobalt-dark)]">0{index + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-bold leading-tight text-platinum-text">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-platinum-muted">{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-[color:var(--cobalt-border)] bg-charcoal-soft">
          <div className="container-wide py-12 md:py-16">
            <p className="section-kicker">Comment ça marche</p>
            <h2 className="public-h3 text-platinum">Trois étapes. Nous gérons la publicité.</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="border-t border-[color:var(--cobalt-border)] pt-5">
                  <span className="font-display text-3xl font-extrabold text-[color:var(--cobalt-light)]">{step.number}</span>
                  <h3 className="mt-4 font-display text-2xl font-bold text-platinum">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-platinum/65">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-platinum">
          <div className="container-wide py-12 md:py-16">
            <div className="max-w-2xl">
              <p className="section-kicker">Ce que vous recevez</p>
              <h2 className="public-h3 text-platinum-text">Un dispositif suivi, sans promesse de chiffres artificiels.</h2>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {deliverables.map(({ icon: Icon, title, body }) => (
                <article key={title} className="rounded-lg border border-[color:var(--platinum-border)] bg-background/5 p-5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-[color:var(--cobalt-subtle)] text-[color:var(--cobalt-dark)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold leading-tight text-platinum-text">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-platinum-muted">{body}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm leading-6 text-platinum-muted">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[color:var(--cobalt-dark)]" aria-hidden="true" />
              Vous gardez le contact avec chaque prospect et décidez si son besoin correspond à votre cabinet.
            </p>
          </div>
        </section>

        <section className="border-t border-[color:var(--cobalt-border)] bg-charcoal">
          <div className="container-narrow py-12 text-center md:py-16">
            <p className="section-kicker">Votre cabinet</p>
            <h2 className="public-h3 text-platinum">Vérifions si nous pouvons faire sonner votre téléphone.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-platinum/65">Répondez à quelques questions. Vous saurez immédiatement quelle est la prochaine étape.</p>
            <button type="button" onClick={openForm} className="btn-cobalt mt-7 w-full sm:w-auto">
              {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </LeadShell>
  );
};

export default LeadCabinetsComptablesPage;
