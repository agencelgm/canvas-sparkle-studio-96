import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { firePixelLeadOnce, readFbCookie } from "@/lib/facebookPixel";
import { normalizePhone } from "@/components/diagnostic/DiagnosticModal";
import { leadSystemeConfig, revenueOptions, teamSizeOptions } from "@/data/leadSystemeConfig";
import { siteContact } from "@/data/publicContent";
import {
  emptySystemeForm,
  firstInvalidStep,
  systemeSteps,
  validateSystemeFields,
  type SystemeFieldKey,
  type SystemeForm,
} from "@/lib/leadSystemeSteps";

const countries = [
  { code: "+225", label: "CI" }, { code: "+221", label: "SN" }, { code: "+223", label: "ML" },
  { code: "+226", label: "BF" }, { code: "+228", label: "TG" }, { code: "+229", label: "BJ" },
  { code: "+237", label: "CM" }, { code: "+224", label: "GN" }, { code: "+33", label: "FR" },
  { code: "+1", label: "CA" },
];

const optionClass = (active: boolean) =>
  `min-h-[52px] rounded-md border px-4 py-3 text-left text-base font-semibold transition-colors ${
    active
      ? "border-[#f0d996] bg-[#f0d99614] text-platinum"
      : "border-[rgba(240,217,150,0.2)] text-platinum/70 hover:border-[#f0d99666] hover:text-platinum"
  }`;

const labelClass = "mb-2 block text-sm font-bold text-platinum";
const questionClass = "font-display text-xl font-bold leading-snug text-platinum outline-none md:text-2xl";

const readUtm = () => {
  const p = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach((k) => {
    const v = p.get(k);
    if (v) out[k] = v.slice(0, 300);
  });
  return out;
};

const salaryLabel = new Intl.NumberFormat("fr-FR").format(leadSystemeConfig.qualificationSalary);
const total = systemeSteps.length;
// Delai court avant de passer a l'etape suivante, pour voir la reponse choisie.
const AUTO_ADVANCE_MS = 220;

