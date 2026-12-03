// Configuration de la lead page "Agence marketing" et de ses 3 pages de suite.
// Modifier ici les liens (videos, formulaire, calendrier) sans toucher aux composants.

import preparezRendezVousAsset from "@/assets/preparez-rendez-vous.mp4.asset.json";
import formationFacebookAsset from "@/assets/formation-facebook.mp4.asset.json";
import programmePiloteAsset from "@/assets/programme-pilote.mp4.asset.json";
import rendezVousQualificationAsset from "@/assets/rendez-vous-qualification.mp4.asset.json";
import reponseBudgetFormationAsset from "@/assets/reponse-budget-formation.mp4.asset.json";

export const NON_QUALIFIED_WEBINAR_URL = "https://clientsurdemande.com/webinaire-2027/formation-offerte?utm_source=agencelgm&utm_medium=non_qualifie";
export const CABINETS_WEBINAR_URL = `${NON_QUALIFIED_WEBINAR_URL}&utm_campaign=cabinets`;

export const getDiagnosticWebinarUrl = (qualified: boolean) =>
  qualified === false ? NON_QUALIFIED_WEBINAR_URL : null;

export const getCabinetWebinarUrl = (tier: "ok" | "low") =>
  tier === "low" ? CABINETS_WEBINAR_URL : null;

export const leadAgenceConfig = {
  // Formulaire de qualification GoHighLevel.
  ghlFormId: "gh8AD48uUTKRQ2OVU2Hp",
  ghlFormHeight: 1677,
  ghlFormName: "Formulaire de qualification - Lead agence",

  // Calendrier de reservation GoHighLevel.
  ghlCalendarUrl: "https://api.leadconnectorhq.com/widget/booking/xODhTrJbA4RlzuKr4nDr",
  ghlCalendarIframeId: "xODhTrJbA4RlzuKr4nDr_1789562218339",

  ghlEmbedScriptSrc: "https://link.msgsndr.com/js/form_embed.js",

  // Emplacements video : coller ici les liens quand les videos sont pretes.
  // Formats acceptes : YouTube, Vimeo, ou fichier .mp4.
  videos: {
    rendezVous: rendezVousQualificationAsset.url,
    rendezVousConfirme: preparezRendezVousAsset.url,
    formation: reponseBudgetFormationAsset.url,
    pilote: programmePiloteAsset.url,
    formationFacebook: formationFacebookAsset.url,
  },

  whatsappUrl: "https://wa.me/2250798172339",
  whatsappChannelUrl: "https://whatsapp.com/channel/0029Va5QvIu6BIEdk2Gbcq0U",

  // Chemins des pages.
  leadPath: "/lead-agence-marketing",
  rendezVousPath: "/lead-agence-marketing/rendez-vous",
  rendezVousConfirmePath: "/lead-agence-marketing/rendez-vous-confirme",
  formationPath: "/lead-agence-marketing/programme-pilote",
  formationFacebookPath: "/lead-agence-marketing/formation-facebook",
  groupeWhatsappPath: "/lead-agence-marketing/groupe-whatsapp",
} as const;

export const formationWhatsappUrl = `${leadAgenceConfig.whatsappUrl}?text=${encodeURIComponent(
  "Bonjour LGM, je veux réserver ma place à la prochaine session de la formation « Gérez vos propres campagnes publicitaires ».",
)}`;

export const rendezVousWhatsappUrl = `${leadAgenceConfig.whatsappUrl}?text=${encodeURIComponent(
  "Bonjour, je viens de remplir le formulaire de qualification et je souhaite reserver un appel.",
)}`;

export const piloteWhatsappUrl = `${leadAgenceConfig.whatsappUrl}?text=${encodeURIComponent(
  "Bonjour LGM, je viens de votre site internet. Je voudrais adhérer au programme pilote. Est-ce que je peux avoir un rendez-vous avec un de vos spécialistes pour en discuter ?",
)}`;
