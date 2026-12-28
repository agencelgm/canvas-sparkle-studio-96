import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { firePixelSubmitApplicationOnce, readFbCookie } from "@/lib/facebookPixel";
import { promoSiteConfig } from "@/data/promoSiteConfig";
import {
  digitsOnly,
  emptyPromoForm,
  firstInvalidPromoStep,
  promoSteps,
  validatePromoFields,
  type PromoFieldKey,
  type PromoSiteForm,
} from "@/lib/promoSiteForm";

const countries = [
  { code: "+225", label: "CI" }, { code: "+226", label: "BF" }, { code: "+221", label: "SN" },
  { code: "+223", label: "ML" }, { code: "+228", label: "TG" }, { code: "+229", label: "BJ" },
  { code: "+237", label: "CM" }, { code: "+224", label: "GN" }, { code: "+33", label: "FR" },
];

const readUtm = () => {
  const p = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach((k) => {
    const v = p.get(k);
    if (v) out[k] = v.slice(0, 300);
  });
  return out;
};

const inputClass =
  "w-full rounded-md border border-[rgba(240,217,150,0.22)] bg-[rgba(246,248,251,0.04)] px-4 py-3 text-base text-platinum placeholder:text-platinum/35 outline-none focus:border-[color:var(--cobalt-light)]";
const labelClass = "mb-2 block text-sm font-bold text-platinum";
const errClass = "mt-1.5 text-sm font-semibold text-[#ffb4a2]";

const total = promoSteps.length;

