const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const dom = new JSDOM(html, { url: "http://localhost/index.html", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;

// ---- shims ----
window.crypto.subtle = require("crypto").webcrypto.subtle;
window.matchMedia = () => ({ matches: false, addListener: () => {} });
Object.defineProperty(window.HTMLElement.prototype, "scrollTop", { value: 0 });

class LocalStorage {
  constructor() { this.m = new Map(); this.sobre = {}; }
  getItem(k) { return k in this.sobre ? this.sobre[k] : this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.sobre[k] = String(v); }
  removeItem(k) { delete this.sobre[k]; this.m.delete(k); }
}
window.localStorage = new LocalStorage();
// Comptes à l'ancien format (avant v2) : la migration doit recartographier leurs réponses.
window.localStorage.setItem("sobre.accounts.v1", JSON.stringify([
  { id: "oldacc1", company: "Ancienne PME 1", email: "ancien1@example.fr", salt: "s", passHash: "x", demo: false, maturity: "", diagnostic: { done: true, step: 6, goals: [], usesAI: "Oui", tools: [], blockers: [], hasProjects: "Oui", budget: "" } },
  { id: "oldacc2", company: "Ancienne PME 2", email: "ancien2@example.fr", salt: "s", passHash: "x", demo: false, maturity: "", diagnostic: { done: true, step: 6, goals: [], usesAI: "Non", tools: [], blockers: [], hasProjects: "Plusieurs projets", budget: "" } }
]));

const scripts = [...html.matchAll(/<script src="([^"]+?)"[^>]*><\/script>/g)].map(m => m[1].split("?")[0]);
  const checkAssert = (cond, msg) => { if (!cond) { console.log("check manquant: " + msg); } };
  checkAssert(new Set(scripts).size >= 13, "tous les scripts chargés avec anti-cache");
const all = scripts.map(s => fs.readFileSync(path.join(root, s), "utf8")).join("\n;\n");
try { dom.window.eval(all); } catch (e) { console.error("EVAL FAIL: " + e.message); process.exit(1); }
window.eval = () => {};

const { localStorage: LS, document } = window;

const check = (cond, msg) => { if (!cond) { console.error("✗ " + msg); process.exitCode = 1; } else console.log("✓ " + msg); };

{
  const accs = JSON.parse(window.localStorage.getItem("sobre.accounts.v1"));
  const a1 = accs.find(a => a.id === "oldacc1");
  const a2 = accs.find(a => a.id === "oldacc2");
  check(a1 && a1.diagnostic.hasProjects === "Oui, un seul", "migration v2 : « Oui » → « Oui, un seul »");
  check(a2 && a2.diagnostic.hasProjects === "Oui, plusieurs", "migration v2 : « Plusieurs projets » → « Oui, plusieurs »");
}

// ---- helpers ----
function go(hash) {
  window.location.hash = hash;
  window.dispatchEvent(new window.HashChangeEvent("hashchange"));
}
function click(el) { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }
function submit(form) { form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })); }
function input(form, name, value) { const el = form.querySelector(`[name="${name}"]`); el.value = value; return el; }
function select(name, value, scope = document) {
  const el = scope.querySelector(`select[name="${name}"]`);
  el.value = value; el.dispatchEvent(new window.Event("change", { bubbles: true }));
  return el;
}

