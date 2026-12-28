import { useRef, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { Check, MessageCircle } from "lucide-react";
import LeadShell from "@/components/lead/LeadShell";
import { supabase } from "@/integrations/supabase/client";
import { promoSiteConfig as c } from "@/data/promoSiteConfig";
import { digitsOnly, phoneError } from "@/lib/promoSiteForm";

// Formulaire d'infos du site, pour les personnes qui preferent ne pas appeler (demande de Kader, 28/12/2026).
// Questions ouvertes (regle de Kader) : ce que la personne ecrit sert a batir son site.
// Les reponses vont au workflow GHL 944aa0e5 (webhook), qui arrete les relances WhatsApp et previent Kader.

type Key = "firstName" | "phone" | "email" | "company" | "activity" | "services" | "different" | "contact" | "assets" | "style" | "domain";

const questions: { k: Key; label: string; placeholder: string; textarea?: boolean; optional?: boolean }[] = [
  { k: "company", label: "Le nom de votre entreprise", placeholder: "Ex. : Boutique Awa Couture" },
  { k: "activity", label: "Que fait votre entreprise, et dans quelle commune ?", placeholder: "Ex. : couture sur mesure pour femmes, à Cocody Angré", textarea: true },
  { k: "services", label: "Quels services ou produits voulez-vous montrer ? Avec les prix si vous le souhaitez.", placeholder: "Ex. : robes de cérémonie à partir de 35 000 F, retouches, pagnes", textarea: true },
  { k: "different", label: "Qu’est-ce qui vous rend différent des autres ?", placeholder: "Ex. : livraison en 48 h, 10 ans d’expérience, tissus importés", textarea: true },
  { k: "contact", label: "Comment vos clients vous joignent-ils ?", placeholder: "Numéro WhatsApp, téléphone, e-mail, adresse, horaires d’ouverture", textarea: true },
  { k: "assets", label: "Avez-vous un logo, des photos ou une page Facebook ?", placeholder: "Collez le lien de votre page. Vous pourrez envoyer logo et photos sur WhatsApp.", textarea: true, optional: true },
  { k: "style", label: "Un site ou un style que vous aimez ?", placeholder: "Un lien, des couleurs, une ambiance", textarea: true, optional: true },
  { k: "domain", label: "Une idée de nom de domaine ?", placeholder: "Ex. : awacouture.com", optional: true },
];

const inputClass =
  "w-full rounded-md border border-[rgba(240,217,150,0.22)] bg-[rgba(246,248,251,0.04)] px-4 py-3 text-base text-platinum placeholder:text-platinum/35 outline-none focus:border-[color:var(--cobalt-light)]";
const labelClass = "mb-2 block text-sm font-bold text-platinum";
const errClass = "mt-1.5 text-sm font-semibold text-[#ffb4a2]";

const readPrefill = () => {
  const p = new URLSearchParams(window.location.search);
  return { firstName: (p.get("n") ?? "").slice(0, 60), phone: (p.get("p") ?? "").slice(0, 20) };
};

const PromoSiteInfosPage = () => {
  const honeypot = useRef<HTMLInputElement>(null);
  const [f, setF] = useState<Record<Key, string>>(() => ({
    email: "", company: "", activity: "", services: "", different: "", contact: "", assets: "", style: "", domain: "",
    ...readPrefill(),
  }));
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [state, setState] = useState<"idle" | "loading" | "error" | "done">("idle");

  const set = (k: Key, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => {
      if (!p[k]) return p;
      const n = { ...p };
      delete n[k];
      return n;
    });
  };

  const validate = () => {
    const e: Partial<Record<Key, string>> = {};
    if (!f.firstName.trim()) e.firstName = "Entrez votre prénom.";
    const country = f.phone.trim().startsWith("+") && !f.phone.trim().startsWith("+225") ? "" : "+225";
    const pe = country ? phoneError(f.phone, country) : f.phone.replace(/\D/g, "").length < 8 ? "Entrez un numéro WhatsApp valide." : null;
    if (pe) e.phone = pe;
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Vérifiez l’adresse e-mail.";
    questions.forEach((q) => {
      if (!q.optional && f[q.k].trim().length < 2) e[q.k] = "Écrivez quelques mots ici.";
    });
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (state === "loading") return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`i-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (honeypot.current?.value) {
      setState("done");
      return;
    }
    setState("loading");

    const raw = f.phone.trim();
    const phoneE164 = raw.startsWith("+") && !raw.startsWith("+225") ? `+${raw.replace(/\D/g, "")}` : `+225${digitsOnly(raw, "+225")}`;
    const infos = questions
      .filter((q) => f[q.k].trim())
      .map((q) => `${q.label}\n${f[q.k].trim().slice(0, 1500)}`)
      .join("\n\n");
    const id = crypto.randomUUID();

    const { error: dbError } = await supabase.from("demandes_services").insert({
      type: "site",
      pack_selectionne: "promo-47000-infos",
      reponses: { ...f, submission_id: id, envoi: "direct-ghl", page_url: window.location.href.slice(0, 300) },
      nom: f.firstName.trim(),
      whatsapp: phoneE164,
      email: f.email.trim() || null,
    });

    let ghlOk = false;
    try {
      const res = await fetch(c.ghlInfosWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          first_name: f.firstName.trim(),
          phone: phoneE164,
          email: f.email.trim(),
          company_name: f.company.trim(),
          infos_site: infos,
          source: "promo-site-47000-infos",
          submission_id: id,
          rdv_debut: nextSlotUtc(),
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
    setState("done");
    window.scrollTo({ top: 0 });
  };

  const field = (k: Key, label: string, placeholder: string, opts: { textarea?: boolean; optional?: boolean; autoComplete?: string; type?: string } = {}) => (
    <div key={k}>
      <label htmlFor={`i-${k}`} className={labelClass}>
        {label} {opts.optional && <span className="font-semibold text-platinum/50">(facultatif)</span>}
      </label>
      {opts.textarea ? (
        <textarea id={`i-${k}`} rows={3} value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={placeholder} className={inputClass} aria-invalid={!!errors[k]} />
      ) : (
        <input id={`i-${k}`} type={opts.type ?? "text"} value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={placeholder} autoComplete={opts.autoComplete} className={inputClass} aria-invalid={!!errors[k]} />
      )}
      {errors[k] && <p className={errClass}>{errors[k]}</p>}
    </div>
  );

  return (
    <LeadShell>
      <Helmet>
        <title>{`Les infos de votre site | Site internet à ${c.promoPrice} F | LGM`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <section className="section-charcoal">
        <div className="container-narrow py-12 md:py-16">
          {state === "done" ? (
            <div className="text-center">
              <p className="section-kicker !mb-3">C’est reçu</p>
              <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold uppercase leading-[0.98] text-platinum">
                Merci, nous avons tout ce qu’il faut.
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-platinum/85 md:text-lg">
                Nous bâtissons votre site en {c.buildDays} jours et nous vous envoyons le lien sur WhatsApp. Vous ne payez rien maintenant : quand le site vous plaît, vous réglez {c.promoPrice} F dans les {c.payDays} jours.
              </p>
              <a
                href={`${c.whatsappUrl}?text=${encodeURIComponent("Bonjour, j'ai rempli les infos de mon site à 47 000 F. Voici mon logo et mes photos :")}`}
                target="_blank"
                rel="noreferrer"
                className="btn-cobalt mt-8"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> Envoyer mon logo et mes photos
              </a>
            </div>
          ) : (
            <>
              <p className="section-kicker !mb-3">Site internet à {c.promoPrice} F</p>
              <h1 className="font-display text-[clamp(2.1rem,5vw,3.4rem)] font-extrabold uppercase leading-[0.98] text-platinum">
                Les infos pour bâtir votre site
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-platinum/85 md:text-lg">
                Vous préférez écrire plutôt qu’appeler ? Répondez ici avec vos mots, en 5 minutes. Nous bâtissons votre site de {c.pagesCount} pages en {c.buildDays} jours, et vous ne payez qu’une fois satisfait. Offre valable jusqu’au {c.deadlineLabel}.
              </p>
              <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-xl border border-[color:var(--cobalt-border)] bg-[#0b1220] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] md:p-7">
                <div className="grid gap-5 sm:grid-cols-2">
                  {field("firstName", "Votre prénom", "Ex. : Awa", { autoComplete: "given-name" })}
                  {field("phone", "Votre numéro WhatsApp", "Ex. : 07 00 00 00 00", { autoComplete: "tel", type: "tel" })}
                </div>
                {field("email", "Votre e-mail", "Ex. : awa@gmail.com", { optional: true, autoComplete: "email", type: "email" })}
                {questions.map((q) => field(q.k, q.label, q.placeholder, { textarea: q.textarea, optional: q.optional }))}
                <input ref={honeypot} type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                {state === "error" && (
                  <p className={errClass}>L’envoi n’a pas marché. Vérifiez votre connexion et réessayez, ou écrivez-nous sur WhatsApp.</p>
                )}
                <button type="submit" disabled={state === "loading"} className="btn-cobalt w-full justify-center disabled:opacity-60">
                  <Check className="h-4 w-4" aria-hidden="true" /> {state === "loading" ? "Envoi…" : "Envoyer les infos de mon site"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </LeadShell>
  );
};

export default PromoSiteInfosPage;

/** Prochain créneau de 15 min pour le rappel de Kader (lun-ven, 11 h - 20 h heure d'Abidjan = UTC),
 * au moins 30 min après l'envoi. Format attendu par l'étape « Book Appointment » de GHL :
 * MM-DD-YYYY hh:mm AM/PM, en UTC. */
function nextSlotUtc(): string {
  const d = new Date(Date.now() + 30 * 60 * 1000);
  d.setUTCSeconds(0, 0);
  const m = d.getUTCMinutes();
  d.setUTCMinutes(Math.ceil(m / 15) * 15);
  const ok = (x: Date) => x.getUTCDay() >= 1 && x.getUTCDay() <= 5 && x.getUTCHours() >= 11 && (x.getUTCHours() < 19 || (x.getUTCHours() === 19 && x.getUTCMinutes() <= 45));
  if (!ok(d)) {
    if (d.getUTCHours() >= 11) d.setUTCDate(d.getUTCDate() + 1);
    d.setUTCHours(11, 0, 0, 0);
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1);
  }
  const p2 = (n: number) => String(n).padStart(2, "0");
  const h = d.getUTCHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}-${d.getUTCFullYear()} ${p2(h12)}:${p2(d.getUTCMinutes())} ${h < 12 ? "AM" : "PM"}`;
}
