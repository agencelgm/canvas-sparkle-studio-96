// Formulaire de la promo site internet a 47 000 F : champs, etapes et validation (partages par la page et les tests).

export type PromoSiteForm = {
  ready: "" | "oui" | "non";
  company: string;
  activity: string;
  city: string;
  clientsNeed: string;
  assets: string;
  firstName: string;
  lastName: string;
  country: string;
  phone: string;
  email: string;
};

export type PromoFieldKey = keyof PromoSiteForm;

export const emptyPromoForm: PromoSiteForm = {
  ready: "",
  company: "",
  activity: "",
  city: "",
  clientsNeed: "",
  assets: "",
  firstName: "",
  lastName: "",
  country: "+225",
  phone: "",
  email: "",
};

export const promoSteps: { title: string; fields: PromoFieldKey[] }[] = [
  { title: "Êtes-vous prêt ?", fields: ["ready"] },
  { title: "Votre entreprise", fields: ["company", "activity", "city"] },
  { title: "Votre futur site", fields: ["clientsNeed", "assets"] },
  { title: "Vos coordonnées", fields: ["firstName", "lastName", "phone", "email"] },
];

/** Garde les chiffres et retire l'indicatif s'il a ete tape dans le numero. */
export const digitsOnly = (raw: string, country: string) => {
  let d = raw.replace(/\D/g, "");
  const cc = country.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (cc && d.startsWith(cc) && d.length - cc.length >= 8) d = d.slice(cc.length);
  return d;
};

/**
 * Cote d'Ivoire : 10 chiffres, et seuls les mobiles (01, 05, 07) ont WhatsApp.
 * Les fixes (21, 22, 23, 24, 25, 27) sont refuses.
 */
export const phoneError = (raw: string, country: string): string | null => {
  const d = digitsOnly(raw, country);
  if (!d) return "Entrez votre numéro WhatsApp.";
  if (country === "+225") {
    if (d.length !== 10) return "Un numéro ivoirien a 10 chiffres, par exemple 07 00 00 00 00.";
    if (!/^0[157]/.test(d)) return "Ce numéro ressemble à un fixe. Entrez un numéro mobile qui a WhatsApp (01, 05 ou 07).";
    return null;
  }
  if (d.length < 8 || d.length > 12) return "Entrez un numéro WhatsApp valide.";
  return null;
};

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export const validatePromoFields = (f: PromoSiteForm, fields: PromoFieldKey[]) => {
  const e: Partial<Record<PromoFieldKey, string>> = {};
  for (const k of fields) {
    if (k === "ready" && !f.ready) e.ready = "Choisissez une réponse.";
    if (k === "company" && f.company.trim().length < 2) e.company = "Indiquez le nom de votre entreprise.";
    if (k === "activity" && f.activity.trim().length < 5) e.activity = "Dites-nous en quelques mots ce que fait votre entreprise.";
    if (k === "city" && f.city.trim().length < 2) e.city = "Indiquez votre ville ou votre quartier.";
    if (k === "clientsNeed" && f.clientsNeed.trim().length < 5) e.clientsNeed = "Dites-nous ce que vos clients doivent trouver sur le site.";
    if (k === "firstName" && !f.firstName.trim()) e.firstName = "Indiquez votre prénom.";
    if (k === "lastName" && !f.lastName.trim()) e.lastName = "Indiquez votre nom.";
    if (k === "phone") {
      const p = phoneError(f.phone, f.country);
      if (p) e.phone = p;
    }
    if (k === "email" && f.email.trim() && !emailOk(f.email)) e.email = "Adresse e-mail invalide (ou laissez vide).";
  }
  return e;
};

export const firstInvalidPromoStep = (f: PromoSiteForm) =>
  promoSteps.findIndex((s) => Object.keys(validatePromoFields(f, s.fields)).length > 0);
