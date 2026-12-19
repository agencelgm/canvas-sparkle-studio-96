// Etapes du formulaire "Testez le systeme" (pub 2027) et leur validation.
// Logique pure, sans React, pour pouvoir la tester.

export type YesNo = "" | "oui" | "non";

export type SystemeForm = {
  firstName: string;
  lastName: string;
  country: string;
  phone: string;
  email: string;
  company: string;
  decisionMaker: YesNo;
  othersToConsult: YesNo;
  teamSize: string;
  monthlyRevenue: string;
  activity: string;
  canPaySalary: YesNo;
};

export type SystemeFieldKey = keyof SystemeForm;

export type SystemeStep = {
  id: string;
  fields: SystemeFieldKey[];
  // Etape a choix unique : la reponse fait passer a l'etape suivante.
  choice?: boolean;
};

export const systemeSteps: SystemeStep[] = [
  { id: "name", fields: ["firstName", "lastName"] },
  { id: "phone", fields: ["phone"] },
  { id: "email", fields: ["email"] },
  { id: "company", fields: ["company"] },
  { id: "activity", fields: ["activity"] },
  { id: "decisionMaker", fields: ["decisionMaker"], choice: true },
  { id: "othersToConsult", fields: ["othersToConsult"], choice: true },
  { id: "teamSize", fields: ["teamSize"], choice: true },
  { id: "monthlyRevenue", fields: ["monthlyRevenue"], choice: true },
  // Derniere etape : on laisse le bouton d'envoi, pas de passage automatique.
  { id: "canPaySalary", fields: ["canPaySalary"] },
];

export const emptySystemeForm: SystemeForm = {
  firstName: "",
  lastName: "",
  country: "+225",
  phone: "",
  email: "",
  company: "",
  decisionMaker: "",
  othersToConsult: "",
  teamSize: "",
  monthlyRevenue: "",
  activity: "",
  canPaySalary: "",
};

// `phoneDigits` renvoie le numero nettoye (sans indicatif) pour un pays donne.
export const validateSystemeFields = (
  form: SystemeForm,
  fields: SystemeFieldKey[],
  phoneDigits: (phone: string, country: string) => string,
): Partial<Record<SystemeFieldKey, string>> => {
  const e: Partial<Record<SystemeFieldKey, string>> = {};
  for (const k of fields) {
    switch (k) {
      case "firstName":
        if (!form.firstName.trim()) e.firstName = "Indiquez votre prénom.";
        break;
      case "lastName":
        if (!form.lastName.trim()) e.lastName = "Indiquez votre nom.";
        break;
      case "phone": {
        const n = phoneDigits(form.phone, form.country);
        if (n.length < 8 || n.length > 12) e.phone = "Indiquez un numéro WhatsApp valide.";
        break;
      }
      case "email":
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Indiquez un email valide.";
        break;
      case "company":
        if (!form.company.trim()) e.company = "Indiquez le nom de votre entreprise.";
        break;
      case "activity":
        if (form.activity.trim().length < 5) e.activity = "Dites-nous en quelques mots ce que vous faites.";
        break;
      case "decisionMaker":
      case "othersToConsult":
        if (!form[k]) e[k] = "Répondez à cette question.";
        break;
      case "teamSize":
        if (!form.teamSize) e.teamSize = "Choisissez la taille de votre équipe.";
        break;
      case "monthlyRevenue":
        if (!form.monthlyRevenue) e.monthlyRevenue = "Choisissez une fourchette.";
        break;
      case "canPaySalary":
        if (!form.canPaySalary) e.canPaySalary = "Répondez par oui ou par non.";
        break;
      default:
        break;
    }
  }
  return e;
};

// Index de la premiere etape qui contient une erreur, ou -1.
export const firstInvalidStep = (
  form: SystemeForm,
  phoneDigits: (phone: string, country: string) => string,
): number =>
  systemeSteps.findIndex(
    (s) => Object.keys(validateSystemeFields(form, s.fields, phoneDigits)).length > 0,
  );
