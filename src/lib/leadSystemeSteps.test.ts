import { describe, expect, it } from "vitest";
import {
  emptySystemeForm,
  firstInvalidStep,
  systemeSteps,
  validateSystemeFields,
  type SystemeForm,
} from "./leadSystemeSteps";

// Nettoyage simple pour le test : garde les chiffres.
const digits = (phone: string) => phone.replace(/\D/g, "");

const complete: SystemeForm = {
  firstName: "Awa",
  lastName: "Kone",
  country: "+225",
  phone: "07 00 00 00 00",
  email: "awa@exemple.ci",
  company: "Awa Pieces",
  decisionMaker: "oui",
  othersToConsult: "non",
  teamSize: "2-5",
  monthlyRevenue: "1m_5m",
  activity: "Vente de pièces auto",
  canPaySalary: "oui",
};

describe("systemeSteps", () => {
  it("couvre chaque champ du formulaire une seule fois (sauf l'indicatif)", () => {
    const covered = systemeSteps.flatMap((s) => s.fields).sort();
    const expected = Object.keys(emptySystemeForm).filter((k) => k !== "country").sort();
    expect(covered).toEqual(expected);
  });

  it("n'avance pas automatiquement sur la derniere etape", () => {
    expect(systemeSteps[systemeSteps.length - 1].choice).toBeFalsy();
  });
});

describe("validateSystemeFields", () => {
  it("accepte un formulaire complet", () => {
    expect(firstInvalidStep(complete, digits)).toBe(-1);
  });

  it("refuse un formulaire vide etape par etape", () => {
    for (const s of systemeSteps) {
      expect(Object.keys(validateSystemeFields(emptySystemeForm, s.fields, digits)).length).toBeGreaterThan(0);
    }
  });

  it("ne valide que les champs de l'etape demandee", () => {
    const e = validateSystemeFields({ ...emptySystemeForm, firstName: "Awa" }, ["firstName", "lastName"], digits);
    expect(e.firstName).toBeUndefined();
    expect(e.lastName).toBeDefined();
    expect(e.email).toBeUndefined();
  });

  it("repere la premiere etape invalide", () => {
    expect(firstInvalidStep({ ...complete, email: "pas-un-email" }, digits)).toBe(2);
    expect(firstInvalidStep({ ...complete, canPaySalary: "" }, digits)).toBe(systemeSteps.length - 1);
  });

  it("refuse un numero trop court ou trop long", () => {
    expect(validateSystemeFields({ ...complete, phone: "123" }, ["phone"], digits).phone).toBeDefined();
    expect(validateSystemeFields({ ...complete, phone: "1234567890123" }, ["phone"], digits).phone).toBeDefined();
  });

  it("refuse une activite de moins de 5 caracteres", () => {
    expect(validateSystemeFields({ ...complete, activity: "abc" }, ["activity"], digits).activity).toBeDefined();
  });
});
