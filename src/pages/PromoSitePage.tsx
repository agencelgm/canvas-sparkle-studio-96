import { Helmet } from "react-helmet-async";
import { ArrowUpRight, Check, X } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import PromoSiteForm from "@/components/lead/PromoSiteForm";
import { promoClientSites, promoFaq, promoIncludes, promoRealisations, promoSiteConfig as c, promoStats } from "@/data/promoSiteConfig";
import { absUrl } from "@/lib/site";

const steps = [
  { t: "Vous remplissez la demande", b: "Cinq minutes, sur cette page. Aucun paiement à cette étape : il faut seulement être prêt à démarrer cette semaine, parce que nous bâtissons votre site tout de suite." },
  { t: `Nous bâtissons votre site en ${c.buildDays} jours`, b: `${c.pagesCount} pages, nom de domaine, hébergement, e-mail professionnel et fiche Google Maps. Lisible sur téléphone, avec un bouton WhatsApp.` },
  { t: "Vous le regardez", b: "Vous recevez le lien de votre site sur WhatsApp. Vous demandez les changements que vous voulez. Vous jugez sur pièce, pas sur une promesse." },
  { t: `Vous payez ${c.promoPrice} F quand il vous plaît`, b: `Vous réglez dans les ${c.payDays} jours qui suivent la livraison. Dès le paiement, nous branchons votre nom de domaine : le site est en ligne à votre nom. Passé ${c.payDays} jours, le tarif normal de ${c.normalPrice} F s’applique.` },
];

const facebookOnly = [
  "Les informations sont noyées dans les publications",
  "Les outils comme ChatGPT et Gemini la lisent mal",
  "Vos clients demandent encore « vous êtes où ? », « c’est combien ? »",
];
const withSite = [
  "Vos services, vos prix et votre adresse au même endroit",
  "Une page que Google, ChatGPT et Gemini peuvent lire",
  "Un bouton WhatsApp pour vous écrire tout de suite",
];

/** Exemple illustratif : une question posee a une IA, et la place vide d'une entreprise sans site. */
const AiAnswerIllustration = () => (
  <figure className="rounded-xl border border-[color:var(--cobalt-border)] bg-[#0b1220] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] md:p-6">
    <div className="flex items-center justify-between">
      <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-platinum/55">Assistant IA</p>
      <p className="text-[11px] font-semibold text-platinum/40">Exemple illustratif</p>
    </div>
    <div className="mt-4 ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[color:var(--cobalt)] px-4 py-3 text-sm font-semibold leading-6 text-[color:var(--cobalt-ink)]">
      Trouve-moi un bon traiteur à Cocody pour un mariage.
    </div>
    <div className="mt-4 max-w-[92%] rounded-2xl rounded-bl-sm border border-[rgba(240,217,150,0.14)] bg-[rgba(246,248,251,0.04)] px-4 py-3 text-sm leading-6 text-platinum/85">
      <p>Voici trois traiteurs à Cocody, d’après leurs sites internet :</p>
      <ol className="mt-3 space-y-2">
        {[1, 2, 3].map((n) => (
          <li key={n} className="flex items-center gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgba(240,217,150,0.14)] text-xs font-bold text-[color:var(--cobalt-light)]">{n}</span>
            <span className="h-2.5 flex-1 rounded-full bg-[rgba(246,248,251,0.14)]" aria-hidden="true" />
            <span className="text-[11px] font-semibold text-platinum/45">site web</span>
          </li>
        ))}
      </ol>
    </div>
    <div className="mt-4 rounded-lg border border-dashed border-[#ffb4a2]/60 px-4 py-3">
      <p className="text-sm font-bold text-[#ffb4a2]">Votre entreprise n’apparaît pas.</p>
      <p className="mt-1 text-xs leading-5 text-platinum/60">Elle a une page Facebook, mais pas de site que l’IA peut lire.</p>
    </div>
  </figure>
);

