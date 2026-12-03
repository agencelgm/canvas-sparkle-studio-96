import { describe, expect, it } from "vitest";
import {
  NON_QUALIFIED_WEBINAR_URL,
  CABINETS_WEBINAR_URL,
  getDiagnosticWebinarUrl,
  getCabinetWebinarUrl,
} from "../data/leadAgenceConfig";

describe("Orientation vers le webinaire gratuit", () => {
  it("redirige les résultats serveur non qualifiés vers l'URL exacte", () => {
    expect(getDiagnosticWebinarUrl(false)).toBe("https://clientsurdemande.com/webinaire-2027/formation-offerte?utm_source=agencelgm&utm_medium=non_qualifie");
  });

  it.each(["full", "pilot"])("ne redirige pas un qualifié %s vers le webinaire", () => {
    expect(getDiagnosticWebinarUrl(true)).toBeNull();
  });

  it("ajoute uniquement la campagne cabinets au tier low", () => {
    expect(getCabinetWebinarUrl("low")).toBe(`${NON_QUALIFIED_WEBINAR_URL}&utm_campaign=cabinets`);
    expect(CABINETS_WEBINAR_URL).toBe(getCabinetWebinarUrl("low"));
  });

  it("conserve le parcours des cabinets qualifiés", () => {
    expect(getCabinetWebinarUrl("ok")).toBeNull();
  });

  it("ne contient aucune donnée personnelle dans les paramètres", () => {
    expect([...new URL(NON_QUALIFIED_WEBINAR_URL).searchParams.keys()]).toEqual(["utm_source", "utm_medium"]);
    expect([...new URL(CABINETS_WEBINAR_URL).searchParams.keys()]).toEqual(["utm_source", "utm_medium", "utm_campaign"]);
  });
});