const PromoSiteForm = () => {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<PromoSiteForm>(emptyPromoForm);
  const [errors, setErrors] = useState<Partial<Record<PromoFieldKey, string>>>({});
  const [i, setI] = useState(0);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  const step = promoSteps[i];
  const isLast = i === total - 1;
  const notReady = f.ready === "non";

  const set = <K extends PromoFieldKey>(k: K, v: PromoSiteForm[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => {
      if (!p[k]) return p;
      const n = { ...p };
      delete n[k];
      return n;
    });
  };

  const go = (n: number) => {
    setI(n);
    const top = boxRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) boxRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  // Passage automatique a l'etape suivante (demande de Kader, 28/12) : sauf la derniere,
  // ou la personne appuie elle-meme sur « Envoyer ».
  const autoTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (autoTimer.current) window.clearTimeout(autoTimer.current);
  }, []);

  const stepValid = (n: number, form: PromoSiteForm) =>
    Object.keys(validatePromoFields(form, promoSteps[n].fields)).length === 0;

  const autoNext = (form: PromoSiteForm = f) => {
    if (isLast || !stepValid(i, form)) return;
    if (autoTimer.current) window.clearTimeout(autoTimer.current);
    const from = i;
    autoTimer.current = window.setTimeout(() => {
      setI((cur) => (cur === from ? from + 1 : cur));
      const top = boxRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) boxRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }, 280);
  };

  // Quand la personne quitte le dernier champ rempli de l'etape (en touchant ailleurs ou en fermant le clavier).
  const onFieldBlur = (e: FocusEvent<HTMLElement>) => {
    const to = e.relatedTarget as Node | null;
    if (to && boxRef.current?.contains(to)) return;
    autoNext();
  };

  // Touche Entree (ou « Suivant » du clavier du telephone) dans un champ d'une ligne.
  const onFieldKey = (k: PromoFieldKey) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || isLast) return;
    e.preventDefault();
    if (stepValid(i, f)) return autoNext();
    const fields = step.fields;
    const nextField = fields[fields.indexOf(k) + 1];
    if (nextField) document.getElementById(`p-${nextField}`)?.focus();
    else next();
  };

  const next = () => {
    const e = validatePromoFields(f, step.fields);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (!isLast) go(i + 1);
  };

  const submit = async () => {
    const bad = firstInvalidPromoStep(f);
    if (bad !== -1) {
      setErrors(validatePromoFields(f, promoSteps[bad].fields));
      go(bad);
      return;
    }
    setState("loading");
    const phone = `${f.country} ${digitsOnly(f.phone, f.country)}`;
    const body = {
      firstName: f.firstName.trim(),
      lastName: f.lastName.trim(),
      phone,
      email: f.email.trim(),
      company: f.company.trim(),
      activity: f.activity.trim(),
      city: f.city.trim(),
      clientsNeed: f.clientsNeed.trim(),
      assets: f.assets.trim(),
      readyThisWeek: f.ready,
      pageUrl: window.location.href.slice(0, 1000),
      utm: readUtm(),
      fbp: readFbCookie("_fbp"),
      fbc: readFbCookie("_fbc"),
    };

    // Piege a robots : un champ cache que les humains ne remplissent pas.
    if (honeypot.current?.value) {
      navigate(promoSiteConfig.merciPath);
      return;
    }

    const id = crypto.randomUUID();
    const phoneE164 = `${f.country}${digitsOnly(f.phone, f.country)}`;

    // 1) On garde toujours la demande en base (aucune demande perdue).
    const { error: dbError } = await supabase.from("demandes_services").insert({
      type: "site",
      pack_selectionne: "promo-47000",
      reponses: { ...body, fbp: undefined, fbc: undefined, submission_id: id, envoi: "direct-ghl" },
      nom: `${body.firstName} ${body.lastName}`.trim(),
      whatsapp: phone,
      email: body.email,
    });

    // 2) Envoi direct au webhook GoHighLevel, qui lance les WhatsApp automatiques.
    let ghlOk = false;
    try {
      const res = await fetch(promoSiteConfig.ghlWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          first_name: body.firstName,
          last_name: body.lastName,
          full_name: `${body.firstName} ${body.lastName}`.trim(),
          phone: phoneE164,
          email: body.email,
          company_name: body.company,
          city: body.city,
          source: promoSiteConfig.source,
          offre_dorigine: "Promo site 47 000 F (pub)",
          secteur_activite: body.activity,
          besoin_clients: body.clientsNeed,
          logo_photos_facebook: body.assets,
          pret_cette_semaine: body.readyThisWeek,
          tags: ["pub-site-47000", "pret-cette-semaine"],
          page_url: body.pageUrl,
          submission_id: id,
          ...body.utm,
        }),
      });
      ghlOk = res.ok;
    } catch {
      ghlOk = false;
    }

    if (dbError && !ghlOk) {
      setState("error");
      return;
    }
    firePixelSubmitApplicationOnce(`site47000-${id}`);
    navigate(promoSiteConfig.merciPath);
  };

  const field = (k: PromoFieldKey, label: string, props: { placeholder?: string; type?: string; textarea?: boolean; optional?: boolean; autoComplete?: string } = {}) => (
    <div>
      <label htmlFor={`p-${k}`} className={labelClass}>
        {label} {props.optional && <span className="font-semibold text-platinum/50">(facultatif)</span>}
      </label>
      {props.textarea ? (
        <textarea
          id={`p-${k}`}
          rows={3}
          value={f[k]}
          onChange={(e) => set(k, e.target.value)}
          onBlur={isLast ? undefined : onFieldBlur}
          placeholder={props.placeholder}
          className={inputClass}
          aria-invalid={!!errors[k]}
        />
      ) : (
        <input
          id={`p-${k}`}
          type={props.type ?? "text"}
          value={f[k]}
          onChange={(e) => set(k, e.target.value)}
          onBlur={isLast ? undefined : onFieldBlur}
          onKeyDown={onFieldKey(k)}
          enterKeyHint={isLast ? undefined : "next"}
          placeholder={props.placeholder}
          autoComplete={props.autoComplete}
          className={inputClass}
          aria-invalid={!!errors[k]}
        />
      )}
      {errors[k] && <p className={errClass}>{errors[k]}</p>}
    </div>
  );

  return (
    <div ref={boxRef} className="relative scroll-mt-6 rounded-xl border border-[color:var(--cobalt-border)] bg-[#0b1220] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] md:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[color:var(--cobalt-light)]">
          Demande de site · {i + 1}/{total}
        </p>
        <p className="text-xs font-semibold text-platinum/55">{step.title}</p>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-[rgba(240,217,150,0.12)]">
        <div className="h-full bg-[color:var(--cobalt)] transition-[width] duration-300" style={{ width: `${((i + 1) / total) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          initial={reduceMotion ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
          transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
          className="mt-6 space-y-5"
        >
          {i === 0 && (
            <>
              <h3 className="font-display text-2xl font-bold leading-snug text-platinum">
                Cette offre est réservée aux entreprises prêtes à démarrer cette semaine. Êtes-vous prêt à passer à l’action maintenant ?
              </h3>
              <p className="text-base leading-7 text-platinum/75">
                Nous ne vous demandons aucun argent maintenant. Vous payez seulement à la fin, quand le site vous plaît. Il faut juste être prêt, parce que nous bâtissons votre site en {promoSiteConfig.buildDays} jours.
              </p>
              <div className="grid gap-3" role="radiogroup" aria-label="Êtes-vous prêt à passer à l’action maintenant ?">
                {[
                  { v: "oui" as const, l: "Oui, je suis prêt cette semaine" },
                  { v: "non" as const, l: "Non, plus tard" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={f.ready === o.v}
                    onClick={() => {
                      set("ready", o.v);
                      if (o.v === "oui") autoNext({ ...f, ready: "oui" });
                    }}
                    className={`flex min-h-[54px] items-center justify-between rounded-md border px-4 py-3 text-left text-base font-semibold transition-colors ${
                      f.ready === o.v
                        ? "border-[color:var(--cobalt-light)] bg-[rgba(240,217,150,0.08)] text-platinum"
                        : "border-[rgba(240,217,150,0.2)] text-platinum/75 hover:border-[rgba(240,217,150,0.5)]"
                    }`}
                  >
                    {o.l}
                    {f.ready === o.v && <Check className="h-5 w-5 text-[color:var(--cobalt-light)]" aria-hidden="true" />}
                  </button>
                ))}
              </div>
              {errors.ready && <p className={errClass}>{errors.ready}</p>}
              {notReady && (
                <div className="rounded-md border border-[rgba(240,217,150,0.2)] p-4 text-sm leading-6 text-platinum/80">
                  Pas de souci. Cette offre à {promoSiteConfig.promoPrice} F est réservée à ceux qui démarrent cette semaine, parce que nous bâtissons les sites maintenant.
                  Quand vous serez prêt, écrivez-nous sur{" "}
                  <a
                    className="font-bold text-[color:var(--cobalt-light)] underline"
                    href={`${promoSiteConfig.whatsappUrl}?text=${encodeURIComponent("Bonjour, je m'intéresse à un site internet pour mon entreprise.")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp
                  </a>
                  .
                </div>
              )}
            </>
          )}

          {i === 1 && (
            <>
              {field("company", "Le nom de votre entreprise", { placeholder: "Ex. : Boutique Awa Couture", autoComplete: "organization" })}
              {field("activity", "Que fait votre entreprise, et pour quels clients ?", { textarea: true, placeholder: "Ex. : couture sur mesure pour femmes, robes de cérémonie et pagnes" })}
              {field("city", "Votre ville ou votre quartier", { placeholder: "Ex. : Cocody Angré, Abidjan" })}
            </>
          )}

          {i === 2 && (
            <>
              {field("clientsNeed", "Que doivent trouver vos clients sur votre site ?", { textarea: true, placeholder: "Ex. : nos services, nos prix, nos horaires, notre adresse, un bouton pour nous écrire" })}
              {field("assets", "Avez-vous un logo, des photos ou une page Facebook ?", { textarea: true, optional: true, placeholder: "Collez le lien de votre page, ou dites-nous ce que vous avez" })}
            </>
          )}

          {i === 3 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {field("firstName", "Prénom", { autoComplete: "given-name" })}
                {field("lastName", "Nom", { autoComplete: "family-name" })}
              </div>
              <div>
                <label htmlFor="p-phone" className={labelClass}>Votre numéro WhatsApp</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Indicatif du pays"
                    value={f.country}
                    onChange={(e) => set("country", e.target.value)}
                    className="rounded-md border border-[rgba(240,217,150,0.22)] bg-[#0b1220] px-2 py-3 text-base text-platinum"
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{c.label} {c.code}</option>
                    ))}
                  </select>
                  <input
                    id="p-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={f.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="07 00 00 00 00"
                    className={inputClass}
                    aria-invalid={!!errors.phone}
                  />
                </div>
                {errors.phone ? <p className={errClass}>{errors.phone}</p> : <p className="mt-1.5 text-xs text-platinum/50">Un numéro mobile, pas un fixe : notre équipe vous écrit sur WhatsApp.</p>}
              </div>
              {field("email", "Votre e-mail", { type: "email", optional: true, autoComplete: "email" })}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <input
        ref={honeypot}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {state === "error" && (
        <p className="mt-4 text-sm font-semibold text-[#ffb4a2]">
          L’envoi n’a pas marché. Réessayez, ou écrivez-nous directement sur{" "}
          <a className="underline" href={`${promoSiteConfig.whatsappUrl}?text=${encodeURIComponent(promoSiteConfig.whatsappText)}`} target="_blank" rel="noreferrer">WhatsApp</a>.
        </p>
      )}

      <div className="mt-7 flex items-center justify-between gap-3">
        {i > 0 ? (
          <button type="button" onClick={() => go(i - 1)} className="inline-flex items-center gap-2 text-sm font-bold text-platinum/70 hover:text-platinum">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour
          </button>
        ) : (
          <span />
        )}
        {!notReady && (
          isLast ? (
            <button type="button" onClick={submit} disabled={state === "loading"} className="btn-cobalt disabled:opacity-60">
              {state === "loading" ? "Envoi…" : "Envoyer ma demande"}
            </button>
          ) : (
            <button type="button" onClick={next} className="btn-cobalt">
              Continuer <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default PromoSiteForm;
