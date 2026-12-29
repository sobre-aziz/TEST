"use strict";

function AppShell(title, subtitle, active, contentHtml, opts = {}) {
  const acc = Store.currentAccount();
  document.title = `${title} · Sobre`;
  const placeholder = contentHtml === undefined ? "<!--CONTENT-->" : contentHtml;
  const breadcrumb = opts.breadcrumb
    ? `<div class="breadcrumb">${opts.breadcrumb.map((b, i) =>
        (b.href ? `<a href="${b.href}">${esc(b.label)}</a>` : `<span>${esc(b.label)}</span>`) +
        (i < opts.breadcrumb.length - 1 ? '<span class="sep">›</span>' : "")
      ).join("")}</div>`
    : "";
  return `
<div class="app-shell">
  <button class="burger" id="burger" aria-label="Ouvrir le menu" aria-expanded="false">☰</button>
  <div class="sidebar-overlay" id="sidebar-overlay"></div>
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
      <div style="font-size:11px;color:#7E8CA3;margin-bottom:6px">Sobre bêta — version ${esc(APP_VERSION)}</div>
      <div style="font-size:12px;margin-bottom:2px">${esc(acc.email)}</div>
      ${acc.demo ? `<div style="margin-bottom:6px">Compte de démonstration — données fictives</div>` : ""}
      <a href="#/deconnexion">Se déconnecter</a>
    </div>
  </aside>
  <div class="main" id="main-content">
    <a class="skip-link" href="#main-content" onclick="document.getElementById('main-content').scrollIntoView();return false;">Aller au contenu</a>
    <header class="main-header"><div class="container" style="display:flex;justify-content:space-between;align-items:center;gap:16px">
      <div><h1>${esc(title)}<span class="beta-tag">Bêta</span></h1><div class="sub">${subtitle}</div></div>
      <div class="hint" style="text-align:right">Bêta Sobre<br>Données enregistrées dans ce navigateur uniquement.</div>
    </div></header>
    ${breadcrumb ? `<div class="content" style="padding:14px 0 0"><div class="container">${breadcrumb}</div></div>` : ""}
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

  Router.after("", () => PublicPage.landingAfter());
  Router.after("diagnostic", (p) => DiagnosticPage.after(p));
  Router.after("mes-projets", (v) => ProjectsPage.after(v));
  Router.after("orientation", () => OrientationPage.after());
  Router.after("inscription", () => AuthPage.registerAfter());
  Router.after("connexion", () => AuthPage.loginAfter());
  Router.after("suivi", (id) => {
    const acc = Store.currentAccount();
    if (acc && id && Store.project(acc.id, id)) FollowupPage.bindDetailButtons(acc, id);
  });

  /* Menu mobile (téléphone) : délégation globale, survit aux re-rendus de pages. */
  document.addEventListener("click", (e) => {
    const burger = e.target.closest("#burger");
    const overlay = e.target.closest("#sidebar-overlay");
    const sidebar = document.querySelector(".sidebar");
    const ov = document.getElementById("sidebar-overlay");
    if (burger && sidebar) {
      const isOpen = sidebar.classList.toggle("open");
      ov.classList.toggle("show", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
    } else if (overlay && sidebar) {
      sidebar.classList.remove("open");
      ov.classList.remove("show");
      document.getElementById("burger").setAttribute("aria-expanded", "false");
    } else if (e.target.closest(".sidebar nav a") && sidebar) {
      sidebar.classList.remove("open");
      if (ov) ov.classList.remove("show");
    }
  });

  Router.start();
})();