type SiteCard = { name: string; sector: string; img: string; url: string };

const SiteGrid = ({ items }: { items: readonly SiteCard[] }) => (
  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((r) => (
      <a
        key={r.url}
        href={r.url}
        target="_blank"
        rel="noreferrer"
        className="group block overflow-hidden rounded-lg border border-[rgba(240,217,150,0.16)] bg-[#0b1220] transition-colors hover:border-[color:var(--cobalt-light)]"
      >
        <div className="flex items-center gap-1.5 border-b border-[rgba(240,217,150,0.12)] px-3 py-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]/70" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]/70" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]/70" />
          <span className="ml-2 truncate text-[11px] text-platinum/40">{r.url.replace("https://", "")}</span>
        </div>
        <img src={r.img} alt={`Page d’accueil du site ${r.name}`} loading="lazy" width={1100} height={694} className="aspect-[1100/694] w-full object-cover object-top" />
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold text-platinum">{r.name}</p>
            <p className="truncate text-xs text-platinum/55">{r.sector}</p>
          </div>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-[color:var(--cobalt-light)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      </a>
    ))}
  </div>
);

const PromoSitePage = () => (
  <LeadShell>
    <Helmet>
      <title>{`Site internet à ${c.promoPrice} F, prêt en ${c.buildDays} jours | LGM`}</title>
      <meta
        name="description"
        content={`Offre exceptionnelle en Côte d’Ivoire : votre site internet bâti en ${c.buildDays} jours pour ${c.promoPrice} F au lieu de ${c.normalPrice} F. Vous payez seulement s’il vous plaît.`}
      />
      <meta name="robots" content="noindex, follow" />
      <link rel="canonical" href={absUrl(c.path)} />
    </Helmet>

    {/* 1. Promesse */}
    <section className="section-charcoal">
      <div className="container-wide grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div>
          <p className="section-kicker !mb-3">Offre exceptionnelle · Côte d’Ivoire · demandes {c.periodLabel}</p>
          <h1 className="max-w-3xl font-display text-[clamp(2.4rem,5.6vw,4.8rem)] font-extrabold uppercase leading-[0.95] text-platinum [text-wrap:balance]">
            En 2027, sans site internet, votre entreprise est <span className="text-[color:var(--cobalt-light)]">en danger.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-platinum/85 md:text-lg">
            Vos clients demandent de plus en plus à ChatGPT et à Gemini de leur trouver une entreprise.
          </p>
          <p className="mt-3 max-w-2xl text-base leading-7 text-platinum/85 md:text-lg">
            Pour répondre, ces outils lisent des sites internet. Avec une page Facebook seule, ils vous trouvent difficilement.
          </p>

          <div className="mt-7 inline-flex flex-wrap items-end gap-x-5 gap-y-2 rounded-xl border border-[color:var(--cobalt-border)] bg-[rgba(215,180,106,0.07)] px-5 py-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-platinum/60">Votre site en {c.buildDays} jours</p>
              <p className="mt-1 flex items-baseline gap-3">
                <span className="text-lg font-semibold text-platinum/45 line-through decoration-[#ffb4a2]/80">{c.normalPrice} F</span>
                <span className="font-display text-[2.6rem] font-extrabold leading-none text-[color:var(--cobalt-light)]">{c.promoPrice} F</span>
              </p>
            </div>
            <p className="max-w-[17rem] pb-1 text-sm font-semibold leading-5 text-platinum/80">4 pages, domaine, hébergement, e-mail pro et fiche Google Maps. Rien à payer avant : vous payez quand le site vous plaît.</p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#demande" className="btn-cobalt">Je réserve mon site</a>
            <a href="#realisations" className="btn-cobalt-outline">Voir les sites déjà bâtis</a>
          </div>
        </div>
        <AiAnswerIllustration />
      </div>
    </section>

    {/* 2. Les chiffres */}
    <section className="section-platinum">
      <div className="container-wide py-12 md:py-16">
        <p className="section-kicker !text-[color:var(--cobalt-dark)]">Ce que dit l’étude</p>
        <h2 className="public-h3 max-w-3xl text-platinum-text">La recherche change. Les réponses viennent des sites internet.</h2>
        <div className="mt-8 grid gap-5">
          {promoStats.map((s) => (
            <article key={s.figure} className="grid gap-4 rounded-lg border border-[color:var(--platinum-border)] bg-white p-6 md:grid-cols-[auto_1fr] md:items-center md:gap-8">
              <p className="font-display text-6xl font-extrabold leading-none text-[color:var(--cobalt-dark)]">{s.figure}</p>
              <div>
                <p className="text-lg leading-8 text-platinum-text">{s.text}</p>
                <a href={s.href} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-platinum-muted underline">
                Source : {s.source} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-[color:var(--platinum-border)] p-6">
            <h3 className="font-display text-2xl font-bold uppercase text-platinum-text">Une page Facebook seule</h3>
            <ul className="mt-4 space-y-3">
              {facebookOnly.map((t) => (
                <li key={t} className="flex gap-3 text-base leading-6 text-platinum-muted">
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-[#c2410c]" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border-2 border-[color:var(--cobalt)] bg-white p-6">
            <h3 className="font-display text-2xl font-bold uppercase text-platinum-text">Votre site internet</h3>
            <ul className="mt-4 space-y-3">
              {withSite.map((t) => (
                <li key={t} className="flex gap-3 text-base leading-6 text-platinum-text">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--cobalt-dark)]" aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* 2b. Ce qui est compris */}
    <section className="border-y border-[color:var(--cobalt-border)] bg-[#0d1626] text-platinum">
      <div className="container-wide py-12 md:py-16">
        <p className="section-kicker">Ce que vous recevez</p>
        <h2 className="public-h3 max-w-3xl text-platinum">Pour {c.promoPrice} F, tout est compris la première année.</h2>
        <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {promoIncludes.map((x) => (
            <li key={x.t} className="flex gap-3 border-t border-[rgba(240,217,150,0.16)] pt-4">
              <Check className="mt-1 h-5 w-5 shrink-0 text-[color:var(--cobalt-light)]" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-bold leading-tight text-platinum">{x.t}</p>
                <p className="mt-1 text-sm leading-6 text-platinum/70">{x.b}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm leading-6 text-platinum/70">
          Valeur normale : {c.normalPrice} F. Ensuite, le renouvellement est de {c.renewalPrice} F par an.
        </p>
      </div>
    </section>

    {/* 3. Les preuves */}
    <section id="realisations" className="section-charcoal scroll-mt-4">
      <div className="container-wide py-12 md:py-16">
        <p className="section-kicker">Nos réalisations</p>
        <h2 className="public-h3 max-w-3xl text-platinum">« À ce prix, c’est un faux site. » Regardez, puis jugez.</h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-platinum/75">
          Voici des sites que LGM a bâtis pour ses clients et pour des entreprises ivoiriennes. Chaque site est en ligne : ouvrez-le sur votre téléphone.
        </p>
        <h3 className="mt-10 font-display text-2xl font-bold uppercase text-[color:var(--cobalt-light)]">Les sites de nos clients</h3>
        <SiteGrid items={promoClientSites} />
        <h3 className="mt-12 font-display text-2xl font-bold uppercase text-[color:var(--cobalt-light)]">Des sites bâtis en décembre 2026</h3>
        <SiteGrid items={promoRealisations} />
        <p className="mt-5 text-xs leading-5 text-platinum/50">Certaines photos des sites de décembre sont des illustrations. Chaque site présente une entreprise réelle.</p>
      </div>
    </section>

    {/* 4. La methode */}
    <section className="section-platinum">
      <div className="container-wide py-12 md:py-16">
        <p className="section-kicker !text-[color:var(--cobalt-dark)]">Comment ça marche</p>
        <h2 className="public-h3 max-w-3xl text-platinum-text">Nous bâtissons d’abord. Vous payez ensuite.</h2>
        <ol className="mt-8 divide-y divide-[color:var(--platinum-border)] border-y border-[color:var(--platinum-border)]">
          {steps.map((s, n) => (
            <li key={s.t} className="grid gap-2 py-5 md:grid-cols-[90px_1fr_1.4fr] md:items-baseline md:gap-6">
              <span className="font-display text-3xl font-extrabold text-[color:var(--cobalt-dark)]">0{n + 1}</span>
              <h3 className="font-display text-2xl font-bold leading-tight text-platinum-text">{s.t}</h3>
              <p className="text-base leading-7 text-platinum-muted">{s.b}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* 5. Pourquoi ce prix + demande */}
    <section id="demande" className="section-charcoal scroll-mt-4">
      <div className="container-wide grid items-start gap-10 py-12 md:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="section-kicker">Pourquoi {c.promoPrice} F</p>
          <h2 className="public-h3 text-platinum">Pour que les petites entreprises soient visibles, elles aussi.</h2>
          <p className="mt-4 text-base leading-7 text-platinum/80">
            Beaucoup d’agences font des sites internet à des prix que les entreprises qui ont peu de moyens ne peuvent pas payer. Notre tarif normal est de {c.normalPrice} F.
          </p>
          <p className="mt-3 text-base leading-7 text-platinum/80">
            Pour lancer la nouvelle année de la bonne façon, nous faisons une offre exceptionnelle : {c.promoPrice} F. Elle n’est pas pour tout le monde.
          </p>
          <ul className="mt-6 space-y-3 border-l-2 border-[color:var(--cobalt)] pl-5">
            <li className="text-base leading-7 text-platinum/85">Réservée aux entreprises prêtes à démarrer cette semaine.</li>
            <li className="text-base leading-7 text-platinum/85">Demandes acceptées {c.periodLabel}.</li>
            <li className="text-base leading-7 text-platinum/85">Aucun argent demandé pour commencer. Vous payez quand le site vous plaît, dans les {c.payDays} jours après la livraison, sinon le tarif normal s’applique.</li>
            <li className="text-base leading-7 text-platinum/85">Dès le paiement, nous branchons votre nom de domaine et votre site est en ligne.</li>
            <li className="text-base leading-7 text-platinum/85">Une fois par mois, vous nous dites ce qui change sur votre site, et nous le faisons gratuitement.</li>
            <li className="text-base leading-7 text-platinum/85">Ensuite, le renouvellement est de {c.renewalPrice} F par an.</li>
          </ul>
        </div>
        <div className="min-w-0">
          <PromoSiteForm />
        </div>
      </div>
    </section>

    {/* 6. Questions */}
    <section className="section-platinum">
      <div className="container-wide max-w-4xl py-12 md:py-16">
        <p className="section-kicker !text-[color:var(--cobalt-dark)]">Vos questions</p>
        <h2 className="public-h3 text-platinum-text">Ce qu’on nous demande le plus.</h2>
        <div className="mt-6 divide-y divide-[color:var(--platinum-border)] border-y border-[color:var(--platinum-border)]">
          {promoFaq.map((q) => (
            <details key={q.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl font-bold text-platinum-text">
                {q.q}
                <span className="text-2xl text-[color:var(--cobalt-dark)] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 max-w-3xl text-base leading-7 text-platinum-muted">{q.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8">
          <a href="#demande" className="btn-cobalt">Je réserve mon site à {c.promoPrice} F</a>
        </div>
      </div>
    </section>

    {/* Bouton fixe sur telephone */}
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[color:var(--cobalt-border)] bg-[#070b12]/95 p-3 backdrop-blur md:hidden">
      <a href="#demande" className="btn-cobalt w-full justify-center">Réserver mon site à {c.promoPrice} F</a>
    </div>
  </LeadShell>
);

export default PromoSitePage;
