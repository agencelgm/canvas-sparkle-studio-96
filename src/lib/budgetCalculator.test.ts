import { describe, expect, it } from "vitest";
import { buildCalculatorLead, calc, DIAG, FLOOR, nextStep, SHARE } from "./budgetCalculator";

// Valeurs attendues produites par le prototype valide (memes entrees).
describe("calculateur de budget publicitaire", () => {
  it("garde les constantes du prototype", () => {
    expect([FLOOR, SHARE, DIAG]).toEqual([60000, 0.25, 405000]);
  });

  it("cabinet comptable, client mensuel : jouable", () => {
    const r = calc({ sector: "compta", price: 150000, freq: 12, months: 12, margin: 0.5, clients: 5, q: 4, c: 2, fee: 0 });
    expect(r).toMatchObject({ level: "ok", gain: 900000, cac: 27500, budget: 137500, lo: 60000, hi: 193750, leads: 63, serious: 26, maxCpl: 72000, payback: 1, floored: false });
  });

  it("produit a faible marge avec « Je ne sais pas » : non rentable, budget au minimum", () => {
    const r = calc({ sector: "produit", price: 3000, freq: 1, margin: 0.25, clients: 20, q: "?", c: "?", fee: 0 });
    expect(r).toMatchObject({ q: 3, c: 4, level: "bad", gain: 750, budget: 60000, floored: true, got: 28, minFreq: 12, payback: null });
    expect(Math.round(r.minPrice)).toBe(33333);
  });

  it("immobilier : marge et frequence ignorees", () => {
    const r = calc({ sector: "immo", price: 300000, clients: 2, q: "?", c: "?", margin: 0.1, freq: 12 });
    expect(r).toMatchObject({ m: 1, freq: 1, gain: 300000, cac: 75000, budget: 150000, lo: 90000, hi: 250000, level: "ok" });
  });

  it("formation : rentable mais serre", () => {
    const r = calc({ sector: "formation", price: 50000, freq: 1, margin: 0.8, clients: 10, q: 3, c: 1, fee: 0 });
    expect(r).toMatchObject({ level: "mid", gain: 40000, leads: 334, serious: 101, maxCpl: 1200 });
  });

  it("les frais de gestion s'ajoutent au cout par client", () => {
    const r = calc({ sector: "autre", price: 500000, freq: 2, margin: "?", clients: 10, q: 3, c: 2, fee: 100000 });
    expect(r).toMatchObject({ m: 0.4, level: "ok", maxCpl: 23400 });
    expect(Math.round(r.cost)).toBe(43333);
  });
});

describe("« Et maintenant ? »", () => {
  it("non rentable : groupe WhatsApp, meme avec un gros budget", () => {
    expect(nextStep({ level: "bad", budget: 900000, fee: 0 })).toBe("groupe");
  });
  it("budget + gestion a partir de 405 000 F : diagnostic", () => {
    expect(nextStep({ level: "ok", budget: 305000, fee: 100000 })).toBe("diagnostic");
    expect(nextStep({ level: "mid", budget: 405000, fee: 0 })).toBe("diagnostic");
  });
  it("en dessous de 405 000 F : formation", () => {
    expect(nextStep({ level: "ok", budget: 304999, fee: 100000 })).toBe("formation");
  });
});

describe("donnees envoyees a GoHighLevel", () => {
  const a = { sector: "compta" as const, price: 150000, freq: 12, months: 12, margin: 0.5, clients: 5, q: 4, c: 2, fee: 0 };
  const contact = { firstName: "Awa", phone: "+225 0700000000", email: "awa@example.com" };

  it("contient les champs attendus", () => {
    expect(buildCalculatorLead(a, contact, "https://agencelgm.com/calculateur-budget-publicitaire", "?utm_source=fb&fbclid=abc&autre=x")).toEqual({
      first_name: "Awa", phone: "+225 0700000000", email: "awa@example.com",
      source: "calculateur-budget", tags: ["calculateur"], secteur: "Comptabilité et conseil",
      prix_par_achat: 150000, marge: 0.5, achats_par_an: 12, clients_voulus: 5, serieux_sur_10: 4, acheteurs_sur_10: 2,
      budget_mensuel: 137500, cout_publicite_par_client: 27500, gain_par_client: 900000, verdict: "jouable",
      page_url: "https://agencelgm.com/calculateur-budget-publicitaire", utm_source: "fb", fbclid: "abc",
    });
  });
  it("sans parametre de suivi : aucun champ utm", () => {
    const lead = buildCalculatorLead(a, contact, "https://agencelgm.com/x");
    expect(Object.keys(lead).some((k) => k.startsWith("utm_") || k === "fbclid")).toBe(false);
  });
  it("verdicts : serre et non_rentable", () => {
    expect(buildCalculatorLead({ sector: "formation", price: 50000, freq: 1, margin: 0.8, clients: 10, q: 3, c: 1 }, contact, "").verdict).toBe("serre");
    expect(buildCalculatorLead({ sector: "produit", price: 3000, freq: 1, margin: 0.25, clients: 20, q: "?", c: "?" }, contact, "").verdict).toBe("non_rentable");
  });
});
