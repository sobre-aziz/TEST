"use strict";

const PublicPage = (() => {
  function topbar(loggedIn) {
    return `
<header class="topbar"><div class="container inner">
  <a href="#/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)">
    <span class="sidebar-brand-logo" style="width:32px;height:32px;border-radius:9px;background:var(--ink);color:#fff;font-weight:800;display:inline-flex;align-items:center;justify-content:center;font-size:15px">S</span>
    <span style="font-weight:700;letter-spacing:.14em;font-size:17px">SOBRE</span>
  </a>
  <nav style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
    <a class="btn btn-ghost btn-sm" href="#/orientation">Découvrir</a>
    ${loggedIn
      ? `<a class="btn btn-primary btn-sm" href="#/tableau-de-bord">Mon espace</a>`
      : `<a class="btn btn-ghost btn-sm" href="#/connexion">Se connecter</a>
         <a class="btn btn-accent btn-sm" href="#/inscription">Commencer mon diagnostic</a>`}
  </nav>
</div></header>`;
  }

  return {
    landing() {
      const logged = !!Store.currentAccount();
      return `
${topbar(logged)}

<section class="hero"><div class="container">
  <h1>Vos projets IA méritent<br>une direction claire.</h1>
  <p class="sub">Identifiez vos opportunités, trouvez les bons accompagnements et pilotez vos projets d'intelligence artificielle depuis un seul espace.</p>
  <div class="hero-cta">
    <a class="btn btn-primary" href="#/orientation">Découvrir Sobre</a>
    <a class="btn btn-outline" href="#${logged ? "/diagnostic" : "/inscription"}">Commencer mon diagnostic</a>
  </div>
</div></section>

<section class="section alt"><div class="container">
  <h2>Trois piliers, un parcours guidé</h2>
  <p class="lead">Sobre est un intermédiaire indépendant qui facilite le parcours des PME, du premier questionnement jusqu'au suivi des résultats.</p>
  <div class="grid cols-3">
    <div class="card">
      <div class="pillar-num">Pilier 01</div>
      <h3>Comprendre et structurer</h3>
      <p class="hint">Présentez votre activité, vos usages actuels de l'IA, vos besoins et vos difficultés, grâce à un questionnaire simple et sans jargon.</p>
    </div>
    <div class="card">
      <div class="pillar-num">Pilier 02</div>
      <h3>Orienter et prioriser</h3>
      <p class="hint">Identifiez vos projets prioritaires et découvrez les dispositifs d'accompagnement, experts, prestataires et formations potentiellement pertinents.</p>
    </div>
    <div class="card">
      <div class="pillar-num">Pilier 03</div>
      <h3>Piloter et suivre</h3>
      <p class="hint">Centralisez vos projets, vos démarches, vos contacts, vos dépenses et les résultats observés, dans un espace unique.</p>
    </div>
  </div>
</div></section>

<section class="section"><div class="container">
  <h2>Les difficultés auxquelles Sobre répond</h2>
  <p class="lead">La plupart des PME rencontrent les mêmes obstacles. Sobre leur propose une méthode simple pour les surmonter.</p>
  <div class="grid cols-2" style="align-items:start">
    <ul class="problems">
      <li><strong>Difficulté à identifier les bons usages de l'IA.</strong> Beaucoup de possibilités, peu de points de repère pour savoir par où commencer.</li>
      <li><strong>Difficulté à prioriser plusieurs projets.</strong> Sans méthode de comparaison, les décisions se font au ressenti.</li>
    </ul>
    <ul class="problems">
      <li><strong>Difficulté à trouver les bons experts et accompagnements.</strong> Le marché de l'accompagnement IA est dense et peu lisible.</li>
      <li><strong>Manque de visibilité sur les coûts et les résultats.</strong> Budgets, dépenses et bénéfices sont rarement suivis au même endroit.</li>
    </ul>
  </div>
</div></section>

<section class="section alt"><div class="container">
  <h2>Comment fonctionne Sobre</h2>
  <p class="lead">Un parcours en trois étapes, conçu pour un dirigeant de PME qui n'est pas expert en intelligence artificielle.</p>
  <div class="grid cols-3">
    <div class="card">
      <div class="kpi"><div class="ico-circle">1</div></div>
      <h3>Répondez au diagnostic</h3>
      <p class="hint">Six questions sur vos objectifs, vos usages actuels, vos freins et votre budget. Vous obtenez une synthèse personnalisée de votre situation.</p>
    </div>
    <div class="card">
      <div class="kpi"><div class="ico-circle">2</div></div>
      <h3>Structurez et comparez vos projets</h3>
      <p class="hint">Décrivez vos projets, notez-les selon leur importance, leur bénéfice attendu, leur coût et leur facilité de mise en œuvre, puis décidez quoi lancer en priorité.</p>
    </div>
    <div class="card">
      <div class="kpi"><div class="ico-circle">3</div></div>
      <h3>Pilotez et suivez vos résultats</h3>
      <p class="hint">Suivez les étapes, les contacts, les rendez-vous, les dépenses et les résultats observés, projet par projet.</p>
    </div>
  </div>
  <div style="text-align:center;margin-top:34px">
    <a class="btn btn-accent" href="#${logged ? "/tableau-de-bord" : "/inscription"}">Créer mon espace entreprise</a>
  </div>
</div></section>

<section class="section"><div class="container">
  <div class="grid cols-3" style="text-align:center">
    <div><div style="font-size:28px;font-weight:800">10 – 250</div><div class="hint">salariés : la cible initiale de Sobre</div></div>
    <div><div style="font-size:28px;font-weight:800">3</div><div class="hint">piliers : Comprendre, Orienter, Piloter</div></div>
    <div><div style="font-size:28px;font-weight:800">1</div><div class="hint">espace unique pour toute votre démarche IA</div></div>
  </div>
</div></section>

<footer class="site"><div class="container">
  <div class="cols">
    <div>
      <div style="font-weight:700;letter-spacing:.14em;color:#fff;font-size:17px;margin-bottom:10px">SOBRE</div>
      <p style="max-width:320px;margin:0">Plateforme d'orientation et de pilotage des projets d'intelligence artificielle des PME. Sobre est un intermédiaire indépendant : la plateforme ne remplace pas les experts techniques, financiers ou juridiques.</p>
    </div>
    <div>
      <a href="#/mentions-legales">Mentions légales</a><br>
      <a href="#/confidentialite">Confidentialité</a>
    </div>
    <div>
      <a href="mailto:contact@sobre.example">Contact : contact@sobre.example</a><br>
      <span>Version bêta — données de démonstration fictives.</span>
    </div>
  </div>
</div></footer>`;
    },

    legalPage(title, bodyHtml, authNotNeeded = true) {
      return `
${topbar(!!Store.currentAccount())}
<div class="container" style="max-width:760px;padding:56px 24px 80px">
  <h1 style="letter-spacing:-.02em">${title}</h1>
  <div style="margin-top:20px;color:var(--ink-soft)">${bodyHtml}</div>
  <p class="notset" style="margin-top:26px">Page fournie à titre indicatif pour la version bêta.</p>
</div>`;
    }
  };
})();
