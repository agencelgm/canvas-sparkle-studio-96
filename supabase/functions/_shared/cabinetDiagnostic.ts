import { QUALIFIED_THRESHOLD, type DiagnosticAnswers, type ScoreResult } from "./diagnosticScore.ts";

export const CABINET_LEAD_SOURCE = "lead-cabinets-comptables";
export const CABINET_GHL_SOURCE = "cabinets-comptables";
export const CABINET_GHL_TAG = "lead-cabinet-comptable";

export const isCabinetLead = (sourcePage: string) => sourcePage === CABINET_LEAD_SOURCE;

export const cabinetTeamLabels: Record<string, string> = {
  solo: "1 personne",
  "2_5": "2 a 5 personnes",
  "6_10": "6 a 10 personnes",
  plus_10: "Plus de 10 personnes",
};

export const cabinetAcquisitionLabels: Record<string, string> = {
  bouche_oreille: "Bouche-a-oreille",
  reseau: "Reseau et recommandations",
  publicite: "Publicite",
  autre: "Autre canal",
};

/** Grille /100 dediee aux cabinets ; les seuils et regles budget restent ceux du diagnostic agence. */
export function computeCabinetDiagnosticScore(a: DiagnosticAnswers): ScoreResult {
  const pick = (table: Record<string, number>, key?: string) => (key && table[key]) || 0;
  const breakdown = {
    cabinet: a.cabinetName?.trim() ? 20 : 0,
    teamSize: pick({ solo: 5, "2_5": 10, "6_10": 15, plus_10: 15 }, a.teamSize),
    acquisition: pick({ bouche_oreille: 5, reseau: 10, publicite: 20, autre: 10 }, a.acquisition),
    invested: pick({ oui: 20, non: 10 }, a.invested),
    budget: pick({ moins_100k: 0, "100k_200k": 8, "200k_270k": 15, plus_270k: 25 }, a.budgetRange),
  };
  const score = Math.max(0, Math.min(100, Object.values(breakdown).reduce((sum, value) => sum + value, 0)));
  let tier: ScoreResult["tier"];
  if (a.budgetRange === "moins_100k") tier = "excluded";
  else if (a.budgetRange === "100k_200k" || a.budgetRange === "200k_270k") tier = "pilot";
  else if (a.budgetRange === "plus_270k") tier = "full";
  else tier = score >= QUALIFIED_THRESHOLD ? "full" : "none";
  return {
    score,
    tier,
    qualified: tier === "full" || tier === "pilot",
    breakdown,
    flags: a.budgetRange ? [] : ["budget_non_precise"],
  };
}
