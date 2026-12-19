import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { firePixelLeadOnce, readFbCookie } from "@/lib/facebookPixel";
import { normalizePhone } from "@/components/diagnostic/DiagnosticModal";
import { leadSystemeConfig, revenueOptions, teamSizeOptions } from "@/data/leadSystemeConfig";
import { siteContact } from "@/data/publicContent";

const countries = [
  { code: "+225", label: "CI" }, { code: "+221", label: "SN" }, { code: "+223", label: "ML" },
  { code: "+226", label: "BF" }, { code: "+228", label: "TG" }, { code: "+229", label: "BJ" },
  { code: "+237", label: "CM" }, { code: "+224", label: "GN" }, { code: "+33", label: "FR" },
  { code: "+1", label: "CA" },
];

type YesNo = "" | "oui" | "non";
type FormState = {
  firstName: string; lastName: string; country: string; phone: string; email: string;
  company: string; decisionMaker: YesNo; othersToConsult: YesNo;
  teamSize: string; monthlyRevenue: string; activity: string; canPaySalary: YesNo;
};

const empty: FormState = {
  firstName: "", lastName: "", country: "+225", phone: "", email: "", company: "",
  decisionMaker: "", othersToConsult: "", teamSize: "", monthlyRevenue: "", activity: "", canPaySalary: "",
};

const optionClass = (active: boolean) =>
  `min-h-[48px] rounded-md border px-4 py-3 text-left text-sm font-semibold transition-colors ${
    active
      ? "border-[#f0d996] bg-[#f0d99614] text-platinum"
      : "border-[rgba(240,217,150,0.2)] text-platinum/70 hover:border-[#f0d99666] hover:text-platinum"
  }`;

const labelClass = "mb-2 block text-sm font-bold text-platinum";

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

