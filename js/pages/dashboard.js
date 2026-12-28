"use strict";

const DashboardPage = (() => {
  const totals = (projects) => {
    const by = (s) => projects.filter(p => p.status === s).length;
    const budget = projects.reduce((a, p) => a + (Number(p.budget) || 0), 0);
    const planned = projects.reduce((a, p) => a + (p.expenses || []).filter(e => e.type === "prévisionnel").reduce((x, e) => x + (Number(e.amount) || 0), 0), 0);
    const real = projects.reduce((a, p) => a + (p.expenses || []).filter(e => e.type === "réel").reduce((x, e) => x + (Number(e.amount) || 0), 0), 0);
    const outcomes = projects.reduce((a, p) => a + (p.outcomes || []).length, 0);
    const active = ["En cours", "En recherche de prestataire", "À étudier", "À prioriser"].some(s => by(s) > 0);
    return { all: projects.length, idea: by("Idée"), thinking: by("À étudier") + by("À prioriser") + by("Idée"), running: by("En cours"), done: by("Terminé"), budget, planned, real, outcomes, active };
  };

  function nextStep(acc, projects, d) {
    if (!acc.diagnostic || (!acc.diagnostic.done && !acc.diagnostic.inProgress))
      return { text: "Commencez par le diagnostic : six questions pour poser votre situation IA.", cta: "#/diagnostic", label: "Lancer le diagnostic" };
    if (!acc.diagnostic.done && acc.diagnostic.inProgress)
      return { text: "Votre diagnostic est en cours — il ne reste que quelques questions.", cta: "#/diagnostic", label: "Reprendre le diagnostic" };
    if (projects.length === 0)
      return { text: "Ajoutez votre premier projet IA pour commencer à comparer et à prioriser.", cta: "#/mes-projets", label: "Ajouter un projet" };
    if (projects.some(p => ["Idée", "À prioriser"].includes(p.status) && p.scores && Object.values(p.scores).some(v => Number(v) > 0)))
      return { text: "Plusieurs projets comparables : utilisez la vue « Comparer » pour décider lequel lancer en priorité.", cta: "#/mes-projets/comparer", label: "Comparer mes projets" };
    if (projects.some(p => p.status === "En recherche de prestataire"))
      return { text: "Un projet est en recherche de prestataire : consultez la page Orientation pour identifier des catégories d'accompagnement.", cta: "#/orientation", label: "Voir l'orientation" };
    if (projects.some(p => p.status === "En cours" && !(p.outcomes || []).length))
      return { text: "Un projet est en cours sans résultat suivi : définissez un premier indicateur simple à mesurer.", cta: "#/suivi", label: "Suivre mes projets" };
    return { text: "Tout est à jour. Ajoutez une observation ou planifiez un rendez-vous dans le suivi.", cta: "#/suivi", label: "Ouvrir le suivi" };
  }

  return {
    render() {
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const t = totals(projects);
      const d = acc.diagnostic;
      const ns = nextStep(acc, projects, d);
      const demoNotice = acc.demo
        ? `<div class="notice warn" style="margin-bottom:18px"><span>Vous consultez le <strong>compte de démonstration</strong> : entreprise et projets fictifs, conçus pour illustrer le parcours Sobre.</span></div>` : "";

      const recent = [...projects]
        .map(p => ({ p, last: (p.history || []).length ? (p.history[p.history.length - 1].date || p.created || "") : (p.created || "") }))
        .sort((a, b) => (b.last || "").localeCompare(a.last || ""))
        .slice(0, 4);

      const situation = d && d.done
        ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
            <span class="badge idea">Maturité : ${esc(acc.maturity || "—")}</span>
            <span class="badge idea">Budget : ${esc(d.budget || "—")}</span>
            <span class="badge idea">Projets : ${esc(d.hasProjects || "—")}</span>
            ${d.tools && d.tools.length ? `<span class="badge idea">Outils : ${esc(d.tools.join(", "))}</span>` : ""}
          </div>`
        : `<p class="notset" style="margin-top:10px">Diagnostic non complété — votre situation IA apparaîtra ici.</p>`;

      return AppShell("Tableau de bord", `${esc(acc.company)} · ${esc(acc.size)}`, "tableau-de-bord", `
<div class="content"><div class="container page">
  ${demoNotice}
  ${acc.demo ? "" : `<div class="notice" style="margin-bottom:14px"><span><strong>Testeur, gardez-le en tête :</strong> vos données restent dans ce navigateur uniquement et peuvent être perdues si son stockage est vidé ou si vous changez d'appareil. <a href="#/mentions-legales">En savoir plus</a></span></div>`}
  <div class="next-step" style="margin-bottom:18px">
    <div class="ns-ico">➜</div>
    <div style="flex:1;min-width:220px">
      <h3>Votre prochaine étape</h3>
      <p>${esc(ns.text)}</p>
    </div>
    <a class="btn btn-accent" href="${ns.cta}">${esc(ns.label)} →</a>
  </div>
  <div class="grid cols-4">
    <div class="card kpi"><div class="ico-circle">▦</div><div class="num">${t.all}</div><div class="lbl">Projets IA au total</div></div>
    <div class="card kpi"><div class="ico-circle">◌</div><div class="num">${t.thinking}</div><div class="lbl">Projets en réflexion</div></div>
    <div class="card kpi"><div class="ico-circle">➜</div><div class="num">${t.running}</div><div class="lbl">Projets en cours</div></div>
    <div class="card kpi"><div class="ico-circle">✔</div><div class="num">${t.done}</div><div class="lbl">Projets terminés</div></div>
  </div>

  <div class="grid cols-3" style="margin-top:18px">
    <div class="card kpi"><div class="ico-circle">€</div><div class="num">${fmtEUR(t.budget)}</div><div class="lbl">Budget prévisionnel total</div></div>
    <div class="card kpi"><div class="ico-circle">♡</div><div class="num">${fmtEUR(t.real)}</div><div class="lbl">Dépenses réelles renseignées</div></div>
    <div class="card kpi"><div class="ico-circle">◎</div><div class="num">${t.outcomes}</div><div class="lbl">Objectifs et résultats suivis</div></div>
  </div>

  <div class="grid cols-2" style="margin-top:18px;align-items:stretch">
    <div class="card">
      <h3>Bien démarrer avec Sobre</h3>
      <ul class="checklist" style="margin-top:8px">
        <li class="${d && d.done ? "done" : ""}"><span class="tick">✔</span><span>Répondre au diagnostic (6 questions)</span></li>
        <li class="${projects.length ? "done" : ""}"><span class="tick">✔</span><span>Créer un premier projet IA</span></li>
        <li class="${projects.some(p => p.scores && Object.values(p.scores).some(v => v > 0)) ? "done" : ""}"><span class="tick">✔</span><span>Noter vos projets pour les comparer</span></li>
        <li class="${projects.some(p => (p.history || []).length > 1) ? "done" : ""}"><span class="tick">✔</span><span>Suivre l'avancement d'un projet</span></li>
      </ul>
    </div>
    <div class="card">
      <h3>Votre situation IA</h3>
      ${situation}
      <div style="margin-top:12px"><a class="btn btn-outline btn-sm" href="#/diagnostic">${d && d.done ? "Revoir le diagnostic" : "Répondre au diagnostic"}</a></div>
    </div>
  </div>

  <div class="card" style="margin-top:18px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <h3 style="margin:0">Projets récents</h3>
      <a class="btn btn-outline btn-sm" href="#/mes-projets">Tous mes projets</a>
    </div>
    <div style="margin-top:12px">
          ${!recent.length
            ? UI.empty({ icon: "▦", title: "Aucun projet pour le moment", text: "Créez votre premier projet IA pour commencer à structurer votre démarche.", actionHtml: `<a class="btn btn-accent btn-sm" href="#/mes-projets">Ajouter un projet</a>` })
            : `<table class="tbl"><thead><tr><th>Projet</th><th>Statut</th><th>Priorité</th><th>Budget</th><th></th></tr></thead><tbody>
                ${recent.map(({ p }) => `<tr>
                  <td data-label="Projet"><strong>${esc(p.name)}</strong><div class="hint">${esc(p.service || "")}</div></td>
                  <td data-label="Statut">${UI.badge(p.status)}</td>
                  <td data-label="Priorité">${UI.priorityMark(p.priority)}</td>
                  <td data-label="Budget">${fmtEUR(p.budget)}</td>
                  <td data-label=""><a class="btn btn-ghost btn-sm" href="#/suivi/${p.id}">Suivre →</a></td>
                </tr>`).join("")}
              </tbody></table>`}
    </div>
  </div>
</div></div>`);
    }
  };
})();