// Appelle onShown une fois, quand l'etape vient d'etre affichee (apres la sortie de la precedente).
const StepBody = ({ onShown, children }: { onShown: () => void; children: React.ReactNode }) => {
  useEffect(() => {
    onShown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>{children}</>;
};

const SystemeTestForm = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<number | null>(null);
  const firstRender = useRef(true);
  const [f, setF] = useState<SystemeForm>(emptySystemeForm);
  const [errors, setErrors] = useState<Partial<Record<SystemeFieldKey, string>>>({});
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const step = systemeSteps[stepIndex];
  const isLast = stepIndex === total - 1;

  const clearTimer = () => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  };
  useEffect(() => clearTimer, []);

  // A chaque changement d'etape on remonte le formulaire si besoin ; le focus se fait une fois la nouvelle etape affichee.
  const needsFocus = useRef(false);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) formRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [stepIndex, reduceMotion]);

  const focusStep = () => {
    if (!needsFocus.current) return;
    needsFocus.current = false;
    const panel = panelRef.current;
    const target = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>("[data-question]");
    target?.focus({ preventScroll: true });
  };

  const set = <K extends SystemeFieldKey>(k: K, v: SystemeForm[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => {
      if (!p[k]) return p;
      const n = { ...p };
      delete n[k];
      return n;
    });
  };

  const goTo = (i: number, dir: 1 | -1) => {
    clearTimer();
    needsFocus.current = true;
    setDirection(dir);
    setStepIndex(i);
  };

  const next = () => {
    const e = validateSystemeFields(f, step.fields, normalizePhone);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (!isLast) goTo(stepIndex + 1, 1);
  };

  const back = () => {
    if (stepIndex > 0) goTo(stepIndex - 1, -1);
  };

  // Etape a choix : on enregistre la reponse puis on passe a la suite.
  const choose = <K extends "decisionMaker" | "othersToConsult" | "teamSize" | "monthlyRevenue" | "canPaySalary">(
    k: K,
    v: SystemeForm[K],
  ) => {
    set(k, v);
    if (state === "loading") return;
    clearTimer();
    if (isLast) {
      // Derniere question : l'envoi part tout seul, puis redirection vers la page merci.
      const data = { ...f, [k]: v };
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        void send(data);
      }, AUTO_ADVANCE_MS);
    } else if (step.choice) {
      const from = stepIndex;
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        goTo(from + 1, 1);
      }, AUTO_ADVANCE_MS);
    }
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (state === "loading") return;
    if (!isLast) {
      next();
      return;
    }
    void send(f);
  };

  const send = async (form: SystemeForm) => {
    // Derniere etape : on revalide tout avant l'envoi.
    const bad = firstInvalidStep(form, normalizePhone);
    if (bad !== -1) {
      setErrors(validateSystemeFields(form, systemeSteps[bad].fields, normalizePhone));
      goTo(bad, bad < stepIndex ? -1 : 1);
      return;
    }
    setState("loading");
    const phone = `${form.country} ${normalizePhone(form.phone, form.country)}`;
    const { data, error } = await supabase.functions.invoke("lead-systeme", {
      body: {
        firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone, email: form.email.trim(),
        company: form.company.trim(), decisionMaker: form.decisionMaker, othersToConsult: form.othersToConsult,
        teamSize: form.teamSize, monthlyRevenue: form.monthlyRevenue, activity: form.activity.trim(),
        canPaySalary: form.canPaySalary,
        pageUrl: window.location.href.slice(0, 1000), utm: readUtm(),
        fbp: readFbCookie("_fbp"), fbc: readFbCookie("_fbc"),
      },
    });
    if (error || !data || data.error) {
      setState("error");
      return;
    }
    // Pixel "Lead" uniquement pour les prospects qualifiés (même identifiant que l'envoi serveur).
    if (data.fbEventId) firePixelLeadOnce(data.fbEventId);
    navigate(`${leadSystemeConfig.merciPath}?q=${data.qualified ? "1" : "0"}`);
  };

  const err = (k: SystemeFieldKey) =>
    errors[k] ? <p role="alert" className="mt-2 text-sm font-semibold text-[#ffb5a6]">{errors[k]}</p> : null;
  const input = (k: SystemeFieldKey) => `contact-field ${errors[k] ? "!border-[#ffb5a680]" : ""}`;

  const yesNo = (k: "decisionMaker" | "othersToConsult" | "canPaySalary") => (
    <div className="grid gap-3 sm:grid-cols-2">
      <button type="button" aria-pressed={f[k] === "oui"} className={optionClass(f[k] === "oui")} onClick={() => choose(k, "oui")}>Oui</button>
      <button type="button" aria-pressed={f[k] === "non"} className={optionClass(f[k] === "non")} onClick={() => choose(k, "non")}>Non</button>
    </div>
  );

  const whatsappHelp = `${siteContact.whatsapp}?text=${encodeURIComponent("Bonjour, je n'arrive pas à envoyer le formulaire pour tester le système.")}`;

  const question = (text: string) => (
    <h2 id="sys-question" data-question tabIndex={-1} className={questionClass}>{text}</h2>
  );

  const renderStep = () => {
    switch (step.id) {
      case "name":
        return (
          <div className="space-y-5">
            {question("Comment vous appelez-vous ?")}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sys-firstName" className={labelClass}>Prénom *</label>
                <input id="sys-firstName" data-autofocus className={input("firstName")} autoComplete="given-name" value={f.firstName} onChange={(e) => set("firstName", e.target.value)} />
                {err("firstName")}
              </div>
              <div>
                <label htmlFor="sys-lastName" className={labelClass}>Nom *</label>
                <input id="sys-lastName" className={input("lastName")} autoComplete="family-name" value={f.lastName} onChange={(e) => set("lastName", e.target.value)} />
                {err("lastName")}
              </div>
            </div>
          </div>
        );
      case "phone":
        return (
          <div className="space-y-5">
            {question("Quel est votre numéro WhatsApp ?")}
            <p className="-mt-2 text-sm text-platinum/65">C’est là que vous recevrez le système à tester.</p>
            <div>
              <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
                <select aria-label="Indicatif" className="contact-field" value={f.country} onChange={(e) => set("country", e.target.value)}>
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.label} {c.code}</option>)}
                </select>
                <input id="sys-phone" aria-labelledby="sys-question" data-autofocus type="tel" inputMode="tel" autoComplete="tel-national" className={input("phone")} placeholder="07 00 00 00 00" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              {err("phone")}
            </div>
          </div>
        );
      case "email":
        return (
          <div className="space-y-5">
            {question("Quelle est votre adresse email ?")}
            <div>
              <input id="sys-email" aria-labelledby="sys-question" data-autofocus type="email" inputMode="email" autoComplete="email" className={input("email")} value={f.email} onChange={(e) => set("email", e.target.value)} />
              {err("email")}
            </div>
          </div>
        );
      case "company":
        return (
          <div className="space-y-5">
            {question("Quel est le nom de votre entreprise ?")}
            <div>
              <input id="sys-company" aria-labelledby="sys-question" data-autofocus autoComplete="organization" className={input("company")} value={f.company} onChange={(e) => set("company", e.target.value)} />
              {err("company")}
            </div>
          </div>
        );
      case "activity":
        return (
          <div className="space-y-5">
            {question("Quel est votre secteur d’activité ? Que faites-vous ?")}
            <div>
              <textarea id="sys-activity" aria-labelledby="sys-question" data-autofocus rows={3} maxLength={600} className={input("activity")} placeholder="Exemple : vente de pièces auto, cabinet comptable, restaurant…" value={f.activity} onChange={(e) => set("activity", e.target.value)} />
              {err("activity")}
            </div>
          </div>
        );
      case "decisionMaker":
        return (
          <fieldset className="space-y-5" aria-labelledby="sys-question">
            {question("Êtes-vous le décisionnaire principal ?")}
            <div>{yesNo("decisionMaker")}{err("decisionMaker")}</div>
          </fieldset>
        );
      case "othersToConsult":
        return (
          <fieldset className="space-y-5" aria-labelledby="sys-question">
            {question("Y a-t-il d’autres personnes que vous devez consulter avant de décider ?")}
            <div>{yesNo("othersToConsult")}{err("othersToConsult")}</div>
          </fieldset>
        );
      case "teamSize":
        return (
          <fieldset className="space-y-5" aria-labelledby="sys-question">
            {question("Combien de personnes y a-t-il dans votre équipe ?")}
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                {teamSizeOptions.map((o) => (
                  <button key={o.value} type="button" aria-pressed={f.teamSize === o.value} className={optionClass(f.teamSize === o.value)} onClick={() => choose("teamSize", o.value)}>{o.label}</button>
                ))}
              </div>
              {err("teamSize")}
            </div>
          </fieldset>
        );
      case "monthlyRevenue":
        return (
          <fieldset className="space-y-5" aria-labelledby="sys-question">
            {question("Quel est votre chiffre d’affaires mensuel approximatif ?")}
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                {revenueOptions.map((o) => (
                  <button key={o.value} type="button" aria-pressed={f.monthlyRevenue === o.value} className={optionClass(f.monthlyRevenue === o.value)} onClick={() => choose("monthlyRevenue", o.value)}>{o.label}</button>
                ))}
              </div>
              {err("monthlyRevenue")}
            </div>
          </fieldset>
        );
      case "canPaySalary":
        return (
          <fieldset className="space-y-5" aria-labelledby="sys-question">
            {question(`Si on vous disait d’embaucher un employé qui demande ${salaryLabel} FCFA par mois, est-ce quelque chose que vous seriez en mesure de payer ?`)}
            <div>{yesNo("canPaySalary")}{err("canPaySalary")}</div>
            <p className="text-sm text-platinum/65">Dans tous les cas, vous recevez le système à tester.</p>
          </fieldset>
        );
      default:
        return null;
    }
  };

  const slide = reduceMotion ? 0 : 24 * direction;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="min-w-0 scroll-mt-4 space-y-6 rounded-xl border border-[rgba(240,217,150,0.22)] bg-[#0d1522] p-5 md:p-7">
      <div>
        <p className="font-display text-2xl font-bold text-platinum">Recevez le système à tester</p>
        <p className="mt-1 text-sm text-platinum/65">Moins de 2 minutes. Vous testez avant de décider quoi que ce soit.</p>
      </div>

      <div>
        <span className="sr-only" aria-live="polite">Question {stepIndex + 1} sur {total}</span>
        <div
          role="progressbar"
          aria-label="Avancement du formulaire"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={stepIndex + 1}
          className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(240,217,150,0.15)]"
        >
          <div
            className="h-full rounded-full bg-[#f0d996] transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${((stepIndex + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <div ref={panelRef} className="-mx-1 min-h-[210px] overflow-x-clip px-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -slide }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.32, 0.72, 0, 1] }}
          >
            <StepBody onShown={focusStep}>{renderStep()}</StepBody>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3">
        {stepIndex > 0 && (
          <button type="button" onClick={back} disabled={state === "loading"} className="min-h-[48px] rounded-md border border-[rgba(240,217,150,0.25)] px-5 text-sm font-semibold text-platinum/80 transition-colors hover:border-[#f0d99666] hover:text-platinum disabled:opacity-60">
            Retour
          </button>
        )}
        {!step.choice && !isLast && (
          <button type="submit" className="btn-cobalt min-w-0 flex-1 whitespace-normal leading-tight">Continuer</button>
        )}
        {isLast && state === "error" && (
          <button type="submit" className="btn-cobalt min-w-0 flex-1 whitespace-normal leading-tight">Réessayer</button>
        )}
        {isLast && state === "loading" && (
          <p role="status" className="flex-1 text-sm font-semibold text-platinum/80">Envoi en cours…</p>
        )}
      </div>

      {state === "error" && (
        <p role="alert" className="text-sm font-semibold text-[#ffb5a6]">
          L’envoi n’a pas abouti. Vérifiez votre connexion et réessayez, ou <a className="underline" href={whatsappHelp}>écrivez-nous sur WhatsApp</a>.
        </p>
      )}
      <p className="text-xs font-semibold text-platinum/55">Vos informations restent confidentielles. Gratuit et sans engagement.</p>
    </form>
  );
};

export default SystemeTestForm;