const SystemeTestForm = () => {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [f, setF] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  const set = (k: keyof FormState, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => {
      if (!p[k]) return p;
      const n = { ...p };
      delete n[k];
      return n;
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.firstName.trim()) e.firstName = "Indiquez votre prénom.";
    if (!f.lastName.trim()) e.lastName = "Indiquez votre nom.";
    const n = normalizePhone(f.phone, f.country);
    if (n.length < 8 || n.length > 12) e.phone = "Indiquez un numéro WhatsApp valide.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Indiquez un email valide.";
    if (!f.company.trim()) e.company = "Indiquez le nom de votre entreprise.";
    if (!f.decisionMaker) e.decisionMaker = "Répondez à cette question.";
    if (!f.othersToConsult) e.othersToConsult = "Répondez à cette question.";
    if (!f.teamSize) e.teamSize = "Choisissez la taille de votre équipe.";
    if (!f.monthlyRevenue) e.monthlyRevenue = "Choisissez une fourchette.";
    if (f.activity.trim().length < 5) e.activity = "Dites-nous en quelques mots ce que vous faites.";
    if (!f.canPaySalary) e.canPaySalary = "Répondez par oui ou par non.";
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      requestAnimationFrame(() =>
        document.getElementById(`sys-block-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }
    setState("loading");
    const phone = `${f.country} ${normalizePhone(f.phone, f.country)}`;
    const { data, error } = await supabase.functions.invoke("lead-systeme", {
      body: {
        firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone, email: f.email.trim(),
        company: f.company.trim(), decisionMaker: f.decisionMaker, othersToConsult: f.othersToConsult,
        teamSize: f.teamSize, monthlyRevenue: f.monthlyRevenue, activity: f.activity.trim(),
        canPaySalary: f.canPaySalary,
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

  const err = (k: keyof FormState) =>
    errors[k] ? <p role="alert" className="mt-2 text-sm font-semibold text-[#ffb5a6]">{errors[k]}</p> : null;
  const input = (k: keyof FormState) => `contact-field ${errors[k] ? "!border-[#ffb5a680]" : ""}`;

  const yesNo = (k: "decisionMaker" | "othersToConsult" | "canPaySalary") => (
    <div className="grid gap-3 sm:grid-cols-2">
      <button type="button" className={optionClass(f[k] === "oui")} onClick={() => set(k, "oui")}>Oui</button>
      <button type="button" className={optionClass(f[k] === "non")} onClick={() => set(k, "non")}>Non</button>
    </div>
  );

  const whatsappHelp = `${siteContact.whatsapp}?text=${encodeURIComponent("Bonjour, je n'arrive pas à envoyer le formulaire pour tester le système.")}`;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6 rounded-xl border border-[rgba(240,217,150,0.22)] bg-[#0d1522] p-5 md:p-7">
      <div>
        <p className="font-display text-2xl font-bold text-platinum">Recevez le système à tester</p>
        <p className="mt-1 text-sm text-platinum/65">2 minutes. Vous testez le système avant de décider quoi que ce soit.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div id="sys-block-firstName">
          <label htmlFor="sys-firstName" className={labelClass}>Prénom *</label>
          <input id="sys-firstName" className={input("firstName")} autoComplete="given-name" value={f.firstName} onChange={(e) => set("firstName", e.target.value)} />
          {err("firstName")}
        </div>
        <div id="sys-block-lastName">
          <label htmlFor="sys-lastName" className={labelClass}>Nom *</label>
          <input id="sys-lastName" className={input("lastName")} autoComplete="family-name" value={f.lastName} onChange={(e) => set("lastName", e.target.value)} />
          {err("lastName")}
        </div>
      </div>

      <div id="sys-block-phone">
        <label htmlFor="sys-phone" className={labelClass}>Numéro WhatsApp *</label>
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
          <select aria-label="Indicatif" className="contact-field" value={f.country} onChange={(e) => set("country", e.target.value)}>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.label} {c.code}</option>)}
          </select>
          <input id="sys-phone" type="tel" inputMode="tel" autoComplete="tel-national" className={input("phone")} placeholder="07 00 00 00 00" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
        {err("phone")}
      </div>

      <div id="sys-block-email">
        <label htmlFor="sys-email" className={labelClass}>Adresse email *</label>
        <input id="sys-email" type="email" autoComplete="email" className={input("email")} value={f.email} onChange={(e) => set("email", e.target.value)} />
        {err("email")}
      </div>

      <div id="sys-block-company">
        <label htmlFor="sys-company" className={labelClass}>Nom de votre entreprise *</label>
        <input id="sys-company" autoComplete="organization" className={input("company")} value={f.company} onChange={(e) => set("company", e.target.value)} />
        {err("company")}
      </div>

      <div id="sys-block-activity">
        <label htmlFor="sys-activity" className={labelClass}>Quel est votre secteur d’activité ? Que faites-vous ? *</label>
        <textarea id="sys-activity" rows={3} maxLength={600} className={input("activity")} placeholder="Exemple : vente de pièces auto, cabinet comptable, restaurant…" value={f.activity} onChange={(e) => set("activity", e.target.value)} />
        {err("activity")}
      </div>

      <div id="sys-block-decisionMaker">
        <p className={labelClass}>Êtes-vous le décisionnaire principal ? *</p>
        {yesNo("decisionMaker")}
        {err("decisionMaker")}
      </div>

      <div id="sys-block-othersToConsult">
        <p className={labelClass}>Y a-t-il d’autres personnes que vous devez consulter avant de décider ? *</p>
        {yesNo("othersToConsult")}
        {err("othersToConsult")}
      </div>

      <div id="sys-block-teamSize">
        <p className={labelClass}>Combien de personnes y a-t-il dans votre équipe ? *</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {teamSizeOptions.map((o) => (
            <button key={o.value} type="button" className={optionClass(f.teamSize === o.value)} onClick={() => set("teamSize", o.value)}>{o.label}</button>
          ))}
        </div>
        {err("teamSize")}
      </div>

      <div id="sys-block-monthlyRevenue">
        <p className={labelClass}>Votre chiffre d’affaires mensuel approximatif ? *</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {revenueOptions.map((o) => (
            <button key={o.value} type="button" className={optionClass(f.monthlyRevenue === o.value)} onClick={() => set("monthlyRevenue", o.value)}>{o.label}</button>
          ))}
        </div>
        {err("monthlyRevenue")}
      </div>

      <div id="sys-block-canPaySalary" className="rounded-lg border border-[rgba(240,217,150,0.22)] p-4">
        <p className={labelClass}>
          Si on vous disait d’embaucher un employé qui demande {salaryLabel} FCFA par mois, est-ce quelque chose que vous seriez en mesure de payer ? *
        </p>
        {yesNo("canPaySalary")}
        {err("canPaySalary")}
      </div>

      <button type="submit" disabled={state === "loading"} className="btn-cobalt w-full disabled:opacity-60">
        {state === "loading" ? "Envoi en cours…" : "Tester le système maintenant"}
      </button>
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
