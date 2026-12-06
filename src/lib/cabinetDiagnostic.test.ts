import { describe, expect, it } from "vitest";
import {
  CABINET_GHL_SOURCE,
  CABINET_GHL_TAG,
  CABINET_LEAD_SOURCE,
  computeCabinetDiagnosticScore,
  isCabinetLead,
} from "./cabinetDiagnostic";

const base = {
  cabinetName: "Cabinet Test",
  teamSize: "2_5",
  acquisition: "reseau",
  invested: "non",
} as const;

describe("qualification des cabinets comptables", () => {
  it("exclut un budget inférieur à 100 000 FCFA, même avec un excellent profil", () => {
    const result = computeCabinetDiagnosticScore({ ...base, teamSize: "plus_10", acquisition: "publicite", invested: "oui", budgetRange: "moins_100k" });
    expect(result.tier).toBe("excluded");
    expect(result.qualified).toBe(false);
  });

  it.each(["100k_200k", "200k_270k"] as const)("oriente le budget %s vers le programme pilote", (budgetRange) => {
    const result = computeCabinetDiagnosticScore({ ...base, budgetRange });
    expect(result.tier).toBe("pilot");
    expect(result.qualified).toBe(true);
  });

  it("qualifie toujours un budget de 270 000 FCFA ou plus", () => {
    const result = computeCabinetDiagnosticScore({ cabinetName: "Cabinet Test", budgetRange: "plus_270k" });
    expect(result.tier).toBe("full");
    expect(result.qualified).toBe(true);
  });

  it("attribue 100 points au meilleur profil", () => {
    const result = computeCabinetDiagnosticScore({ cabinetName: "Cabinet Test", teamSize: "plus_10", acquisition: "publicite", invested: "oui", budgetRange: "plus_270k" });
    expect(result.score).toBe(100);
  });

  it("utilise les identifiants GoHighLevel propres à la nouvelle page uniquement", () => {
    expect(isCabinetLead(CABINET_LEAD_SOURCE)).toBe(true);
    expect(isCabinetLead("cabinets-comptables")).toBe(false);
    expect(isCabinetLead("lead-agence-marketing")).toBe(false);
    expect(CABINET_GHL_SOURCE).toBe("cabinets-comptables");
    expect(CABINET_GHL_TAG).toBe("lead-cabinet-comptable");
  });
});
