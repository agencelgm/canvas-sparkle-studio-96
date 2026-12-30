// Promo "site internet a 47 000 F" (Cote d'Ivoire, janvier 2027).
// Tous les textes chiffres de la page viennent d'ici : changer un prix ou une date ne touche pas aux composants.
export const promoSiteConfig = {
  path: "/offre-site-internet",
  merciPath: "/offre-site-internet/merci",
  // Formulaire d'infos pour ceux qui preferent ne pas appeler (demande de Kader, 28/12/2026).
  infosPath: "/offre-site-internet/infos",
  source: "promo-site-47000",
  promoPrice: "47 000",
  normalPrice: "197 000",
  buildDays: 3,
  payDays: 7,
  // Periode des demandes (decision de Kader, 28/12/2026) : du mardi 29/12 au lundi 4/01.
  periodLabel: "du mardi 29 décembre au lundi 4 janvier",
  deadlineLabel: "lundi 4 janvier 2027",
  // Ce qui est compris (decision de Kader, 28/12/2026).
  pagesCount: 4,
  renewalPrice: "47 000",
  // Webhook entrant du workflow GHL « PROMO SITE 47000 » (dff367b5). Envoi direct depuis le navigateur,
  // choisi par Kader le 28/12/2026 (la fonction lead-site-47000 n'est pas deployee faute de credits Lovable).
  ghlWebhookUrl: "https://services.leadconnectorhq.com/hooks/bYBrfkNK5nfKneUURhX9/webhook-trigger/f44c18d1-e07a-5026-bb0b-1811337df180",
  // Webhook entrant du workflow GHL « PROMO SITE 47000 - Formulaire d'infos du site » (944aa0e5), cree le 28/12/2026.
  ghlInfosWebhookUrl: "https://services.leadconnectorhq.com/hooks/bYBrfkNK5nfKneUURhX9/webhook-trigger/0de205b4-cb63-4fb4-97cc-452693584095",
  whatsappUrl: "https://wa.me/2250798172339",
  whatsappText: "Bonjour, je veux profiter de l'offre site internet à 47 000 F.",
} as const;

// Chiffres sources (pages lues le 28/12/2026). Ne jamais ajouter un chiffre sans sa source.
export const promoStats = [
  {
    figure: "58 %",
    text: "Quand ChatGPT répond à une recherche locale, près de 6 sources sur 10 qu’il cite sont des sites d’entreprises. Facebook n’en fait pas partie.",
    source: "BrightLocal, étude des sources de ChatGPT",
    href: "https://brightlocal.com/research/uncovering-chatgpt-search-sources/",
  },
] as const;

// Tout ce qui est compris (offre site LGM validee par Kader, plan de janvier 2027 ; « inclus toute l'offre », 28/12/2026).
export const promoIncludes = [
  { t: "Un site de 4 pages", b: "Accueil, services, à propos, contact. Bien lisible sur téléphone." },
  { t: "Nom de domaine et hébergement", b: "Votre adresse internet à votre nom, hébergée la première année." },
  { t: "Une adresse e-mail professionnelle", b: "Du type contact@votreentreprise.com, pour inspirer confiance." },
  { t: "Votre fiche Google Maps", b: "Nous configurons votre fiche Google (Google My Business) pour qu’on vous trouve sur la carte." },
  { t: "Bouton WhatsApp et formulaire", b: "Vos clients vous écrivent en un clic, depuis n’importe quelle page." },
  { t: "Référencement sur chaque page", b: "Titres, descriptions et textes pensés pour Google et les assistants IA." },
  { t: "Vos changements chaque mois, gratuitement", b: "Une fois par mois, vous nous dites ce qui change (prix, horaires, photos) et nous le faisons sans frais. Nous publions aussi un article." },
  { t: "Un rapport chaque mois", b: "Combien de visites, combien de clics sur « Contacter »." },
  { t: "Inscription dans 3 annuaires", b: "Pour que votre entreprise apparaisse à plusieurs endroits sur internet." },
  { t: "Un QR code et 3 visuels", b: "Un QR code vers votre site, et 3 visuels prêts pour vos réseaux sociaux." },
] as const;

// Sites de clients de LGM, en ligne (batis sur Lovable). Captures du 28/12/2026.
export const promoClientSites = [
  { name: "IGEC Systèmes", sector: "Immobilier et construction", img: "/images/realisations/client-igec.webp", url: "https://www.igecsystemes.com" },
  { name: "Prizy Côte d’Ivoire", sector: "Bons d’achat multi-enseignes", img: "/images/realisations/client-prizy.webp", url: "https://prizyci.com" },
  { name: "SA2I Holding", sector: "Promoteur immobilier", img: "/images/realisations/client-sa2i.webp", url: "https://sa2iholding.com" },
  { name: "BC-TA", sector: "Sécurité électronique", img: "/images/realisations/client-bcta.webp", url: "https://bctatechnologie.com" },
  { name: "TONIQ", sector: "Complément alimentaire", img: "/images/realisations/client-toniq.webp", url: "https://toniq-ci.com" },
] as const;

