// Calcul du budget publicitaire (lead magnet). Module pur : aucune dependance au navigateur.
// Les constantes, chiffres par secteur et regles de verdict viennent du prototype valide : ne pas les modifier.

export const FLOOR = 60000;
export const SHARE = 0.25;
export const DIAG = 405000;

export type SectorKey = "immo" | "compta" | "formation" | "produit" | "autre";
export type Sector = { t: string; s: string; cpl: [number, number, number]; q: number; c: number; m: number; real: boolean };

export const SECTORS: Record<SectorKey, Sector> = {
  immo: { t: "Immobilier", s: "Vente, location, résidences meublées", cpl: [900, 1500, 2500], q: 2, c: 1, m: 1, real: true },
  compta: { t: "Comptabilité et conseil", s: "Cabinets, création d'entreprise", cpl: [800, 2200, 3100], q: 4, c: 2, m: 0.5, real: true },
  formation: { t: "Formation et coaching", s: "Cours, ateliers, accompagnement", cpl: [300, 500, 900], q: 3, c: 1, m: 0.8, real: true },
  produit: { t: "Vente de produits", s: "Boutique, alimentation, mode, cosmétique…", cpl: [150, 250, 500], q: 3, c: 4, m: 0.4, real: true },
  autre: { t: "Un autre service", s: "BTP, sécurité, nettoyage, événementiel…", cpl: [1000, 2000, 3000], q: 3, c: 2, m: 0.4, real: false },
};

/** "?" = « Je ne sais pas » : on utilise l'estimation du secteur. */
export type Unknown = "?";
export type CalcAnswers = {
  sector: SectorKey;
  price: number;
  clients: number;
  q: number | Unknown;
  c: number | Unknown;
  margin?: number | Unknown;
  freq?: number | Unknown;
  months?: number;
  fee?: number;
};

export type Level = "ok" | "mid" | "bad";
export type Verdict = "jouable" | "serre" | "non_rentable";
export const VERDICTS: Record<Level, Verdict> = { ok: "jouable", mid: "serre", bad: "non_rentable" };

export function calc(a: CalcAnswers) {
  const S = SECTORS[a.sector], q = a.q === "?" ? S.q : a.q, c = a.c === "?" ? S.c : a.c, immo = a.sector === "immo";
  const m = immo ? 1 : (a.margin === "?" ? S.m : (a.margin as number));
  const f = immo || a.freq === "?" ? 1 : (a.freq as number), freq = f === 12 ? (a.months || 12) : f;
  const unit = a.price * m, gain = unit * freq;
  const perClient = 100 / (q * c);
  const [cacLo, cac, cacHi] = S.cpl.map((x) => x * perClient);
  const fee = a.fee || 0;
  // clients réellement obtenus si le budget minimum dépasse le besoin
  const got = Math.max(a.clients, Math.floor(FLOOR / cac));
  const feePer = fee / got, cost = cac + feePer;
  const level: Level = cost >= gain ? "bad" : (cost <= SHARE * gain && cacHi + feePer < gain) ? "ok" : "mid";
  const need = (x: number) => Math.max(x * a.clients, FLOOR);
  const budget = need(cac), leads = Math.ceil(a.clients * perClient - 1e-9);
  return {
    q, c, m, freq, unit, gain, cac, cost, level, fee, got, leads, budget, lo: need(cacLo), hi: need(cacHi), floored: cac * a.clients < FLOOR,
    serious: Math.ceil(leads * q / 10 - 1e-9), maxCpl: Math.max(0, Math.floor((gain - feePer) / perClient)),
    payback: freq > 1 ? Math.ceil(cost / unit) : null,
    minPrice: cost / (SHARE * m * freq), minFreq: Math.ceil(cost / (SHARE * unit)),
  };
}
export type CalcResult = ReturnType<typeof calc>;

/** Montant exact en F CFA. */
export const formatF = (n: number) => Math.round(n).toLocaleString("fr-FR") + " F";
/** Montant arrondi pour l'affichage (centaines sous 10 000 F, 5 000 F au-dela). */
export const formatRounded = (n: number) =>
  formatF(n < 1000 ? n : n < 10000 ? Math.round(n / 100) * 100 : Math.round(n / 5000) * 5000);

/** Suite proposee dans « Et maintenant ? ». */
export type NextStep = "groupe" | "diagnostic" | "formation";
export const nextStep = (r: Pick<CalcResult, "level" | "budget" | "fee">): NextStep =>
  r.level === "bad" ? "groupe" : r.budget + r.fee >= DIAG ? "diagnostic" : "formation";

const TRACKING_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"] as const;

/** Donnees envoyees au webhook GoHighLevel du calculateur. */
export function buildCalculatorLead(
  a: CalcAnswers,
  contact: { firstName: string; phone: string; email: string },
  pageUrl: string,
  search = "",
) {
  const r = calc(a);
  const params = new URLSearchParams(search);
  const tracking: Record<string, string> = {};
  TRACKING_KEYS.forEach((k) => { const v = params.get(k); if (v) tracking[k] = v.slice(0, 300); });
  return {
    first_name: contact.firstName,
    phone: contact.phone,
    email: contact.email,
    source: "calculateur-budget",
    tags: ["calculateur"],
    secteur: SECTORS[a.sector].t,
    prix_par_achat: a.price,
    marge: r.m,
    achats_par_an: r.freq,
    clients_voulus: a.clients,
    serieux_sur_10: r.q,
    acheteurs_sur_10: r.c,
    budget_mensuel: Math.round(r.budget),
    cout_publicite_par_client: Math.round(r.cost),
    gain_par_client: Math.round(r.gain),
    verdict: VERDICTS[r.level],
    page_url: pageUrl,
    ...tracking,
  };
}
