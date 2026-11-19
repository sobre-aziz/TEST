"use strict";

function AppShell(title, subtitle, active, contentHtml) {
  const acc = Store.currentAccount();
  const placeholder = contentHtml === undefined ? "<!--CONTENT-->" : contentHtml;
  return `
<div class="app-shell">
  <aside class="sidebar">
    <div class="brand"><span class="logo">S</span><span>SOBRE</span></div>
    <nav>
      <a href="#/tableau-de-bord" class="${active === "tableau-de-bord" ? "active" : ""}"><span class="ico">▦</span> Tableau de bord</a>
      <a href="#/diagnostic" class="${active === "diagnostic" ? "active" : ""}"><span class="ico">◈</span> Diagnostic</a>
      <a href="#/mes-projets" class="${active === "mes-projets" ? "active" : ""}"><span class="ico">◐</span> Mes projets</a>
      <a href="#/orientation" class="${active === "orientation" ? "active" : ""}"><span class="ico">✦</span> Orientation</a>
      <a href="#/suivi" class="${active === "suivi" ? "active" : ""}"><span class="ico">◎</span> Suivi et pilotage</a>
    </nav>
    <div class="side-footer">
      <div style="font-weight:600;color:#E8ECF4;margin-bottom:2px">${esc(acc.company)}</div>
      ${acc.demo ? `<div style="margin-bottom:6px">Compte de démonstration — données fictives</div>` : ""}
      <a href="#/deconnexion">Se déconnecter</a>
    </div>
  </aside>
  <div class="main">
    <header class="main-header"><div class="container" style="display:flex;justify-content:space-between;align-items:center;gap:16px">
      <div><h1>${esc(title)}</h1><div class="sub">${subtitle}</div></div>
      <div class="hint" style="text-align:right">Bêta Sobre<br>Données enregistrées dans ce navigateur uniquement.</div>
    </div></header>
    ${placeholder}
  </div>
</div>`;
}

(function initApp() {
  Store.seedDemo();
  Store.ensureDemoHash().then(() => { if (Store.session()) Router.refresh(); });

  Router.register("", () => PublicPage.landing());
  Router.register("mentions-legales", () => PublicPage.legalPage("Mentions légales",
    `<p><strong>Sobre</strong> — plateforme d'orientation et de pilotage des projets d'intelligence artificielle des PME (version bêta).</p>
     <p>Sobre est un intermédiaire indépendant qui facilite le parcours des PME. La plateforme ne remplace pas les experts techniques, financiers ou juridiques.</p>
     <p>Cette version bêta fonctionne sans serveur : les données saisies sont enregistrées localement dans votre navigateur et ne sont ni synchronisées ni hébergées.</p>`));
  Router.register("confidentialite", () => PublicPage.legalPage("Confidentialité",
    `<p>Dans cette version bêta, toutes les informations (profil, diagnostic, projets, suivi) sont stockées <strong>uniquement dans le stockage local de votre navigateur</strong>.</p>
     <p>Aucune donnée n'est transmise à un serveur, à un tiers ou à un prestataire. Les mots de passe ne sont jamais stockés en clair : ils sont hachés (SHA-256 avec sel) avant enregistrement local.</p>
     <p>Ce stockage local ne doit pas être considéré comme une solution sécurisée ou sauvegardée : videz le stockage du navigateur pour effacer toutes les données.</p>`));

  Router.register("inscription", () => AuthPage.register(), { auth: false });
  Router.register("connexion", () => AuthPage.login(), { auth: false });
  Router.register("deconnexion", () => AuthPage.logout(), { auth: true });

  Router.register("diagnostic", (p) => DiagnosticPage.render(p), { auth: true });
  Router.register("tableau-de-bord", () => DashboardPage.render(), { auth: true });
  Router.register("mes-projets", (v) => ProjectsPage.render(v), { auth: true });
  Router.register("orientation", () => OrientationPage.render(), { auth: true });
  Router.register("suivi", (id) => id ? FollowupPage.detail(id) : FollowupPage.list(), { auth: true });

  Router.after("diagnostic", (p) => DiagnosticPage.after(p));
  Router.after("mes-projets", (v) => ProjectsPage.after(v));
  Router.after("orientation", () => OrientationPage.after());
  Router.after("inscription", () => AuthPage.registerAfter());
  Router.after("connexion", () => AuthPage.loginAfter());
  Router.after("suivi", (id) => {
    const acc = Store.currentAccount();
    if (acc && id && Store.project(acc.id, id)) FollowupPage.bindDetailButtons(acc, id);
  });

  Router.start();
})();
