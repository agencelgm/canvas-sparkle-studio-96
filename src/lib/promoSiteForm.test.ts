import { describe, expect, it } from "vitest";
import { emptyPromoForm, firstInvalidPromoStep, phoneError, validatePromoFields } from "./promoSiteForm";

describe("promo site 47000 : numero WhatsApp", () => {
  it("accepte un mobile ivoirien", () => {
    expect(phoneError("07 07 60 20 63", "+225")).toBeNull();
    expect(phoneError("+225 0505899162", "+225")).toBeNull();
    expect(phoneError("01 02 95 57 92", "+225")).toBeNull();
  });
  it("refuse un fixe ivoirien", () => {
    expect(phoneError("27 24 42 23 66", "+225")).toMatch(/fixe/);
    expect(phoneError("21 00 00 00 00", "+225")).toMatch(/fixe/);
  });
  it("refuse un numero trop court", () => {
    expect(phoneError("07 07 60", "+225")).toMatch(/10 chiffres/);
  });
});

describe("promo site 47000 : etapes", () => {
  it("bloque a la premiere etape tant que la question n'a pas de reponse", () => {
    expect(firstInvalidPromoStep(emptyPromoForm)).toBe(0);
  });
  it("l'e-mail est facultatif", () => {
    expect(validatePromoFields({ ...emptyPromoForm, email: "" }, ["email"])).toEqual({});
    expect(validatePromoFields({ ...emptyPromoForm, email: "abc" }, ["email"]).email).toBeTruthy();
  });
  it("un formulaire complet passe", () => {
    const f = { ...emptyPromoForm, ready: "oui" as const, company: "Test SARL", activity: "Vente de pagnes", city: "Cocody", clientsNeed: "Nos prix et notre adresse", firstName: "Awa", lastName: "Koné", phone: "0707602063" };
    expect(firstInvalidPromoStep(f)).toBe(-1);
  });
});
