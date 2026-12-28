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
    category: "Solutions technologiques",
    items: [
      { name: "Suite d'automatisation « Flowdesk » (exemple)", description: "Outils d'automatisation des workflows administratifs (factures, relances, documents).", type: "Logiciel en ligne (SaaS)", audience: "PME, équipes administratives", conditions: "Exemple fictif à remplacer par de véritables références évaluées.", link: "" },
      { name: "Assistant client « Réponse+ » (exemple)", description: "Assistant IA pour le traitement des demandes clients récurrentes.", type: "Logiciel + service de mise en œuvre", audience: "Services client", conditions: "Exemple fictif.", link: "" }
    ]
  }
];

const ORIENTATION_DISCLAIMER = "Les dispositifs et conditions présentés doivent être vérifiés auprès des organismes concernés. Sobre ne garantit pas l'éligibilité aux aides.";
const ORIENTATION_FICTION = "Les fiches ci-dessous sont des exemples fictifs fournis pour la bêta : elles illustrent le type d'accompagnement à rechercher. Elles ne référencent pas de prestataires réels.";

/* =========================================================================
 * Référentiel des dispositifs publics d'accompagnement IA des PME — France.
 * Version 2, mise à jour du 21 décembre 2026.
 * Charte qualité Sobre : un dispositif n'est publié que vérifié selon
 * deux sources concordantes dont une officielle (C4) ; statut, reste à
 * charge et limite de couverture documentés (C3). Les chiffres
 * mono-source ou divergents sont marqués « à confirmer » et ne doivent
 * pas être cités comme certains. Sources officielles liées ci-dessous.
 * ========================================================================= */