// Sites batis par LGM en decembre 2026 (captures du 28/12/2026, dans public/images/realisations/).
export const promoRealisations = [
  { name: "Cristal Hôtel", sector: "Hôtel · Gagnoa", img: "/images/realisations/cristal.webp", url: "https://cristal-gagnoa.vibepreview.app" },
  { name: "CICS West Africa", sector: "Négoce de noix de coco · Abidjan", img: "/images/realisations/cics.webp", url: "https://bethlehem-tropics.vibepreview.app" },
  { name: "Groupe KA Services", sector: "Services aux entreprises · Abidjan", img: "/images/realisations/groupeka.webp", url: "https://groupe-ka-services.vibepreview.app" },
  { name: "Groupe Scolaire Akounda", sector: "École privée · Akounda", img: "/images/realisations/akounda.webp", url: "https://akounda-avenir.vibepreview.app" },
  { name: "Novafrik Immobilier", sector: "Agence immobilière", img: "/images/realisations/novafrik.webp", url: "https://novafrik-habiter.vibepreview.app" },
  { name: "Etham Services Plus", sector: "Comptabilité, immobilier, véhicules · Cocody", img: "/images/realisations/etham.webp", url: "https://etham-elite.vibepreview.app" },
  { name: "Cabinet Polyex-Conseils", sector: "Cabinet comptable · Ouest ivoirien", img: "/images/realisations/polyex.webp", url: "https://polyex-conseils.vibepreview.app" },
  { name: "Centre Médical Les Prodiges", sector: "Centre médical", img: "/images/realisations/prodiges.webp", url: "https://centre-les-prodiges.vibepreview.app" },
  { name: "Team Consult", sector: "Cabinet comptable · Korhogo", img: "/images/realisations/teamconsult.webp", url: "https://team-consult-korhogo.vibepreview.app" },
  { name: "Etisalat Travel", sector: "Agence de voyage", img: "/images/realisations/etisalat.webp", url: "https://etisalat-travel-serv.vibepreview.app" },
] as const;

export const promoFaq = [
  {
    q: "À ce prix, est-ce un vrai site ?",
    a: "Oui. Regardez les sites ci-dessus : ce sont des sites que nous avons bâtis pour des entreprises ivoiriennes. Le vôtre aura 4 pages (accueil, services, à propos, contact), s’affichera bien sur téléphone et aura un bouton WhatsApp.",
  },
  {
    q: "Quand est-ce que je paie ?",
    a: "À la fin, quand le site vous plaît. Nous ne demandons aucun argent pour commencer. Nous bâtissons votre site en 3 jours, vous le regardez et vous demandez vos changements. S’il vous plaît, vous réglez 47 000 F dans les 7 jours qui suivent la livraison. Dès le paiement, nous branchons votre nom de domaine et le site est en ligne à votre nom. Passé 7 jours, le tarif normal de 197 000 F s’applique.",
  },
  {
    q: "Qu’est-ce qui est compris dans les 47 000 F ?",
    a: "Un site de 4 pages, le nom de domaine et l’hébergement, une adresse e-mail professionnelle, votre fiche Google Maps, un bouton WhatsApp, vos changements une fois par mois sans frais, un article par mois, un rapport mensuel, 3 annuaires, un QR code et 3 visuels. Tout cela pendant la première année. Ensuite, le renouvellement est de 47 000 F par an, nom de domaine compris.",
  },
  {
    q: "Pourquoi un prix aussi bas ?",
    a: "Beaucoup d’agences font des sites à des prix que les petites entreprises ne peuvent pas payer. Nous voulons que les entreprises qui ont peu de moyens soient visibles en 2027. C’est une offre exceptionnelle, limitée dans le temps.",
  },
  {
    q: "Pourquoi l’offre est-elle réservée à ceux qui sont prêts maintenant ?",
    a: "Parce que nous bâtissons les sites cette semaine, et la construction prend 3 jours. Si vous pensez démarrer dans un ou deux mois, l’offre n’est pas faite pour vous.",
  },
  {
    q: "Est-ce que je dois payer quelque chose pour commencer ?",
    a: "Non, rien. Nous vous demandons seulement d’être prêt cette semaine, parce que la construction prend 3 jours. Vous remplissez le formulaire, puis vous nous envoyez vos photos ou votre logo si vous en avez.",
  },
] as const;
