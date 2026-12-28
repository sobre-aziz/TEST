"use strict";

/* =========================================================================
 * Sobre — site vitrine (page d'accueil publique).
 * Règles d'honnêteté : aucun chiffre non sourcé, aucun témoignage,
 * aucun client/partenaire inventé. Mettre à jour CONTACT_EMAIL et
 * NB_ENTRETIENS ci-dessous — ce sont les seules valeurs à maintenir.
 * ========================================================================= */
const VITRINE = {
  contactEmail: "Telliliaziz5@gmail.com",
  nbEntretiens: 0,                         // ⚠️ à mettre à jour au fil des entretiens
  statut: "Projet en phase de test, décembre 2026",
  versionSite: "version 1 du site"
};

const PublicPage = (() => {
  function topbar(loggedIn) {
    return `
<header class="topbar"><div class="container inner">
  <a href="#/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)">
    <span style="font-weight:700;letter-spacing:.14em;font-size:17px">Sobre</span>
  </a>
  <button class="vitrine-burger" id="vitrine-burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="vitrine-nav">☰ Menu</button>
  <nav id="vitrine-nav" style="display:flex;gap:6px;align-items:center;">
    <a class="nav-anchor" href="#" data-target="constat">Le constat</a>
    <a class="nav-anchor" href="#" data-target="methode">La méthode</a>
    <a class="nav-anchor" href="#" data-target="prototype">Le prototype</a>
    <a class="nav-anchor" href="#" data-target="demarche">La démarche</a>
    <a class="nav-anchor" href="#" data-target="contact">Contact</a>
    <a class="btn btn-outline btn-sm" href="#/connexion">Voir le prototype — bêta</a>
    <a class="btn btn-primary btn-sm" href="mailto:${VITRINE.contactEmail}">Discuter du projet</a>
  </nav>
</div></header>`;
  }

  function wireframe(inner, caption) {
    return `<div><div class="wire">${inner}</div><div class="wire-caption">${caption}</div></div>`;
  }

  return {
    landing() {
      document.title = "Sobre — Accompagnement des PME vers l'intelligence artificielle";
      const mailto = `mailto:${VITRINE.contactEmail}`;
      return `
${topbar(!!Store.currentAccount())}

<!-- 1. En-tête + promesse -->
<section class="hero" id="top"><div class="container">
  <p class="pillar-num" style="margin-bottom:14px">Accompagnement des PME françaises vers l'intelligence artificielle</p>
  <h1>L'espace où une PME comprend ses besoins en IA, priorise ses projets, trouve les bons accompagnements, puis suit ses dépenses et ses résultats.</h1>
  <div class="hero-cta" style="margin-top:26px">
    <a class="btn btn-primary" href="${mailto}">Discuter du projet</a>
  </div>
  <p class="hint" style="margin-top:16px">Un e-mail suffit : ${VITRINE.contactEmail}</p>
</div></section>

<!-- 2. Le constat -->
<section class="section alt" id="constat"><div class="container">
  <h2>Le constat</h2>
  <p class="lead">Deux hypothèses de travail, que les entretiens de test permettront de vérifier.</p>
  <div class="grid cols-2">
    <div class="card contrast-card">
      <h3>Celles qui commencent</h3>
      <p class="hint">Elles sentent l'opportunité mais ne savent ni identifier leurs besoins réels, ni s'y retrouver dans un écosystème d'accompagnement dense et opaque : qui contacter, pour quoi, à quelles conditions ?</p>
    </div>
    <div class="card contrast-card">
      <h3>Celles qui avancent déjà</h3>
      <p class="hint">Elles ont lancé des initiatives, mais en ordre dispersé : pas de priorisation argumentée, pas de suivi des dépenses ni des résultats. Difficile de savoir ce qui marche et ce qui mérite d'être poursuivi.</p>
    </div>
  </div>
</div></section>

<!-- 3. La méthode -->
<section class="section" id="methode"><div class="container">
  <h2>La méthode</h2>
  <p class="lead">Trois missions, dans cet ordre, avec à chacune une sortie concrète.</p>
  <div class="grid cols-3">
    <div class="card">
      <div class="pillar-num">Mission 01</div>
      <h3>Comprendre</h3>
      <p class="hint">Poser la situation de l'entreprise : activité, usages, besoins, freins.</p>
      <p style="margin:0"><strong>Sortie :</strong> un diagnostic clair et partagé.</p>
    </div>
    <div class="card">
      <div class="pillar-num">Mission 02</div>
      <h3>Orienter et prioriser</h3>
      <p class="hint">Comparer les projets et identifier les accompagnements pertinents.</p>
      <p style="margin:0"><strong>Sortie :</strong> des priorités argumentées, pas intuitives.</p>
    </div>
    <div class="card">
      <div class="pillar-num">Mission 03</div>
      <h3>Piloter</h3>
      <p class="hint">Centraliser l'avancement, les dépenses et les résultats observés.</p>
      <p style="margin:0"><strong>Sortie :</strong> un pilotage centralisé — projets, dépenses, résultats.</p>
    </div>
  </div>
  <div class="notice" style="margin-top:26px;max-width:640px;margin-left:auto;margin-right:auto">
    <span><strong>Sobre ne vend aucune prestation :</strong> indépendance, donc tiers de confiance.</span>
  </div>
</div></section>

<!-- 4. Le prototype -->
<section class="section alt" id="prototype"><div class="container">
  <h2>Le prototype</h2>
  <p class="lead">Six écrans, un seul parcours : du diagnostic au pilotage.</p>
  <div class="wireframes">
    ${wireframe(`<div class="w-bar dark"></div><div class="w-bar" style="width:80%"></div><div class="w-bar" style="width:65%"></div><div style="flex:1"></div><div class="w-btn">Commencer mon parcours</div>`, "1. Accueil")}
    ${wireframe(`<div class="w-bar dark"></div><div class="w-row"><span class="w-tick"></span><div class="w-bar" style="flex:1"></div></div><div class="w-row"><span class="w-tick"></span><div class="w-bar" style="flex:1"></div></div><div class="w-row"><span class="w-tick"></span><div class="w-bar" style="flex:1"></div></div><div class="w-bar" style="width:45%"></div><div style="flex:1"></div><div class="w-btn">Continuer</div>`, "2. Diagnostic guidé")}
    ${wireframe(`<div class="w-bar dark" style="width:70%"></div><div class="w-grid c2"><div class="w-cell"></div><div class="w-cell"></div></div><div class="w-bar" style="width:90%"></div><div class="w-bar" style="width:75%"></div><div style="flex:1"></div><div class="w-btn">Prochaines étapes</div>`, "3. Synthèse du besoin")}
    ${wireframe(`<div class="w-bar dark"></div><div class="w-grid c3"><div class="w-cell hl"></div><div class="w-cell"></div><div class="w-cell"></div></div><div class="w-grid c3"><div class="w-cell"></div><div class="w-cell hl"></div><div class="w-cell"></div></div><div style="flex:1"></div><div class="w-btn">Voir une fiche</div>`, "4. Solutions recommandées")}
    ${wireframe(`<div class="w-bar dark"></div><div class="w-row"><div class="w-bar" style="flex:1"></div><div class="w-bar" style="flex:1"></div><div class="w-bar" style="flex:1"></div></div><div class="w-grid c3"><div class="w-cell hl"></div><div class="w-cell hl"></div><div class="w-cell"></div></div><div class="w-grid c3"><div class="w-cell"></div><div class="w-cell hl"></div><div class="w-cell hl"></div></div>`, "5. Comparaison des options")}
    ${wireframe(`<div class="w-bar dark"></div><div class="kpi-line"><div class="w-cell hl" style="width:38%"></div><div class="w-cell" style="width:38%"></div></div><div class="w-bar" style="width:85%"></div><div class="w-bar" style="width:70%"></div><div class="w-bar" style="width:80%"></div><div style="flex:1"></div>`, "6. Tableau de bord")}
  </div>
  <p class="hint" style="text-align:center;margin-top:20px">Prototype prêt à être testé avec des PME pilotes.</p>
</div></section>

<!-- 5. La démarche -->
<section class="section" id="demarche"><div class="container">
  <h2>La démarche</h2>
  <p class="lead">Ce qui existe déjà — présenté avec honnêteté.</p>
  <div class="grid cols-3">
    <div class="card">
      <h3>Un référentiel des dispositifs publics</h3>
      <p class="hint">Référentiel des dispositifs publics d'accompagnement de l'IA en France — ${esc(REFERENTIEL.version)}, mise à jour du ${esc(REFERENTIEL.miseAJour)}, construit avec une charte de vérification des sources (deux sources concordantes dont une officielle ; statut, reste à charge et limite de couverture documentés).</p>
      <p style="margin:10px 0 0"><a class="btn btn-outline btn-sm" href="#/orientation">Consulter les dispositifs vérifiés →</a></p>
    </div>
    <div class="card">
      <h3>Une phase de test terrain</h3>
      <p class="hint">Entretiens avec des dirigeants de PME et pilotes gratuits de l'outil, contre retours d'expérience. La démarche se construit avec ses premiers utilisateurs, pas devant eux.</p>
    </div>
    <div class="card">
      <h3>Un projet étudiant-entrepreneur</h3>
      <p class="hint">Projet porté par un étudiant-entrepreneur (statut SNEE), incubé chez Pépite Clermont Auvergne.</p>
    </div>
  </div>
  <p style="text-align:center;margin-top:30px;font-size:18px">Entretiens menés : <strong id="compteur-entretiens">${VITRINE.nbEntretiens}</strong></p>
</div></section>

<!-- 6. Contact -->
<section class="section alt" id="contact"><div class="container" style="text-align:center;max-width:640px">
  <h2 style="margin-bottom:8px">Contact</h2>
  <p style="color:var(--ink-soft);font-size:17px">Dirigeant de PME ou prescripteur (CCI, ENE, Pépite) : si le sujet vous intéresse, un e-mail suffit pour en discuter — sans engagement.</p>
  <p style="margin:18px 0 22px"><a style="font-size:19px;font-weight:700" href="${mailto}">${VITRINE.contactEmail}</a></p>
  <a class="btn btn-primary" href="${mailto}">Discuter du projet</a>
</div></section>

<footer class="site"><div class="container">
  <div class="cols">
    <div>
      <div style="font-weight:700;letter-spacing:.14em;color:#fff;font-size:17px;margin-bottom:10px">Sobre</div>
      <p style="max-width:340px;margin:0">L'espace où une PME comprend ses besoins en IA, priorise ses projets, trouve les bons accompagnements, puis suit ses dépenses et ses résultats.</p>
    </div>
    <div>
      <strong style="color:#fff">${VITRINE.statut}</strong><br>
      <span>${VITRINE.versionSite}</span><br>
      <a href="#/mentions-legales">Mentions légales</a>
    </div>
    <div>
      <a href="${mailto}">${VITRINE.contactEmail}</a><br>
      <a class="btn btn-ghost btn-sm" style="margin-top:8px;color:#C6CEDD;border:1px solid rgba(255,255,255,.2)" href="#/connexion">Voir le prototype (bêta)</a>
    </div>
  </div>
</div></footer>`;
    },

    bindMenu() {
      /* Menu vitrine mobile : burger accessible au clavier.
         Fermeture après un clic sur un lien, ou avec la touche Échap. */
      const burger = document.getElementById("vitrine-burger");
      const nav = document.getElementById("vitrine-nav");
      if (!burger || !nav) return;
      const close = () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
      burger.onclick = () => {
        const open = nav.classList.toggle("open");
        burger.setAttribute("aria-expanded", String(open));
      };
      nav.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    },

    landingAfter() {
      /* Repérage de la section visible dans le menu (scroll-spy) + défilement fluide. */
      const links = [...document.querySelectorAll(".nav-anchor")];
      /* Les ancres défilent via JS : le hash reste celui du routeur de l'application. */
      links.forEach(a => a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }));
      const sections = links.map(a => document.getElementById(a.dataset.target)).filter(Boolean);
      const setActive = () => {
        const y = window.scrollY + 120;
        let current = null;
        for (const sec of sections) {
          if (sec.offsetTop <= y) current = sec.id;
        }
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
      };
      if (window.__sobreScrollSpy) window.removeEventListener("scroll", window.__sobreScrollSpy);
      window.__sobreScrollSpy = setActive;
      window.addEventListener("scroll", setActive, { passive: true });
      setActive();
      this.bindMenu();
    },

    legalPage(title, bodyHtml) {
      return `
${topbar(!!Store.currentAccount())}
<div class="container" style="max-width:760px;padding:56px 24px 80px">
  <h1 style="letter-spacing:-.02em">${title}</h1>
  <div style="margin-top:20px;color:var(--ink-soft)">${bodyHtml}</div>
  <p style="margin-top:26px"><a href="#/">← Retour à l'accueil</a></p>
</div>`;
    },

    mentions() {
      return this.legalPage("Mentions légales", `
<p><strong>Sobre</strong> — projet d'accompagnement des PME françaises vers l'intelligence artificielle, en phase de test.</p>
<p>Porteur : <strong>Tellili Aziz</strong>, étudiant-entrepreneur (statut SNEE), incubé chez <strong>Pépite Clermont Auvergne</strong>.<br>
Contact : <a href="mailto:${VITRINE.contactEmail}">${VITRINE.contactEmail}</a></p>
<p>Hébergement du site : <strong>GitHub Pages</strong> (GitHub, Inc., 88 Colin P Kelly Junior Street, San Francisco, Californie 94107, États-Unis).</p>
<p>Sobre ne vend aucune prestation. Le site ne collecte aucune donnée via formulaire ; il ne contient aucun traceur. Le prototype accessible sur ce site enregistre les informations saisies uniquement dans le stockage local du navigateur de l'utilisateur — rien n'est transmis à un serveur.</p>
<p>${VITRINE.statut} — ${VITRINE.versionSite}.</p>`);
    },

    confidentialite() {
      return this.legalPage("Confidentialité", `
<p>Ce site vitrine ne collecte aucune donnée et n'embarque aucun traceur.</p>
<p>Le prototype (accessible depuis le pied de page) fonctionne sans serveur : les informations saisies (profil, diagnostic, projets, suivi) sont stockées <strong>uniquement dans le stockage local de votre navigateur</strong>. Elles ne sont ni transmises, ni hébergées, ni sauvegardées ailleurs. Vider le stockage du navigateur les efface définitivement.</p>
<p>Les mots de passe du prototype ne sont jamais stockés en clair : ils sont hachés (SHA-256 avec sel) avant enregistrement local. Ce stockage local ne doit pas être considéré comme une solution sécurisée : c'est une bêta de test.</p>
<p>Pour toute question : <a href="mailto:${VITRINE.contactEmail}">${VITRINE.contactEmail}</a></p>`);
    }
  };
})();
