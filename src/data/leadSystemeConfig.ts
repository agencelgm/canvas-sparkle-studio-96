// Page "Testez le systeme" (pub 2027). Le systeme repond aux appels et messages, qualifie et relance.
export const leadSystemeConfig = {
  path: "/testez-le-systeme",
  merciPath: "/testez-le-systeme/merci",
  source: "pub-2027-systeme",
  // Salaire propose dans la question de qualification (FCFA par mois).
  qualificationSalary: 100000,
  // Numero de test de l'assistante vocale Nova (appel). Pas de WhatsApp sur ce numero.
  novaPhoneDisplay: "+44 7476 996373",
  novaPhoneHref: "+447476996373",
  // WhatsApp LGM : message deja ecrit pour lancer le test.
  whatsappUrl: "https://wa.me/2250798172339",
  whatsappText: "Bonjour, je veux tester le système.",
} as const;

export const teamSizeOptions = [
  { value: "1", label: "Moi seul(e)" },
  { value: "2-5", label: "2 à 5 personnes" },
  { value: "6-10", label: "6 à 10 personnes" },
  { value: "11-25", label: "11 à 25 personnes" },
  { value: "25+", label: "Plus de 25 personnes" },
] as const;

export const revenueOptions = [
  { value: "moins_1m", label: "Moins de 1 million FCFA" },
  { value: "1m_5m", label: "1 à 5 millions FCFA" },
  { value: "5m_20m", label: "5 à 20 millions FCFA" },
  { value: "plus_20m", label: "Plus de 20 millions FCFA" },
] as const;
