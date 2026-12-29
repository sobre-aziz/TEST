"use strict";

/* Persistence : stockage local uniquement (aucune donnée envoyée sur un serveur). */
const Store = (() => {
  const K_ACCOUNTS = "sobre.accounts.v1";
  const K_SESSION = "sobre.session.v1";
  const projectsKey = (id) => `sobre.projects.${id}`;

  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  async function hashPassword(password, salt) {
    const data = new TextEncoder().encode(salt + "::" + password);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  /* ---- Compte de démonstration : données fictives, signalées comme telles ---- */
  const DEMO = {
    id: "demo",
    demo: true,
    company: "Atelier Méridia (démo)",
    sector: "Industrie / équipements",
    location: "Lyon, France",
    size: "50 à 99 salariés",
    role: "Direction générale",
    email: "demo@sobre.fr",
    maturity: "J'utilise déjà quelques outils d'IA",
    diagnostic: {
      done: true,
      completedAt: "2025-01-14",
      goals: ["Gagner du temps", "Réduire les coûts", "Améliorer la relation client"],
      usesAI: "Oui",
      tools: ["ChatGPT ou assistants IA", "Automatisation", "Analyse de données"],
      blockers: ["Manque de temps", "Difficulté à prioriser les projets"],
      hasProjects: "Oui, plusieurs",
      budget: "Entre 15 000 et 50 000 €"
    }
  };

  const DEMO_PROJECTS = [
    {
      id: "p-demo-1", name: "Traitement automatisé des factures",
      description: "Extraire automatiquement les données des factures fournisseurs et les intégrer au logiciel comptable.",
      problem: "Saisie manuelle des factures : environ 6 h/semaine, erreurs fréquentes.",
      goal: "Réduire de 70 % le temps de traitement des factures entrantes.",
      service: "Administration et finance", budget: 18000, provider: "",
      launchDate: "2025-06-01", priority: "Haute", status: "En cours",
      scores: { strategic: 5, benefit: 4, cost: 3, ease: 4 },
      history: [
        { date: "2025-01-20", text: "Projet créé à partir du diagnostic de janvier." },
        { date: "2025-02-03", text: "Deux prestataires consultés, attente de devis." },
        { date: "2025-03-10", text: "Prestataire retenu, lancement planifié." },
        { date: "2025-04-02", text: "Statut passé à « En cours »." }
      ],
      notes: [{ date: "2025-02-03", text: "Privilégier une solution qui se connecte à notre logiciel comptable." }],
      contacts: [{ name: "Cabinet Numéa (exemple)", role: "Consultant IA", detail: "contact@exemple.fr" }],
      meetings: [{ date: "2025-03-05", label: "Point de lancement", note: "Cadrage du périmètre" }],
      expenses: [
        { label: "Licence annuelle (prévisionnel)", type: "prévisionnel", amount: 12000 },
        { label: "Prestation d'intégration (prévisionnel)", type: "prévisionnel", amount: 6000 },
        { label: "Facture intégration — acompte", type: "réel", amount: 3000 }
      ],
      outcomes: [{ label: "Temps de traitement par facture", target: "-70 %", observed: "-45 % à ce jour", achieved: false }]
    },
    {
      id: "p-demo-2", name: "Assistant IA pour le service client",
      description: "Assistant conversationnel pour répondre aux questions récurrentes des clients et préparer les réponses des conseillers.",
      problem: "60 % des demandes clients portent sur les mêmes 15 questions.",
      goal: "Diminuer le temps de première réponse de 40 %.",
      service: "Service client", budget: 25000, provider: "En recherche",
      launchDate: "", priority: "Moyenne", status: "En recherche de prestataire",
      scores: { strategic: 4, benefit: 5, cost: 2, ease: 2 },
      history: [
        { date: "2025-01-22", text: "Idée identifiée lors de l'atelier interne." },
        { date: "2025-02-18", text: "Cahier des charges provisoire rédigé." }
      ],
      notes: [],
      contacts: [],
      meetings: [{ date: "2025-05-12", label: "Rencontre Prestataire B (exemple)", note: "" }],
      expenses: [{ label: "Étude préalable (prévisionnel)", type: "prévisionnel", amount: 4000 }],
      outcomes: []
    },
    {
      id: "p-demo-3", name: "Automatisation des tâches administratives",
      description: "Automatiser la relance des documents manquants et la préparation des dossiers.",
      problem: "Relances manuelles chronophages pour l'équipe administrative.",
      goal: "Libérer 1 jour/semaine de l'équipe administrative.",
      service: "Administration et finance", budget: 8000, provider: "",
      launchDate: "", priority: "Moyenne", status: "À étudier",
      scores: { strategic: 3, benefit: 3, cost: 4, ease: 5 },
      history: [{ date: "2025-02-01", text: "Idée ajoutée suite à la revue des tâches répétitives." }],
      notes: [],
      contacts: [],
      meetings: [],
      expenses: [],
      outcomes: []
    }
  ];

  function seedDemo() {
    migrate();
    const accounts = read(K_ACCOUNTS, []);
    if (!accounts.some(a => a.id === DEMO.id)) {
      accounts.push({ ...DEMO, salt: "demo", passHash: DEMO_PASS_HASH });
      write(K_ACCOUNTS, accounts);
      write(projectsKey(DEMO.id), DEMO_PROJECTS);
    }
  }

  /* Mot de passe de démo : "demo1234" — haché (SHA-256 de "demo::demo1234", sel = "demo").
     Précalculé pour éviter toute course de données au premier chargement. */
  const DEMO_PASS_HASH = "e2eba27988259b026c87b34d55532ac5f2c75d4ecf461b9a372fc3d0b286fec6";


/* ------------------------------------------------------------------ */
/* Gestion de version du schéma local : toute évolution future du     */
/* format des données ajoute une migration ci-dessous (sans risque    */
/* pour les données déjà enregistrées chez les utilisateurs de la     */
/* bêta).                                                              */
/* ------------------------------------------------------------------ */
const SCHEMA_VERSION = 2;
const K_SCHEMA = "sobre.schema.v1";
function migrate() {
  const current = read(K_SCHEMA, 0);
  if (current >= SCHEMA_VERSION) return;
  /* v1 -> v2 : libellés de la question « Avez-vous des projets IA identifiés ? »
     (« Oui » -> « Oui, un seul », « Plusieurs projets » -> « Oui, plusieurs »). */
  const accounts = read(K_ACCOUNTS, []);
  let changed = false;
  const remap = (v) => v === "Oui" ? "Oui, un seul" : v === "Plusieurs projets" ? "Oui, plusieurs" : v;
  for (const acc of accounts) {
    if (acc.diagnostic && acc.diagnostic.hasProjects) {
      const nv = remap(acc.diagnostic.hasProjects);
      if (nv !== acc.diagnostic.hasProjects) { acc.diagnostic.hasProjects = nv; changed = true; }
    }
    if (acc.diagnostic && acc.diagnostic.answers && acc.diagnostic.answers.hasProjects) {
      const nv2 = remap(acc.diagnostic.answers.hasProjects);
      if (nv2 !== acc.diagnostic.answers.hasProjects) { acc.diagnostic.answers.hasProjects = nv2; changed = true; }
    }
  }
  if (changed) write(K_ACCOUNTS, accounts);
  write(K_SCHEMA, SCHEMA_VERSION);
}
  return {
    uid,
    hashPassword,
    accounts: () => read(K_ACCOUNTS, []),
    saveAccounts(a) { write(K_ACCOUNTS, a); },
    findAccount(email) { return this.accounts().find(a => a.email.toLowerCase() === email.toLowerCase()); },
    getAccount(id) { return this.accounts().find(a => a.id === id) || null; },
    updateAccount(id, patch) {
      const accounts = this.accounts();
      const i = accounts.findIndex(a => a.id === id);
      if (i >= 0) { accounts[i] = { ...accounts[i], ...patch }; write(K_ACCOUNTS, accounts); }
      return accounts[i] || null;
    },
    session() { return read(K_SESSION, null); },
    setSession(id) { write(K_SESSION, { id, at: Date.now() }); },
    clearSession() { localStorage.removeItem(K_SESSION); },
    currentAccount() {
      const s = this.session();
      return s ? this.getAccount(s.id) : null;
    },
    projects(accountId) { return read(projectKey(accountId), []); },
    saveProjects(accountId, projects) {
      write(projectKey(accountId), projects);
      const acc = this.getAccount(accountId);
      if (acc && acc.demo) window.__demoProjectsTouched = true;
    },
    project(accountId, projectId) { return this.projects(accountId).find(p => p.id === projectId) || null; },
    seedDemo,
    projectKey
  };
  function projectKey(id) { return `sobre.projects.${id}`; }
})();

const STATUS = CONFIG.status;

const fmtEUR = (n) => (n === "" || n == null || isNaN(Number(n)))
  ? "—"
  : Number(n).toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "—";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
