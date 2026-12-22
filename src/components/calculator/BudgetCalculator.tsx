import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { normalizePhone } from "@/components/diagnostic/DiagnosticModal";
import { useDiagnostic } from "@/components/diagnostic/DiagnosticContext";
import { CALCULATOR_WEBHOOK_URL } from "@/data/calculatorConfig";
import { leadAgenceConfig } from "@/data/leadAgenceConfig";
import { siteContact } from "@/data/publicContent";
import {
  buildCalculatorLead, calc, formatF as F, formatRounded as R, nextStep, SECTORS,
  type CalcAnswers, type SectorKey,
} from "@/lib/budgetCalculator";

type Answers = Partial<CalcAnswers>;
type ChoiceKey = "sector" | "freq" | "margin" | "q" | "c";
type NumKey = "price" | "months" | "clients" | "fee";

const DEFAULT_COUNTRY = "+225";
const leadSchema = z.object({
  firstName: z.string().trim().min(1, "Indiquez votre prénom.").max(80),
  phone: z.string().trim().max(30).refine((v) => {
    const n = normalizePhone(v, DEFAULT_COUNTRY);
    return n.length >= 8 && n.length <= 12;
  }, "Entrez votre numéro WhatsApp (8 à 10 chiffres)."),
  email: z.string().trim().email("Adresse e-mail invalide.").max(255),
});

/** Numero au format international : +225 par defaut, sauf si un autre indicatif a ete saisi. */
const formatPhone = (raw: string) => {
  const d = normalizePhone(raw, DEFAULT_COUNTRY);
  const typedOtherCode = /^\s*(\+|00)/.test(raw) && !raw.replace(/\D/g, "").replace(/^00/, "").startsWith("225");
  return typedOtherCode ? `+${d}` : `${DEFAULT_COUNTRY} ${d}`;
};

const Mut = ({ children }: { children: ReactNode }) => <p className="dx-muted text-[15px] leading-6">{children}</p>;
const Kpi = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="bc-kpi"><span>{label}</span><b>{value}</b></div>
);

