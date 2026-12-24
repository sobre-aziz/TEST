"use strict";

/* =========================================================================
 * Configuration centrale de Sobre (bêta).
 * Toutes les listes métier, statuts et données de démonstration vivent ici :
 * modifier ce fichier suffit pour ajuster les formulaires, le catalogue
 * d'orientation ou les statuts, sans toucher à la logique des pages.
 * ========================================================================= */

const CONFIG = {
  /* Statuts des projets — la valeur de droite est la classe CSS du badge. */
  status: {
    "Idée": "idea",
    "À étudier": "study",
    "À prioriser": "prioritize",
    "En recherche de prestataire": "search",
    "En cours": "progress",
    "Terminé": "done",
    "Abandonné": "dropped"
  },

  sectors: ["Industrie / production", "Bâtiment / travaux", "Commerce / distribution", "Services aux entreprises", "Santé / social", "Transport / logistique", "Hôtellerie / restauration", "Tech / numérique", "Autre"],
  sizes: ["Moins de 10 salariés", "10 à 49 salariés", "50 à 99 salariés", "100 à 250 salariés", "Plus de 250 salariés"],
  roles: ["Direction générale", "Direction administrative et financière", "Responsable informatique", "Responsable innovation", "Responsable opérationnel", "Autre"],
  maturities: [
    "Je ne connais pas encore les possibilités de l'IA",
    "Je souhaite commencer à intégrer l'IA",
    "J'utilise déjà quelques outils d'IA",
    "J'ai plusieurs projets IA en cours",
    "Je souhaite structurer et développer ma stratégie IA"
  ],
  services: ["Administration et finance", "Commercial / marketing", "Service client", "Production / opérations", "Ressources humaines", "Logistique", "Direction / stratégie", "Autre"],
  priorities: ["Haute", "Moyenne", "Basse"],
  budgets: ["Moins de 5 000 €", "Entre 5 000 et 15 000 €", "Entre 15 000 et 50 000 €", "Plus de 50 000 €", "Je ne sais pas encore"],

  /* Compte de démonstration (données fictives). */
  demo: {
    email: "demo@sobre.fr",
    password: "demo1234"
  }
};

const STATUS_LIST = Object.keys(CONFIG.status);

/* ---------------------------------------------------------------------------
 * Catalogue d'orientation — DONNÉES FICTIVES.
 * La bêta ne référence volontairement aucun prestataire réel : les fiches
 * illustrent le type d'accompagnement à rechercher. Chaque fiche affiche la
 * mention « exemple fictif ». À remplacer par de vraies références évaluées
 * lorsque la plateforme les disposera.
 * ------------------------------------------------------------------------- */
const ORIENTATION_CATALOG = [
  {
    category: "Cabinets de conseil spécialisés en IA",
    items: [
      { name: "Cabinet Numéa — conseil en stratégie IA (exemple)", description: "Accompagnement des PME dans l'identification de cas d'usage et la construction d'une feuille de route IA.", type: "Conseil / cadrage stratégique", audience: "PME de 10 à 250 salariés", conditions: "Exemple fictif : mission de 10 à 20 jours, sur devis.", link: "" },
      { name: "Studio Kairos — conseil opérationnel (exemple)", description: "Aide au choix de prestataires et au pilotage de la mise en œuvre, du cadrage au premier déploiement.", type: "Conseil / assistance à maîtrise d'ouvrage", audience: "TPE/PME en lancement de projet", conditions: "Exemple fictif : forfait journalier indicatif à définir.", link: "" }
    ]
  },
  {
    category: "Experts indépendants",
    items: [
      { name: "M. Lambert — data & automatisation (exemple)", description: "Interventions ponctuelles : état des lieux des données, automatisation de tâches répétitives, formation des équipes.", type: "Expertise ponctuelle à la journée", audience: "PME sans équipe data interne", conditions: "Exemple fictif : intervention à la demi-journée.", link: "" },
      { name: "Mme Costa — IA générative en PME (exemple)", description: "Animation d'ateliers pratiques d'appropriation des assistants IA pour les équipes métiers.", type: "Ateliers de formation / accompagnement", audience: "Équipes de 5 à 20 personnes", conditions: "Exemple fictif : 1 à 3 ateliers.", link: "" }
    ]
  },
  {
    category: "Organismes de formation",
    items: [
      { name: "Institut Doléane — formation IA pour dirigeants (exemple)", description: "Formation courte : comprendre les usages de l'IA, évaluer les opportunités et encadrer les projets.", type: "Formation courte (dirigeants / managers)", audience: "Dirigeants et responsables de PME", conditions: "Exemple fictif : format 1 à 2 jours, financement possible selon dispositifs.", link: "" },
      { name: "Centre Vitagora Formation — IA métiers (exemple)", description: "Formations métiers : service client, administratif, production.", type: "Formation métiers", audience: "Salariés de PME", conditions: "Exemple fictif : catalogue sur mesure.", link: "" }
    ]
  },
  {
    category: "Dispositifs publics d'accompagnement",
    items: [
      { name: "Dispositif régional d'appui au numérique (structure de catégorie — exemple)", description: "Les régions et certains organismes publics proposent des aides au conseil et au développement numérique. La nature, les montants et l'éligibilité varient selon les territoires.", type: "Aide au conseil / diagnostic", audience: "PME selon critères propres à chaque dispositif", conditions: "À vérifier auprès de l'organisme concerné.", link: "" },
      { name: "Structures d'accompagnement des PME (organismes publics ou consulaires — catégorie)", description: "Chambres consulaires, banques publiques d'investissement ou organismes de développement économique : trouvez l'interlocuteur de votre territoire.", type: "Orientation et accompagnement", audience: "PME et TPE", conditions: "À vérifier auprès des organismes de votre territoire.", link: "" }
    ]
  },
  {
    category: "Solutions technologiques",
    items: [
      { name: "Suite d'automatisation « Flowdesk » (exemple)", description: "Outils d'automatisation des workflows administratifs (factures, relances, documents).", type: "Logiciel en ligne (SaaS)", audience: "PME, équipes administratives", conditions: "Exemple fictif à remplacer par de véritables références évaluées.", link: "" },
      { name: "Assistant client « Réponse+ » (exemple)", description: "Assistant IA pour le traitement des demandes clients récurrentes.", type: "Logiciel + service de mise en œuvre", audience: "Services client", conditions: "Exemple fictif.", link: "" }
    ]
  }
];

const ORIENTATION_DISCLAIMER = "Les dispositifs et conditions présentés doivent être vérifiés auprès des organismes concernés. Sobre ne garantit pas l'éligibilité aux aides.";
const ORIENTATION_FICTION = "Les fiches ci-dessous sont des exemples fictifs fournis pour la bêta : elles illustrent le type d'accompagnement à rechercher. Elles ne référencent pas de prestataires réels.";