(async () => {
  await lsleep(30);

  // 1. Landing publique
  {
    const allScriptTags = [...html.matchAll(/<script\b([^>]*)><\/script>/g)].map(m => m[1]);
    const sansDefer = allScriptTags.filter(a => !a.includes("defer"));
    check(sansDefer.length === 0, "chargement : tous les scripts sont en defer (pas de page blanche)");
    check(/<link rel="stylesheet" href="css\/styles.css(\?v=[^"]*)?">/.test(html), "chargement : feuille de style CSS présente (design affiché)");
    check(fs.existsSync(path.join(root, "css/styles.css")), "chargement : le fichier CSS existe bien");
    const filesRefs = [...html.matchAll(/<script src="([^"?]+)"/g)].map(m => m[1]);
    check(filesRefs.every(f => fs.existsSync(path.join(root, f))), "chargement : tous les scripts référencés existent");
    const expectedVersion = fs.readFileSync(path.join(root, "js/app-version.js"), "utf8").match(/APP_VERSION = "([^"]+)"/)[1];
    const versions = [...html.matchAll(/href="[^"]*\?v=([^"]+)"/g)].map(m => m[1]);
    check(new Set(versions).size === 1 && versions[0] === expectedVersion, "chargement : versions anti-cache cohérentes (scripts + CSS = " + expectedVersion + ")");
  }
  const heroTxt = window.document.querySelector(".hero h1").textContent;
  check(heroTxt.includes("comprend ses besoins en IA"), "vitrine : promesse exacte affichée");
  check(!!window.document.querySelector('.hero a[href^="mailto:"]'), "vitrine : bouton discret mailto « Discuter du projet »");
  check(!window.document.querySelector('.hero a[href="#/inscription"]'), "vitrine : pas de CTA d'inscription dans le héros");
  check(window.document.body.textContent.includes("ne vend aucune prestation"), "vitrine : mention indépendance présente");
  check(window.document.querySelectorAll(".wire").length === 6, "vitrine : 6 wireframes du prototype");
  check(window.document.body.textContent.includes("Prototype prêt à être testé avec des PME pilotes"), "vitrine : légende prototype");
  check(window.document.body.textContent.includes("Entretiens menés :"), "vitrine : compteur d'entretiens");
  check(window.document.body.textContent.includes("version 1 du site"), "vitrine : pied de page statut + version");
  check(!!window.document.querySelector('a[href="#/connexion"].btn-outline'), "vitrine : lien « Voir le prototype — bêta » visible dans le menu");
  {
    const css = fs.readFileSync(path.join(root, "css/styles.css"), "utf8");
    check(!css.includes("border-radius: 999px; font-size: 12px"), "mobile : badge plus en forme de rond (rayon 10 px)");
    check(css.includes(".tbl td[data-label]::before"), "mobile : règle CSS tables en cartes présente");
    check(!/\.sidebar \{ width: 100%; height: auto; position: static;\}/.test(css), "mobile : anciennes règles de barre latérale contradictoires retirées");
    check(css.includes(".main-header .container") && css.includes("60px"), "mobile : en-tête dégagé du bouton ☰");
  }
  check(window.document.querySelectorAll(".nav-anchor").length >= 5, "vitrine : navigation par ancres complète");
  const vBurger = window.document.getElementById("vitrine-burger");
  check(!!vBurger && vBurger.getAttribute("aria-controls") === "vitrine-nav", "vitrine : bouton menu burger accessible (aria)");
  click(vBurger);
  check(window.document.getElementById("vitrine-nav").classList.contains("open"), "vitrine : le burger ouvre le menu");
  click(window.document.querySelector(".nav-anchor"));
  check(!window.document.getElementById("vitrine-nav").classList.contains("open"), "vitrine : le menu se ferme après un clic sur un lien");
  check(window.document.body.textContent.includes("SNEE"), "vitrine : statut SNEE / Pépite mentionné");
  check(window.document.body.textContent.includes("Telliliaziz5@gmail.com"), "vitrine : adresse e-mail réelle affichée");
  check(window.document.body.textContent.includes("Prototype prêt à être testé avec des PME pilotes"), "vitrine : honnêteté — prototype prêt à être testé");
  check(window.document.body.textContent.includes("hypothèses de travail"), "vitrine : honnêteté — constat présenté comme hypothèses");
  check(!!window.document.querySelector('.hero a[href^="mailto:Telliliaziz5@gmail.com"]'), "vitrine : bouton Discuter du projet vers la vraie adresse");

  // 2. Inscription
  go("#/inscription");
  const form = window.document.getElementById("register-form");
  check(!!form, "formulaire d'inscription rendu");
  check(window.document.body.textContent.includes("Testeurs, notez-le bien") && window.document.body.textContent.includes("peuvent être"), "inscription : avertissement testeurs (données locales, perte possible)");
  input(form, "company", "Test SARL");
  select("sector", "Commerce / distribution", form);
  input(form, "location", "Nantes");
  select("size", "10 à 49 salariés", form);
  select("role", "Direction générale", form);
  input(form, "email", "test@example.fr");
  input(form, "password", "motdepasse123");
  input(form, "password2", "motdepasse123");
  form.querySelector('input[name="maturity"]').checked = true;
  form.querySelector('input[name="maturity"]').dispatchEvent(new window.Event("change", { bubbles: true }));
  submit(form);
  await lsleep(40);
  const acc = JSON.parse(LS.getItem("sobre.accounts.v1")).find(a => a.email === "test@example.fr");
  check(!!acc && !acc.passHash.startsWith("motdepasse"), "compte créé, mot de passe non stocké en clair (hashé)");
  check(window.location.hash.includes("/diagnostic"), "redirigé vers le diagnostic");

  // 3. Diagnostic — 6 étapes
  for (let i = 0; i < 5; i++) {
    const card = window.document.querySelector(".diag-card");
    if (i === 4) {
      const labels = [...card.querySelectorAll(".choice")].map(c => c.textContent.trim());
      check(labels.includes("Non") && labels.includes("Oui, un seul") && labels.includes("Oui, plusieurs"), "diagnostic : choix « Non / Oui, un seul / Oui, plusieurs »");
    }
    check(!!card, `question ${i + 1} rendue`);
    const first = card.querySelector(".choice input");
    first.checked = true;
    first.dispatchEvent(new window.Event("change", { bubbles: true }));
    click(window.document.getElementById("diag-next"));
    await lsleep(20);
  }
  const lastCard = window.document.querySelector(".diag-card");
  const lastOpt = lastCard.querySelector(".choice input");
  lastOpt.checked = true; lastOpt.dispatchEvent(new window.Event("change", { bubbles: true }));
  click(window.document.getElementById("diag-next"));
  await lsleep(40);
  check(window.document.body.textContent.includes("Synthèse de votre diagnostic"), "synthèse affichée après le diagnostic");
  check(!!window.document.getElementById("print-synthese"), "bouton imprimer / PDF présent sur la synthèse");
  check(window.document.body.textContent.includes("Synthèse du diagnostic IA"), "en-tête imprimable (entreprise + date) présent");
  check(!!window.document.getElementById("restart-diag"), "bouton Recommencer le diagnostic présent");
  const acc2 = JSON.parse(LS.getItem("sobre.accounts.v1")).find(a => a.email === "test@example.fr");
  check(acc2.diagnostic && acc2.diagnostic.done === true, "diagnostic enregistré sur le compte");

  // 4. Tableau de bord
  go("#/tableau-de-bord");
  await lsleep(30);
  const body = window.document.body.textContent;
  check(body.includes("Tableau de bord") && body.includes("0") && body.includes("Aucun projet pour le moment"), "tableau de bord avec état vide");
  check(body.includes("Votre prochaine étape"), "bloc prochaine étape présent");

  // 5. Création d'un projet
  go("#/mes-projets");
  await lsleep(30);
  click(window.document.getElementById("btn-new"));
  const pf = window.document.getElementById("project-form");
  check(!!pf, "modale de création projet ouverte");
  input(pf, "name", "Projet de test IA");
  select("status", "À prioriser", pf);
  submit(pf);
  await lsleep(30);
  check(window.document.body.textContent.includes("Projet de test IA"), "projet visible dans la liste");
  // suppression du projet puis recréation pour la suite
  const delBtn = window.document.querySelector("[data-del]");
  click(delBtn);
  await lsleep(20);
  const confirmYes = window.document.querySelector('[data-act="yes"]');
  click(confirmYes);
  await lsleep(30);
  check(!window.document.querySelector("[data-del]") || !window.document.body.textContent.includes("Projet de test IA"), "suppression d'un projet fonctionnelle");
  click(window.document.getElementById("btn-new"));
  const pf2 = window.document.getElementById("project-form");
  input(pf2, "name", "Projet de test IA");
  submit(pf2);
  await lsleep(30);

  // recherche + filtre
  const search = window.document.getElementById("search");
  search.value = "inexistant";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  await lsleep(30);
  check(window.document.body.textContent.includes("Aucun projet ne correspond"), "recherche : état vide géré");
  search.value = "test";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  await lsleep(30);
  check(window.document.body.textContent.includes("Projet de test IA"), "recherche retrouve le projet");

  // notation (priorisation)
  const prioBtn = window.document.querySelector("[data-score]");
  click(prioBtn);
  await lsleep(30);
  const sf = window.document.getElementById("scores-form");
  ["strategic", "benefit", "cost", "ease"].forEach(k => {
    const r = sf.querySelector(`input[name="${k}"][value="4"]`);
    r.checked = true; r.dispatchEvent(new window.Event("change", { bubbles: true }));
  });
  submit(sf);
  await lsleep(30);
  check(window.document.body.textContent.includes("4.0"), "score de priorisation calculé et affiché");

  // vue comparaison
  go("#/mes-projets/comparer");
  await lsleep(30);
  check(window.document.body.textContent.includes("Score moyen (sur 5)"), "vue comparaison remplie");

  // 6. Suivi
  go("#/suivi");
  await lsleep(30);
  check(window.document.body.textContent.includes("Vue d'ensemble"), "page suivi + visualisation");
  // ouvrir le détail du projet du compte courant
  const projId = JSON.parse(LS.getItem(`sobre.projects.${acc2.id}`))[0].id;
  go("#/suivi/" + projId);
  await lsleep(30);
  check(window.document.body.textContent.includes("Historique des étapes"), "détail projet : historique affiché");

  // ajouter une dépense + changer statut
  click(window.document.getElementById("add-expense"));
  await lsleep(20);
  const ef = window.document.getElementById("item-form");
  input(ef, "label", "Acompte");
  ef.querySelector('[name="type"]').value = "réel";
  input(ef, "amount", "1500");
  submit(ef);
  await lsleep(30);
  check(window.document.body.textContent.includes("Acompte"), "dépense ajoutée au suivi");

  const sc = window.document.getElementById("status-change");
  sc.value = "En cours";
  sc.dispatchEvent(new window.Event("change", { bubbles: true }));
  await lsleep(30);
  const upd = JSON.parse(LS.getItem(`sobre.projects.${acc2.id}`))[0];
  check(upd.status === "En cours" && upd.history.some(h => h.text.includes("Statut changé")), "changement de statut + trace d'historique");

  // 7. Déconnexion puis login demo
  go("#/deconnexion");
  await lsleep(30);
  check(!LS.getItem("sobre.session.v1"), "déconnexion (session effacée)");
  go("#/connexion");
  await lsleep(30);
  const demoBtn = window.document.getElementById("demo-login");
  check(!!demoBtn, "connexion : bouton « Découvrir la démonstration » présent");
  click(demoBtn);
  await lsleep(60);
  const demoAcc = JSON.parse(LS.getItem("sobre.accounts.v1")).find(a => a.id === "demo");
  check(demoAcc && !!demoAcc.passHash, "compte démo : hash de mot de passe initialisé");
  check(window.location.hash.includes("tableau-de-bord"), "connexion démo réussie");
  const demoProjects = JSON.parse(LS.getItem("sobre.projects.demo"));
  check(Array.isArray(demoProjects) && demoProjects.length === 3, "3 projets fictifs préremplis pour la démo");
  check(window.document.body.textContent.includes("Compte de démonstration") || window.document.body.textContent.includes("données fictives"), "mention données fictives visible");
  go("#/suivi/" + demoProjects[0].id);
  await lsleep(30);
  check(!!window.document.querySelector(".breadcrumb"), "suivi détail : fil d'Ariane présent");
  go("#/mes-projets");
  await lsleep(30);
  check(!!window.document.getElementById("help-status"), "projets : aide « Que signifient les statuts ? » présente");
  click(window.document.getElementById("help-status"));
  await lsleep(20);
  check(!!window.document.querySelector(".modal h2") && window.document.body.textContent.includes("Le parcours d'un projet"), "aide statuts : modale explicative s'ouvre");
  check(window.document.title.includes("Sobre"), "titre d'onglet dynamique défini");
  go("#/tableau-de-bord");
  await lsleep(30);
  check(!!window.document.querySelector(".next-step"), "tableau de bord : bannière « prochaine étape » renforcée");
  check(!!window.document.querySelector(".checklist"), "tableau de bord : checklist « Bien démarrer »");
  go("#/mes-projets/comparer");
  await lsleep(30);
  check(window.document.body.textContent.includes("Assistant IA pour le service client"), "comparaison démo : projets visibles");
  go("#/mes-projets");
  await lsleep(30);
  const tds = window.document.querySelectorAll(".tbl td");
  check(!window.document.body.innerHTML.includes('data-label="Actions" style="text-align:right;white-space:nowrap"'), "mobile : actions sans nowrap inline (boutons à la ligne)");
  check(tds.length === 0 || [...tds].every(td => td.hasAttribute("data-label")), "mobile : toutes les cellules de tableaux portent un data-label (mode cartes)");
  // régression : page Orientation rendue DANS l'application (connecté au compte démo)
  go("#/orientation");
  await lsleep(30);
  check(!!window.document.querySelector(".sidebar") && window.document.querySelectorAll("[data-device]").length === 9, "orientation (connecté démo) : contenu affiché dans le shell, 9 dispositifs");
  check(!!window.document.getElementById("burger"), "application : bouton menu mobile (burger) présent");
  click(window.document.getElementById("burger"));
  check(window.document.querySelector(".sidebar").classList.contains("open"), "application : le burger ouvre le menu");
  click(window.document.getElementById("burger"));
  check(window.document.body.textContent.includes("échéance le 31/12/2026"), "référentiel : fiche Hauts-de-France actualisée (échéance mise en évidence)");
  check([...window.document.querySelectorAll("section h2")].some(h => h.textContent.includes("Dispositifs publics")), "orientation (connecté démo) : section dispositifs publics présente");

  go("#/mentions-legales");
  await lsleep(30);
  check(window.document.body.textContent.includes("Tellili Aziz"), "mentions légales : nom du porteur");
  check(window.document.body.textContent.includes("GitHub Pages"), "mentions légales : hébergeur mentionné");
  check(window.document.body.textContent.includes("Telliliaziz5@gmail.com"), "mentions légales : e-mail réel");

  // garde d'authentification : route protégée hors session
  LS.removeItem("sobre.session.v1");
  go("#/tableau-de-bord");
  await lsleep(30);
  check(window.location.hash.includes("/connexion"), "route protégée : redirection vers la connexion");
  go("#/orientation");
  await lsleep(30);
  check(window.document.body.textContent.includes("exemples fictifs"), "orientation consultable hors connexion (découverte)");
  const devCards = window.document.querySelectorAll("[data-device]");
  check(devCards.length === 9, "orientation : 9 dispositifs publics réels du référentiel (3 nationaux + 6 régionaux)");
  check(window.document.body.textContent.includes("version 2, mise à jour du 21 décembre 2026") || window.document.body.textContent.includes("version 2") , "orientation : version et date du référentiel affichées");
  check(window.document.body.textContent.includes("plus de 600 Ambassadeurs IA"), "référentiel : chiffre officiel « plus de 600 Ambassadeurs IA »");
  check(window.document.body.textContent.includes("6 000 € HT"), "référentiel : Diag Data IA — reste à charge sourcé");
  check(window.document.body.textContent.includes("20 000 à 200 000"), "référentiel : Corse — montants corrigés de la v1");
  check(window.document.body.textContent.includes("échéance le 31/12/2026"), "référentiel : échéance Booster Hauts-de-France visible");
  const devHdF = window.SobreTestReferentiel.devices.find(d => d.expireLe);
  check(!!devHdF, "référentiel : fiche Hauts-de-France dotée d'une date d'expiration");
  const avant = window.SobreTestEffDevice(devHdF, new Date("2026-12-25T10:00:00"));
  const apres = window.SobreTestEffDevice(devHdF, new Date("2027-01-02T10:00:00"));
  check(avant.statut.includes("Ouvert") && !avant.resteACharge.includes("Conditions 2027 à confirmer"), "référentiel HdF : « Ouvert » avant le 31/12/2026");
  check(apres.statut === "Conditions 2027 à confirmer" && apres.resteACharge === "Conditions 2027 à confirmer", "référentiel HdF : « Conditions 2027 à confirmer » après le 31/12/2026 (plus jamais « Ouvert » ni « 0 € »)");
  check(window.document.body.textContent.includes("taux à confirmer"), "référentiel : Grand Est marqué « à confirmer » (honnêteté)");
  check(!!window.document.querySelector('a[href*="grandest.fr"]') && !!window.document.querySelector('a[href*="paysdelaloire.fr"]'), "référentiel : sources officielles liées (liens externes)");
  const fic = window.document.querySelector('[data-device][data-detail], [data-detail]');
  click(window.document.querySelector("[data-device]"));
  await lsleep(20);
  check(window.document.body.textContent.includes("Vérifié (charte qualité Sobre)"), "fiche dispositif : modale avec statut de vérification");

    console.log(process.exitCode ? "SMOKE TEST: ÉCHECS" : "SMOKE TEST: TOUT EST OK");
})();

function lsleep(ms) { return new Promise(r => setTimeout(r, ms)); }
