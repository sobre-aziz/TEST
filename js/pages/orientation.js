"use strict";

const OrientationPage = (() => {
  /* Données fictives, signalées comme exemples — la plateforme ne référence pas de vraies offres dans cette bêta. */
  const CATALOG = [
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

  const DISCLAIMER = "Les dispositifs et conditions présentés doivent être vérifiés auprès des organismes concernés. Sobre ne garantit pas l'éligibilité aux aides.";
  const FICTION = "Les fiches ci-dessous sont des exemples fictifs fournis pour la bêta : elles illustrent le type d'accompagnement à rechercher. Elles ne référencent pas de prestataires réels.";

  return {
    render(catIndex) {
      const acc = Store.currentAccount();
      const isLogged = !!acc;
      const cards = (cat, ci) => cat.items.map((it, ii) => `
        <div class="card">
          <h3>${esc(it.name)}</h3>
          <p class="hint" style="margin:4px 0 10px">${esc(it.description)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <span class="badge idea">${esc(it.type)}</span>
            <span class="badge idea">Exemple fictif</span>
          </div>
          <button class="btn btn-outline btn-sm" data-detail="${ci}:${ii}">Voir la fiche</button>
        </div>`).join("");

      const authZone = isLogged ? `
        <div class="notice" style="margin-bottom:18px"><span><strong>Conseil :</strong> notez dans le suivi de vos projets les contacts et rendez-vous issus de vos recherches d'accompagnement. <a href="#/suivi">Ouvrir le suivi →</a></span></div>` : "";

      const body = `
<div class="container" style="max-width:1120px;padding:48px 24px 72px">
  <h1 style="letter-spacing:-.02em;font-size:32px;margin:0 0 8px">Orientation et accompagnement</h1>
  <p style="color:var(--ink-soft);max-width:680px;margin:0 0 18px">Découvrez les grandes familles d'accompagnement possibles pour vos projets IA : conseil, expertise, formation, dispositifs publics et solutions technologiques.</p>
  ${authZone}
  <div class="notice warn" style="margin-bottom:18px"><span>${esc(FICTION)}</span></div>
  ${CATALOG.map((cat, ci) => `
    <section style="margin-top:34px">
      <h2 style="font-size:21px;margin:0 0 4px">${esc(cat.category)}</h2>
      <div class="grid cols-2" style="margin-top:14px">${cards(cat, ci)}</div>
    </section>`).join("")}
  <div class="notice warn" style="margin-top:34px"><span>${esc(DISCLAIMER)}</span></div>
  ${isLogged ? "" : `<div style="text-align:center;margin-top:30px"><a class="btn btn-accent" href="#/inscription">Créer mon espace entreprise</a></div>`}
</div>`;

      if (!isLogged) {
        return `<header class="topbar"><div class="container inner">
          <a href="#/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)">
            <span style="width:32px;height:32px;border-radius:9px;background:var(--ink);color:#fff;font-weight:800;display:inline-flex;align-items:center;justify-content:center;font-size:15px">S</span>
            <span style="font-weight:700;letter-spacing:.14em;font-size:17px">SOBRE</span></a>
          <nav style="display:flex;gap:10px;align-items:center">
            <a class="btn btn-ghost btn-sm" href="#/connexion">Se connecter</a>
            <a class="btn btn-accent btn-sm" href="#/inscription">Créer mon espace</a></nav>
        </div></header>${body}`;
      }
      return AppShell("Orientation et accompagnement", "Explorer les familles d'accompagnement", "orientation", `<div class="content"><div class="page">${""}</div></div>`).replace("<!--CONTENT-->", body);
    },

    after() {
      document.querySelectorAll("[data-detail]").forEach(btn => {
        btn.onclick = () => {
          const [ci, ii] = btn.dataset.detail.split(":").map(Number);
          const cat = CATALOG[ci];
          const it = cat.items[ii];
          const row = (label, val) => `<div style="margin-bottom:12px"><div class="hint" style="margin-bottom:2px">${label}</div><div>${val || "—"}</div></div>`;
          const back = UI.modal(`
            <h2>${esc(it.name)}</h2>
            <span class="badge idea" style="margin-bottom:14px;display:inline-block">${esc(cat.category)} — exemple fictif</span>
            ${row("Description", esc(it.description))}
            ${row("Type d'accompagnement", esc(it.type))}
            ${row("Public concerné", esc(it.audience))}
            ${row("Conditions connues", esc(it.conditions))}
            ${it.link ? row("Lien externe", `<a href="${esc(it.link)}" target="_blank" rel="noopener">${esc(it.link)}</a>`) : ""}
            <div class="notice warn" style="margin-top:14px"><span>${esc(DISCLAIMER)}</span></div>
            <div style="display:flex;justify-content:flex-end;margin-top:18px">
              <button class="btn btn-primary" data-mclose>Fermer</button>
            </div>`, { maxWidth: 620 });
          back.querySelector("[data-mclose]").onclick = () => back.remove();
        };
      });
    }
  };
})();
