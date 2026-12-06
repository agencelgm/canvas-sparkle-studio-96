import cabinetTeamPhoto from "@/assets/cabinet-comptable-abidjan.jpg.asset.json";

// Collez ici le lien YouTube, Vimeo ou MP4 de la video d'avatar (1 min 30 a 2 min).
// Tant que videoUrl est vide, la photo de remplacement reste affichee.
export const leadCabinetsConfig = {
  videoUrl: "",
  videoPoster: cabinetTeamPhoto.url,
  videoTitle: "Comment faire sonner le telephone de votre cabinet comptable",
  leadSource: "lead-cabinets-comptables",
  leadPath: "/lead-cabinets-comptables",
  nonQualifiedPath: "/lead-cabinets-comptables/formation",
} as const;