const REFERENTIEL = {
  version: "version 2",
  miseAJour: "21 décembre 2026",
  charte: "deux sources concordantes dont une officielle — statut, reste à charge, limite de couverture",
  devices: [
    /* --- Dispositifs nationaux --- */
    {
      name: "Plan Osez l'IA — réseau des Ambassadeurs IA",
      scope: "National", region: "France entière",
      description: "Réseau de terrain piloté par la DGE pour accompagner les PME vers l'IA. Le réseau va se recomposer : un appel à manifestation d'intérêt (AMI) lancé le 14 décembre 2026 vise à renforcer les Ambassadeurs IA en 2027-2028 (candidatures signalées ouvertes jusqu'au 15 janvier 2027 — à confirmer). Les contacts régionaux devront être re-vérifiés après attribution.",
      statut: "Ouvert (AMI en cours)",
      resteACharge: "Sans objet (mise en relation)",
      verified: true,
      sources: [
        { label: "Communiqué DGE, 14 déc. 2026", url: "https://presse.economie.gouv.fr/plan-osez-lia-lancement-dun-appel-a-manifestation-dinteret-pour-renforcer-le-reseau-des-ambassadeurs-ia-en-2027-et-2028/" },
        { label: "Page officielle de l'AMI (entreprises.gouv.fr)", url: "https://www.entreprises.gouv.fr/espace-entreprises/appels-a-projets-et-appels-a-manifestation-d-interet/plan-osez-lia-ambassadeurs" }
      ],
      note: "Chiffre officiel à utiliser : « plus de 600 Ambassadeurs IA ». Ne pas citer de décompte précis (610, 611, 615…) tant que le nouveau réseau n'est pas publié."
    },
    {
      name: "Diag Data IA (Bpifrance)",
      scope: "National", region: "France entière",
      description: "Diagnostic d'intelligence artificielle et de données mené par un prestataire référencé : 10 000 € HT, subvention de 40 %, reste à charge 6 000 € HT (taux inchangé, recoupé en octobre et décembre 2026).",
      statut: "Ouvert",
      resteACharge: "6 000 € HT (60 %)",
      verified: true,
      sources: [{ label: "France Num (fiches aides)", url: "https://www.francenum.gouv.fr/" }],
      note: "Un bilan presse du 2 décembre 2026 fait état de 2 000 Diag Data IA déployés sur deux ans (source presse, non repris comme chiffre officiel)."
    },
    {
      name: "Accélérateur IA (Bpifrance)",
      scope: "National", region: "France entière",
      description: "Programme d'accélération de projets IA des PME : taux officiel de 41 % (25 400 € sur un coût de 64 400 €) selon la fiche France Num (mise à jour du 16/02/2026).",
      statut: "Ouvert",
      resteACharge: "selon la fiche officielle : 41 % (25 400 € / 64 400 €)",
      verified: true,
      sources: [{ label: "France Num, fiche Accélérateur IA", url: "https://www.francenum.gouv.fr/" }],
      note: "À confirmer : les chiffres de 45-46 % circulent dans la presse (Infogreffe, déc. 2026) — ne pas citer sans re-vérification."
    },
    /* --- Dispositifs régionaux vérifiés --- */
    {
      name: "Pass Occitanie (Plan IA Occitanie 2024-2028)",
      scope: "Région", region: "Occitanie",
      description: "Plan IA régional de 60 M€ (2024-2028). Pass Occitanie : 50 % des dépenses éligibles (70 % pour l'innovation), plafond de 10 000 €, projet sur 24 mois maximum, assiette minimale 5 000 € HT.",
      statut: "Ouvert",
      resteACharge: "50 % (30 %) — plafond 10 000 €",
      verified: true,
      sources: [
        { label: "Région Occitanie — plan IA", url: "https://www.laregion.fr/Des-IA-de-confiance-et-responsables-en-Occitanie" },
        { label: "Règlement du Pass Occitanie (les-aides.fr)", url: "https://les-aides.fr/cci.fr/aide/STBfcpAGHw/region-occitanie/pass-occitanie.html/" }
      ]
    },
    {
      name: "Investissement numérique — Pays de la Loire",
      scope: "Région", region: "Pays de la Loire",
      description: "Subvention de 30 % des coûts éligibles (bonification à 40 % pour un numérique éco-conçu), minimum 5 000 € HT, plafond 15 000 €, une seule demande, PME de moins de 50 salariés et CA ≤ 10 M€, dépôt avant tout engagement. Un accélérateur IA régional dédié aux TPE, PME et ETI est en déploiement.",
      statut: "Ouvert",
      resteACharge: "70 % (30 %) — plafond 15 000 €",
      verified: true,
      sources: [
        { label: "Région Pays de la Loire — Investissement numérique", url: "https://www.paysdelaloire.fr/les-aides/pays-de-la-loire-investissement-numerique" },
        { label: "France Num — fiche aide", url: "https://www.francenum.gouv.fr/aides-financieres/pays-de-la-loire-investissement-numerique" }
      ],
      note: "Accélérateur IA régional : à ficher dès publication de son cadre officiel."
    },
    {
      name: "Booster TPE Numérique (CCI Hauts-de-France)",
      scope: "Région", region: "Hauts-de-France",
      description: "Accompagnement numérique en deux étapes, d'une valeur de 1 000 à 1 200 € HT, pris en charge à 100 % par la Région et le FEDER jusqu'au 31/12/2026 (reste 150 € HT si déjà bénéficiaire en 2025). Échéance imminente : la gratuité prend fin le 31/12/2026 ; les conditions 2027 ne sont pas encore publiées.",
      statut: "Ouvert — échéance le 31/12/2026",
      resteACharge: "0 € (100 % financé) jusqu'au 31/12/2026 — conditions 2027 à confirmer",
      expireLe: "2026-12-31",
      verified: true,
      sources: [
        { label: "CCI Hauts-de-France — Booster numérique", url: "https://hautsdefrance.cci.fr/solutions/booster-numerique/" },
        { label: "les-aides.fr — Booster TPE numérique", url: "https://les-aides.fr/aide/SFRP3w/cci-hauts-de-france/booster-tpe-numerique.html" }
      ],
      note: "Gratuité prenant fin le 31/12/2026 : si vous lisez cette fiche après cette date, vérifiez les nouvelles conditions sur la page CCI Hauts-de-France liée ci-dessous avant de vous engager."
    },
    {
      name: "Impresa Sì — volet investissement PME (ADEC, Corse)",
      scope: "Région", region: "Corse",
      description: "Aide à l'investissement des PME : projets de 20 000 à 200 000 €, jusqu'à 30 % des coûts (50 % pour les TPE et les projets collaboratifs). PME de moins de 250 salariés, CA < 50 M€, activité principale en Corse.",
      statut: "Ouvert",
      resteACharge: "70 % (30 %) — 50 % pour les TPE",
      verified: true,
      sources: [
        { label: "Infogreffe mes aides publiques — Impresa Sì", url: "https://mesaidespubliques.infogreffe.fr/aides/aide-projets-investissement-pme-impresa-si" },
        { label: "les-aides.fr — Impresa Sì", url: "https://les-aides.fr/aide/ZzkP3w/adec/soutenir-l-entreprenariat-impresa-si.html" }
      ],
      note: "Corrige la fourchette erronée « 5 000 à 300 000 € » de la version 1."
    },
    {
      name: "Aide aux entreprises primo-utilisatrices d'IA (Grand Est)",
      scope: "Région", region: "Grand Est",
      description: "Aide au premier projet d'IA (prestation externe ou recrutement), pour les entreprises de moins de 2 000 salariés, téléprocédure à déposer avant la signature du devis.",
      statut: "Ouvert — taux à confirmer",
      resteACharge: "à confirmer (taux divergents : 50 % ou 40 % jusqu'à 20 000 €)",
      verified: false,
      sources: [
        { label: "Annexe officielle Région Grand Est (PDF)", url: "https://www.grandest.fr/wp-content/uploads/2021/06/annexe-19-primo-utilisatrices-ia.pdf" },
        { label: "les-aides.fr — primo-utilisatrices IA", url: "https://les-aides.fr/aide/dSAP3w/region-grand-est/aide-aux-entreprises-primo-utilisatrices-d-intelligence-artificielle.html" }
      ],
      note: "Taux divergents selon les sources — à re-vérifier sur le règlement en vigueur avant citation."
    },
    {
      name: "Défis numériques et transition numérique des TPE (Nouvelle-Aquitaine)",
      scope: "Région", region: "Nouvelle-Aquitaine",
      description: "« Défis numériques » TPE (accompagnement de 1 à 3 jours) et aide à la transformation numérique des TPE. Existence vérifiée sur sources officielles ; montants à documenter.",
      statut: "Ouvert — montants à documenter",
      resteACharge: "à documenter",
      verified: false,
      sources: [
        { label: "Portail des aides Nouvelle-Aquitaine — volet numérique", url: "https://les-aides.nouvelle-aquitaine.fr/numerique" },
        { label: "Région Nouvelle-Aquitaine — transition numérique", url: "https://entreprises.nouvelle-aquitaine.fr/que-fait-la-region-pour-les-entreprises/transition-numerique-des-entreprises" }
      ]
    }
  ],
  ouvertes: [
    "DROM : chaque dispositif reste à vérifier sur la page de sa collectivité.",
    "Taux exact du dispositif Grand Est (40 % ou 50 %) et cadre de l'accélérateur IA des Pays de la Loire.",
    "« Mois de l'IA » gouvernemental : documenté par une seule source presse, aucun support officiel trouvé.",
    "Nouveau maillage des Ambassadeurs IA après l'AMI (résultats attendus après le 15 janvier 2027)."
  ]
};

/* Hooks de test (accessibles aux tests automatisés, inoffensifs en production). */
if (typeof window !== "undefined") {
  window.SobreTestReferentiel = REFERENTIEL;
}
