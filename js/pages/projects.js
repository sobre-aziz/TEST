"use strict";

const ProjectsPage = (() => {
  const { services: SERVICES, priorities: PRIORITIES } = CONFIG;

  const blank = () => ({
    id: Store.uid(), name: "", description: "", problem: "", goal: "", service: "",
    budget: "", provider: "", launchDate: "", priority: "Moyenne", status: "Idée",
    scores: { strategic: 0, benefit: 0, cost: 0, ease: 0 },
    history: [], notes: [], contacts: [], meetings: [], expenses: [], outcomes: [], created: new Date().toISOString().slice(0, 10)
  });

  function formFields(p) {
    const opts = (arr, cur) => arr.map(v => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(v)}</option>`).join("");
    return `
<div class="form-grid">
  <div class="field full"><label>Nom du projet *</label><input name="name" required value="${esc(p.name)}" placeholder="Ex. : Traitement automatisé des factures"></div>
  <div class="field full"><label>Description</label><textarea name="description" placeholder="Décrivez brièvement le projet">${esc(p.description)}</textarea></div>
  <div class="field full"><label>Problème à résoudre</label><textarea name="problem" placeholder="Quelle difficulté concrète ce projet adresse-t-il ?">${esc(p.problem)}</textarea></div>
  <div class="field full"><label>Objectif recherché</label><input name="goal" value="${esc(p.goal)}" placeholder="Ex. : réduire de 70 % le temps de traitement"></div>
  <div class="field"><label>Service concerné</label><select name="service"><option value="">— Choisir —</option>${opts(SERVICES, p.service)}</select></div>
  <div class="field"><label>Budget estimé (€)</label><input name="budget" type="number" min="0" step="500" value="${esc(p.budget)}"></div>
  <div class="field"><label>Prestataire éventuel</label><input name="provider" value="${esc(p.provider)}" placeholder="Nom ou « en recherche »"></div>
  <div class="field"><label>Date de lancement envisagée</label><input name="launchDate" type="date" value="${esc(p.launchDate || "")}"></div>
  <div class="field"><label>Niveau de priorité</label><select name="priority">${opts(PRIORITIES, p.priority)}</select></div>
  <div class="field"><label>Statut</label><select name="status">${opts(STATUS_LIST, p.status)}</select></div>
</div>`;
  }

  function projectModal(p, isEdit) {
    const back = UI.modal(`
<h2>${isEdit ? "Modifier le projet" : "Nouveau projet IA"}</h2>
<form id="project-form">${formFields(p)}
  <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
    <button type="button" class="btn btn-ghost" data-close>Annuler</button>
    <button type="submit" class="btn btn-accent">${isEdit ? "Enregistrer" : "Créer le projet"}</button>
  </div>
</form>`);
    back.querySelector("[data-close]").onclick = () => back.remove();
    back.querySelector("#project-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      if (!f.elements.name.value.trim()) { f.elements.name.classList.add("invalid"); UI.toast("Le nom du projet est obligatoire.", "error"); return; }
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const data = {
        name: f.elements.name.value.trim(), description: f.elements.description.value.trim(), problem: f.elements.problem.value.trim(),
        goal: f.elements.goal.value.trim(), service: f.elements.service.value, budget: f.elements.budget.value === "" ? "" : Number(f.elements.budget.value),
        provider: f.elements.provider.value.trim(), launchDate: f.elements.launchDate.value,
        priority: f.elements.priority.value, status: f.elements.status.value
      };
      if (isEdit) {
        const i = projects.findIndex(x => x.id === p.id);
        const oldStatus = projects[i].status;
        projects[i] = { ...projects[i], ...data };
        if (oldStatus !== data.status) projects[i].history = [...(projects[i].history || []), { date: today(), text: `Statut changé : « ${oldStatus} » → « ${data.status} ».` }];
        back.remove();
        UI.toast("Projet mis à jour.");
      } else {
        const np = { ...blank(), ...data };
        np.history = [{ date: today(), text: "Projet créé." }];
        projects.push(np);
        back.remove();
        UI.toast("Projet créé.");
      }
      Store.saveProjects(acc.id, projects);
      Router.refresh();
    });
  }

  const today = () => new Date().toISOString().slice(0, 10);

  function scoresModal(p) {
    const crit = [
      ["strategic", "Importance stratégique", "À quel point ce projet compte pour votre entreprise ?"],
      ["benefit", "Bénéfice attendu", "Quel gain attendez-vous (temps, qualité, chiffre d'affaires) ?"],
      ["cost", "Coût estimé", "Plus la note est haute, plus le projet est économiquement accessible."],
      ["ease", "Facilité de mise en œuvre", "Simple à déployer avec vos moyens actuels ?"]
    ];
    const back = UI.modal(`
<h2>Priorisation : ${esc(p.name)}</h2>
<p class="hint" style="margin:0 0 18px">Attribuez une note de 1 à 5 à chaque critère. Cette notation est une aide à la décision simple : elle ne calcule pas une rentabilité réelle sans données suffisantes.</p>
<form id="scores-form">
  ${crit.map(([k, label, help]) => `
    <div class="field">
      <label>${label}</label>
      <div style="display:flex;gap:6px">
        ${[1, 2, 3, 4, 5].map(v => `<label class="choice ${String(p.scores?.[k] || 0) === String(v) ? "selected" : ""}" style="flex:1;justify-content:center;padding:9px 6px">
          <input type="radio" name="${k}" value="${v}" ${String(p.scores?.[k] || 0) === String(v) ? "checked" : ""}> ${v}
        </label>`).join("")}
      </div>
      <span class="hint">${help}</span>
    </div>`).join("")}
  <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:6px">
    <button type="button" class="btn btn-ghost" data-close>Annuler</button>
    <button type="submit" class="btn btn-accent">Enregistrer</button>
  </div>
</form>`);
    back.querySelectorAll('input[type="radio"]').forEach(r => r.addEventListener("change", () => {
      r.closest(".field").querySelectorAll(".choice").forEach(c => c.classList.remove("selected"));
      r.closest(".choice").classList.add("selected");
    }));
    back.querySelector("[data-close]").onclick = () => back.remove();
    back.querySelector("#scores-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const i = projects.findIndex(x => x.id === p.id);
      const scores = {};
      ["strategic", "benefit", "cost", "ease"].forEach(k => {
        scores[k] = Number(e.target.elements[k].value) || 0;
      });
      projects[i].scores = scores;
      Store.saveProjects(acc.id, projects);
      back.remove();
      UI.toast("Critères de priorisation enregistrés.");
      Router.refresh();
    });
  }

  let filter = { q: "", status: "" };

  function listView(projects) {
    const filtered = projects.filter(p =>
      (!filter.status || p.status === filter.status) &&
      (!filter.q || (p.name + " " + (p.service || "") + " " + (p.description || "")).toLowerCase().includes(filter.q.toLowerCase()))
    );
    const listHtml = !filtered.length
      ? (projects.length
        ? UI.empty({ icon: "⌕", title: "Aucun projet ne correspond", text: "Modifiez votre recherche ou vos filtres.", actionHtml: `<button class="btn btn-outline btn-sm" id="reset-filters">Réinitialiser les filtres</button>` })
        : UI.empty({ icon: "▦", title: "Aucun projet pour le moment", text: "Créez votre premier projet IA : un nom, un problème à résoudre et un objectif suffisent pour commencer.", actionHtml: `<button class="btn btn-accent" id="btn-new">Ajouter un projet</button>` }))
      : `<table class="tbl"><thead><tr><th>Projet</th><th>Statut</th><th>Priorité</th><th>Budget</th><th>Score</th><th style="text-align:right">Actions</th></tr></thead><tbody>
        ${filtered.map(p => `<tr>
          <td data-label="Projet"><strong>${esc(p.name)}</strong><div class="hint">${esc(p.service || "—")}</div></td>
          <td data-label="Statut">${UI.badge(p.status)}</td>
          <td data-label="Priorité">${UI.priorityMark(p.priority)}</td>
          <td data-label="Budget">${fmtEUR(p.budget)}</td>
          <td data-label="Score">${UI.priorityScore(p) ? `<strong>${UI.priorityScore(p)}</strong><span class="hint">/5</span>` : `<span class="notset">—</span>`}</td>
          <td data-label="Actions" style="text-align:right;white-space:nowrap">
            <button class="btn btn-ghost btn-sm" data-score="${p.id}">Prioriser</button>
            <button class="btn btn-ghost btn-sm" data-edit="${p.id}">Modifier</button>
            <button class="btn btn-danger btn-sm" data-del="${p.id}">Supprimer</button>
          </td></tr>`).join("")}
      </tbody></table>`;

    return `
<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px">
  <div style="display:flex;gap:10px;flex-wrap:wrap">
    <input id="search" placeholder="Rechercher un projet…" value="${esc(filter.q)}" style="max-width:280px" aria-label="Rechercher un projet">
    <select id="f-status" style="max-width:250px" aria-label="Filtrer par statut">
      <option value="">Tous les statuts</option>
      ${STATUS_LIST.map(s => `<option value="${esc(s)}" ${filter.status === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
    </select>
  </div>
  <div style="display:flex;gap:8px;align-items:center">
    <button class="btn btn-ghost btn-sm" id="help-status">Que signifient les statuts ?</button>
    <button class="btn btn-accent" id="btn-new">+ Nouveau projet</button>
  </div>
</div>
<div class="notice" style="margin-bottom:16px"><span>La colonne « Score » est une moyenne simple de vos notes (importance, bénéfice, coût, facilité). Elle ne constitue pas un calcul de rentabilité.</span></div>
<div class="card">${listHtml}</div>`;
  }

  function compareView(projects) {
    const rows = [
      ["strategic", "Importance stratégique"],
      ["benefit", "Bénéfice attendu"],
      ["cost", "Coût estimé (accessibilité)"],
      ["ease", "Facilité de mise en œuvre"]
    ];
    const scored = projects.filter(p => p.scores && Object.values(p.scores).some(v => Number(v) > 0));
    const sorted = [...scored].sort((a, b) => (Number(UI.priorityScore(b)) || 0) - (Number(UI.priorityScore(a)) || 0));
    const cell = (v) => v ? "●".repeat(Number(v)) + "<span class='hint'>" + "○".repeat(5 - Number(v)) + "</span>" : "<span class='notset'>—</span>";

    return `
<div class="notice" style="margin-bottom:16px"><span>Cette vue compare uniquement les projets que vous avez notés (bouton « Prioriser »). Le score est indicatif : à vous d'arbitrer en connaissance de cause.</span></div>
${!scored.length
  ? UI.empty({ icon: "⚖", title: "Aucun projet noté", text: "Notez au moins deux projets (importance, bénéfice, coût, facilité) pour les comparer ici.", actionHtml: `<button class="btn btn-outline btn-sm" data-view="liste">Retour à la liste</button>` })
  : `<div class="card" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Critère</th>${sorted.map(p => `<th>${esc(p.name)}<div>${UI.badge(p.status)}</div></th>`).join("")}</tr></thead><tbody>
    ${rows.map(([k, label]) => `<tr><td style="font-weight:600">${label}</td>${sorted.map(p => `<td>${cell(p.scores[k])}</td>`).join("")}</tr>`).join("")}
    <tr><td style="font-weight:700">Score moyen (sur 5)</td>${sorted.map(p => `<td><strong>${UI.priorityScore(p)}</strong></td>`).join("")}</tr>
    <tr><td style="font-weight:600">Budget estimé</td>${sorted.map(p => `<td>${fmtEUR(p.budget)}</td>`).join("")}</tr>
    <tr><td style="font-weight:600">Lancement envisagé</td>${sorted.map(p => `<td>${fmtDate(p.launchDate)}</td>`).join("")}</tr>
  </tbody></table>
  ${sorted.length > 1 ? `<p class="hint" style="margin:14px 0 0">À ce stade de vos notes, <strong>${esc(sorted[0].name)}</strong> arrive en tête de votre comparaison. Vérifiez que ce résultat correspond à votre intuition avant de décider.</p>` : ""}
</div>`}`;
  }

  return {
    render(view) {
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const inner = view === "comparer" ? compareView(projects) : listView(projects);
      const tabs = `
<div style="display:flex;gap:6px;margin-bottom:16px">
  <a class="btn btn-sm ${view === "comparer" ? "btn-outline" : "btn-primary"}" href="#/mes-projets">Mes projets</a>
  <a class="btn btn-sm ${view === "comparer" ? "btn-primary" : "btn-outline"}" href="#/mes-projets/comparer">⚖ Comparer mes projets</a>
</div>`;
      return AppShell("Mes projets IA", `${projects.length} projet${projects.length > 1 ? "s" : ""} · ${esc(acc.company)}`, "mes-projets", `
<div class="content"><div class="container page">${tabs}${inner}
<div style="margin-top:18px"><a class="btn btn-outline btn-sm" href="#/orientation">Trouver un accompagnement →</a></div>
</div></div>`, view === "comparer" ? { breadcrumb: [{ label: "Mes projets", href: "#/mes-projets" }, { label: "Comparaison" }] } : undefined);
    },

    after(view) {
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const byId = (id) => projects.find(p => p.id === id);

      const bindNew = () => { const b = document.getElementById("btn-new"); if (b) b.onclick = () => projectModal(blank(), false); };
      bindNew();
      const helpBtn = document.getElementById("help-status");
      if (helpBtn) helpBtn.onclick = () => {
        const explanations = [
          ["Idée", "Une piste repérée, pas encore examinée. Rien d'engagé."],
          ["À étudier", "Vous regardez de près ce que cela donnerait : problème, objectif, ordre de grandeur du budget."],
          ["À prioriser", "Le projet est décrit : comparez-le aux autres (bouton « Prioriser ») pour décider s'il passe avant."],
          ["En recherche de prestataire", "La décision est prise : vous cherchez avec qui le réaliser."],
          ["En cours", "Le projet est lancé et suivi (étapes, dépenses, résultats)."],
          ["Terminé", "Le projet est achevé : mesurez les résultats observés avant de passer au suivant."],
          ["Abandonné", "Le projet a été écarté — c'est une bonne décision documentée, pas un échec."]
        ];
        const back = UI.modal(`
          <h2>Le parcours d'un projet</h2>
          <p class="hint" style="margin:0 0 14px">Un projet avance naturellement de gauche à droite. Vous pouvez changer le statut à tout moment.</p>
          ${explanations.map(([st, txt]) => `<div style="display:flex;gap:12px;align-items:baseline;margin-bottom:12px">
            ${UI.badge(st)} <div style="font-size:14px;color:var(--ink-soft)">${esc(txt)}</div>
          </div>`).join("")}
          <div style="display:flex;justify-content:flex-end;margin-top:14px">
            <button class="btn btn-primary" data-mclose>Fermer</button>
          </div>`, { maxWidth: 600 });
        back.querySelector("[data-mclose]").onclick = () => back.remove();
      };
      const reset = document.getElementById("reset-filters");
      if (reset) reset.onclick = () => { filter = { q: "", status: "" }; Router.refresh(); };

      const search = document.getElementById("search");
      if (search) search.addEventListener("input", (e) => {
        filter.q = e.target.value;
        const tbody = document.querySelector(".card table");
        const pos = e.target.selectionStart;
        Router.refresh();
        const s2 = document.getElementById("search");
        if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); }
      });
      const fStatus = document.getElementById("f-status");
      if (fStatus) fStatus.addEventListener("change", (e) => { filter.status = e.target.value; Router.refresh(); });

      document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => projectModal(byId(b.dataset.edit), true));
      document.querySelectorAll("[data-score]").forEach(b => b.onclick = () => scoresModal(byId(b.dataset.score)));
      document.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
        const p = byId(b.dataset.del);
        if (!await UI.confirm(`Supprimer définitivement le projet « ${p.name} » et tout son suivi ?`)) return;
        Store.saveProjects(acc.id, Store.projects(acc.id).filter(x => x.id !== p.id));
        UI.toast("Projet supprimé.");
        Router.refresh();
      });
      document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => Router.go("/mes-projets"));
    }
  };
})();