const BudgetCalculator = () => {
  const { open: openDiagnostic } = useDiagnostic();
  const [a, setA] = useState<Answers>({ months: 12, fee: 0 });
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [lead, setLead] = useState({ firstName: "", phone: "", email: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const choose = (k: ChoiceKey, v: string | number) =>
    setA((prev) => {
      const next = { ...prev, [k]: v } as Answers;
      if (k === "sector") { delete next.price; delete next.margin; delete next.q; delete next.c; delete next.freq; }
      return next;
    });

  const opt = (k: ChoiceKey, v: string | number, title: string, sub?: string) => (
    <button
      key={`${k}-${v}`} type="button" aria-pressed={a[k] === v} onClick={() => choose(k, v)}
      className={`dx-option min-w-0 flex-col !items-start !gap-1 text-left text-base font-bold ${a[k] === v ? "is-selected" : ""}`}
    >
      <span className="break-words">{title}</span>
      {sub && <small className="dx-muted break-words text-[15px] font-medium leading-5">{sub}</small>}
    </button>
  );

  const num = (id: NumKey, placeholder: string, label?: string) => (
    <input
      id={id} inputMode="numeric" placeholder={placeholder} aria-label={label} className="dx-input"
      value={a[id] ? Number(a[id]).toLocaleString("fr-FR") : ""}
      onChange={(e) => setA((prev) => ({ ...prev, [id]: Number(e.target.value.replace(/\D/g, "")) || 0 }))}
    />
  );

  const tens = (k: "q" | "c") => (
    <>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => opt(k, n, `${n} sur 10`))}
      </div>
      {opt(k, "?", "Je ne sais pas", "On utilise une estimation pour commencer")}
    </>
  );

  const immo = a.sector === "immo";
  const steps: { h: string; b: ReactNode; ok: boolean; next?: string }[] = [
    {
      h: "Combien faut-il investir en publicité ?",
      b: (
        <>
          <p className="text-base leading-7">Répondez à quelques questions simples. Aucune connaissance en marketing n'est nécessaire.</p>
          <Mut>Environ 2 minutes. « Je ne sais pas » est une réponse acceptée pour les questions difficiles.</Mut>
        </>
      ),
      ok: true, next: "Commencer",
    },
    {
      h: "Que vendez-vous ?",
      b: (Object.keys(SECTORS) as SectorKey[]).map((k) => opt("sector", k, SECTORS[k].t, SECTORS[k].s)),
      ok: !!a.sector,
    },
    {
      h: immo ? "Combien gagnez-vous sur une vente ou une location ?" : "Combien un client paie-t-il à chaque achat ?",
      b: (
        <>
          {immo && <Mut>Votre commission ou votre bénéfice, pas le prix du bien.</Mut>}
          {num("price", "Montant en F CFA", "Montant en F CFA")}
        </>
      ),
      ok: (a.price ?? 0) > 0,
    },
    ...(immo ? [] : [{
      h: "En un an, combien de fois un même client achète-t-il ?",
      b: (
        <>
          {opt("freq", 1, "Une seule fois")}
          {opt("freq", 2, "2 à 4 fois")}
          {opt("freq", 5, "5 à 11 fois")}
          {opt("freq", 12, "Tous les mois")}
          {opt("freq", "?", "Je ne sais pas", "Par prudence, on compte une seule fois")}
          {a.freq === 12 && (
            <>
              <label htmlFor="months" className="block pt-1 text-base font-bold">Pendant combien de mois reste-t-il en général ?</label>
              {num("months", "12")}
            </>
          )}
        </>
      ),
      ok: a.freq !== undefined,
    }]),
    ...(immo ? [] : [{
      h: "Sur 10 000 F encaissés, combien vous reste-t-il ?",
      b: (
        <>
          <Mut>Après avoir payé ce que coûte le produit ou le service.</Mut>
          {opt("margin", 0.8, "Presque tout", "Environ 8 000 F")}
          {opt("margin", 0.5, "La moitié", "Environ 5 000 F")}
          {opt("margin", 0.25, "Un quart", "Environ 2 500 F")}
          {opt("margin", 0.1, "Très peu", "Environ 1 000 F")}
          {opt("margin", "?", "Je ne sais pas")}
        </>
      ),
      ok: a.margin !== undefined,
    }]),
    {
      h: "Combien de nouveaux clients voulez-vous par mois ?",
      b: (
        <>
          {num("clients", "Ex. : 5", "Nombre de nouveaux clients par mois")}
          <Mut>Choisissez un nombre que vous pouvez réellement servir.</Mut>
        </>
      ),
      ok: (a.clients ?? 0) > 0,
    },
    {
      h: "Sur 10 personnes qui vous écrivent, combien sont sérieuses ?",
      b: (<><Mut>Elles ont le besoin et les moyens.</Mut>{tens("q")}</>),
      ok: a.q !== undefined,
    },
    { h: "Sur 10 personnes sérieuses, combien finissent par payer ?", b: tens("c"), ok: a.c !== undefined, next: "Voir mon budget" },
  ];

  const n = steps.length;
  const current = Math.min(step, n);
  const go = (delta: number) => { setStep(current + delta); window.scrollTo(0, 0); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const parsed = leadSchema.safeParse(lead);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setFailed(false);
    setSending(true);
    try {
      if (!CALCULATOR_WEBHOOK_URL) throw new Error("webhook non configure");
      const body = buildCalculatorLead(
        a as CalcAnswers,
        { firstName: parsed.data.firstName, phone: formatPhone(parsed.data.phone), email: parsed.data.email },
        window.location.origin + window.location.pathname,
        window.location.search,
      );
      const res = await fetch(CALCULATOR_WEBHOOK_URL, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
      setUnlocked(true);
    } catch (err) {
      console.error("calculateur", err);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const field = (id: "firstName" | "phone" | "email", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`bc-${id}`} className="mb-1.5 block text-base font-bold">{label}</label>
      <input
        id={`bc-${id}`} required className={`dx-input ${errors[id] ? "has-error" : ""}`} value={lead[id]}
        aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `bc-${id}-err` : undefined}
        onChange={(e) => setLead((p) => ({ ...p, [id]: e.target.value }))} {...props}
      />
      {errors[id] && <p id={`bc-${id}-err`} className="dx-error mt-1 text-[15px] font-semibold">{errors[id]}</p>}
    </div>
  );

  const gate = (intro: string, btn: string) => (
    <>
      <p className="text-base leading-7">{intro}</p>
      <form onSubmit={submit} noValidate className="mt-4 space-y-3.5">
        {field("firstName", "Prénom", { autoComplete: "given-name" })}
        {field("phone", "WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: DEFAULT_COUNTRY })}
        {field("email", "E-mail", { type: "email", autoComplete: "email" })}
        <button type="submit" disabled={sending} className="dx-btn-primary w-full text-base">
          {sending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Envoi en cours…</> : btn}
        </button>
        {failed && (
          <p role="alert" className="dx-error text-base font-semibold leading-6">
            L'envoi n'a pas abouti, vos chiffres ne peuvent pas être affichés pour le moment. Réessayez, ou{" "}
            <a href={siteContact.whatsapp} target="_blank" rel="noreferrer" className="underline">écrivez-nous sur WhatsApp</a>.
          </p>
        )}
        <Mut>Vos informations restent confidentielles. Nous pourrons vous recontacter sur WhatsApp.</Mut>
      </form>
    </>
  );

  const renderResult = () => {
    const full = a as CalcAnswers;
    const r = calc(full), S = SECTORS[full.sector], bad = r.level === "bad";
    const next = nextStep(r);
    const note = (
      <>
        <p className="dx-muted text-sm leading-6">
          Estimation, pas une garantie.{" "}
          {S.real ? "Le prix par contact s'appuie sur un petit échantillon de campagnes gérées par LGM." : "Le prix par contact est une hypothèse pour ce secteur."}
          {(full.q === "?" || full.c === "?") && ` Faute de vos chiffres, nous avons compté ${r.q} personnes sérieuses sur 10 et ${r.c} acheteur(s) sur 10.`}
        </p>
        <div><button type="button" className="dx-btn-ghost text-base" onClick={() => go(-1)}>Modifier mes réponses</button></div>
      </>
    );

    if (bad) {
      const ways: ReactNode[] = [];
      ways.push(<><b>Vendre plus à chaque fois</b> : un achat d'au moins {R(r.minPrice)} (lots, packs, vente en gros, produit plus cher).</>);
      if (full.sector !== "immo" && r.minFreq > r.freq && r.minFreq <= 52)
        ways.push(<><b>Faire revenir vos clients</b> : au moins {r.minFreq} achats par client au lieu de {r.freq}.</>);
      ways.push(<><b>Mieux vendre à ceux qui écrivent</b> : répondez vite et relancez. Deux fois plus d'acheteurs, c'est un client qui coûte deux fois moins cher.</>);
      ways.push(<><b>Vendre sans payer de publicité</b> : statuts WhatsApp, recommandations de vos clients, revendeurs et partenaires.</>);
      return (
        <>
          <div className="bc-box is-bad">
            <h2 className="bc-h2">La publicité vous ferait perdre de l'argent</h2>
            <p className="text-base leading-7">Ne dépensez rien en publicité avec ces chiffres.</p>
            <Kpi label="Publicité pour gagner 1 client" value={R(r.cost)} />
            <Kpi label="Ce qu'un client vous rapporte" value={R(r.gain)} />
            <Mut>« Rapporte » : ce qu'il vous reste en un an, après le coût de ce que vous vendez.</Mut>
          </div>
          <div className="bc-box">
            <h2 className="bc-h2">Comment la rendre rentable</h2>
            {unlocked
              ? <ul className="list-disc space-y-2.5 pl-5 text-base leading-7">{ways.map((w, i) => <li key={i}>{w}</li>)}</ul>
              : gate("Voyez le prix ou le nombre d'achats qu'il vous faudrait.", "Voir quoi changer")}
          </div>
          <div className="bc-box">
            <h2 className="bc-h2">Et maintenant ?</h2>
            <p className="text-base leading-7">Changez d'abord votre offre. En attendant, rejoignez notre groupe WhatsApp gratuit.</p>
            <a href={leadAgenceConfig.whatsappChannelUrl} target="_blank" rel="noopener noreferrer" className="dx-btn-primary mt-4 w-full text-base">
              Rejoindre le groupe WhatsApp gratuit
            </a>
          </div>
          {note}
        </>
      );
    }

    const V = r.level === "ok"
      ? ["C'est jouable", "Selon vos réponses, la publicité est rentable avec une bonne marge de sécurité."]
      : ["Rentable, mais serré", `Chaque client vous rapporte ${R(r.gain)} et vous coûte environ ${R(r.cost)} de publicité. Commencez petit et mesurez.`];
    return (
      <>
        <div className="bc-box">
          <Mut>Budget publicitaire à prévoir chaque mois</Mut>
          <div className="bc-big">{R(r.budget)}</div>
          <p className="text-base leading-7">Fourchette probable : {R(r.lo)} à {R(r.hi)}</p>
          {r.floored && <Mut>C'est le minimum pour un test utile. Il peut vous amener environ {r.got} clients : assurez-vous de pouvoir les servir.</Mut>}
          <Mut>Ce montant est payé à Facebook et Instagram. La gestion des publicités n'est pas comprise.</Mut>
          <label htmlFor="fee" className="mb-1.5 mt-3 block text-base font-bold">Vous payez quelqu'un pour les gérer ? Montant par mois</label>
          {num("fee", "0")}
        </div>
        <div className={`bc-box is-${r.level}`}>
          <h2 className="bc-h2">{V[0]}</h2>
          <p className="text-base leading-7">{V[1]}</p>
          {r.payback !== null && r.payback > 1 && (
            <p className="mt-2 text-base leading-7">Attention : vous ne récupérez votre argent qu'au {r.payback}<sup>e</sup> achat du client.</p>
          )}
        </div>
        <div className="bc-box">
          <h2 className="bc-h2">Vos chiffres à suivre</h2>
          {unlocked ? (
            <>
              <Kpi label="Budget par jour" value={F(r.budget / 30)} />
              <Kpi label="Contacts à obtenir par mois" value={Math.ceil(r.got * 100 / (r.q * r.c))} />
              <Kpi label="Personnes sérieuses par mois" value={Math.ceil(r.got * 10 / r.c)} />
              <Kpi label="Nouveaux clients par mois" value={r.got} />
              <Kpi label="Ne payez pas un contact plus de" value={F(r.maxCpl)} />
              <Kpi label="Publicité pour gagner 1 client" value={R(r.cost)} />
            </>
          ) : gate("Recevez le détail : contacts à obtenir, prix maximum par contact, coût d'un client.", "Voir mes chiffres")}
        </div>
        <div className="bc-box">
          <h2 className="bc-h2">Et maintenant ?</h2>
          {next === "diagnostic" ? (
            <>
              <p className="text-base leading-7">Faites votre diagnostic gratuit avec notre équipe.</p>
              <button type="button" className="dx-btn-primary mt-4 w-full text-base" onClick={() => openDiagnostic("calculateur-budget")}>
                Faire mon diagnostic gratuit
              </button>
            </>
          ) : (
            <>
              <p className="text-base leading-7">Apprenez à lancer vos premières publicités avec notre formation.</p>
              <Link to={leadAgenceConfig.formationFacebookPath} className="dx-btn-primary mt-4 w-full text-base">Découvrir la formation</Link>
            </>
          )}
        </div>
        {note}
      </>
    );
  };

  const x = steps[current];
  const Heading = current === 0 ? "h1" : "h2";
  return (
    <div className="dx-panel dx-inline bc-panel">
      <div className="dx-bar !rounded-none" role="progressbar" aria-label="Progression" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((current / n) * 100)}>
        <div className="dx-bar-fill transition-[width] duration-300" style={{ width: `${(current / n) * 100}%` }} />
      </div>
      <div className="min-w-0 space-y-4 p-5 sm:p-8">
        {current === n ? renderResult() : (
          <>
            <Heading className="dx-title !mt-0">{x.h}</Heading>
            <div className="space-y-3">{x.b}</div>
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              {current > 0 ? <button type="button" className="dx-btn-ghost text-base" onClick={() => go(-1)}>Retour</button> : <span />}
              <button type="button" className="dx-btn-primary text-base" disabled={!x.ok} onClick={() => go(1)}>{x.next ?? "Continuer"}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BudgetCalculator;
