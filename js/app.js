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

  Router.register("", () => PublicPage.landing());
  Router.register("mentions-legales", () => PublicPage.mentions());
  Router.register("confidentialite", () => PublicPage.confidentialite());

  Router.register("inscription", () => AuthPage.register(), { auth: false });
  Router.register("connexion", () => AuthPage.login(), { auth: false });
  Router.register("deconnexion", () => AuthPage.logout(), { auth: true });

  Router.register("diagnostic", (p) => DiagnosticPage.render(p), { auth: true });
  Router.register("tableau-de-bord", () => DashboardPage.render(), { auth: true });
  Router.register("mes-projets", (v) => ProjectsPage.render(v), { auth: true });
  Router.register("orientation", () => OrientationPage.render(), { auth: false });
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
