"use strict";

const FollowupPage = (() => {
  const today = () => new Date().toISOString().slice(0, 10);

  function itemEditor(title, fields, onSubmit, initial = {}) {
    const back = UI.modal(`
<h2>${esc(title)}</h2>
<form id="item-form">
  ${fields}
  <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
    <button type="button" class="btn btn-ghost" data-close>Annuler</button>
    <button type="submit" class="btn btn-accent">Enregistrer</button>
  </div>
</form>`, { maxWidth: 560 });
    back.querySelector("[data-close]").onclick = () => back.remove();
    back.querySelector("#item-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      if (onSubmit(f, back)) return;
    });
    return back;
  }

  const updateProject = (acc, id, fn) => {
    const projects = Store.projects(acc.id);
    const i = projects.findIndex(p => p.id === id);
    fn(projects[i]);
    Store.saveProjects(acc.id, projects);
  };

  const listItem = (arr, renderFn, delKey, extra = "") => !arr || !arr.length
    ? `<p class="notset">Aucun élément renseigné.</p>`
    : `<ul style="list-style:none;padding:0;margin:0">${arr.map((x, idx) => `
        <li style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start">
          <div style="min-width:0">${renderFn(x)}</div>
          <button class="btn btn-danger btn-sm" data-del="${delKey}:${idx}">Retirer</button>
        </li>`).join("")}</ul>${extra}`;

  return {
    list() {
      const acc = Store.currentAccount();
      const projects = Store.projects(acc.id);
      const active = projects.filter(p => !["Terminé", "Abandonné"].includes(p.status));
      const done = projects.filter(p => p.status === "Terminé");

      const vizBar = (label, n, color, max) => `
        <div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:4px"><span>${label}</span><strong>${n}</strong></div>
          <div class="bar"><i style="width:${max ? (n / max * 100) : 0}%;background:${color}"></i></div>
        </div>`;
      const max = Math.max(1, ...STATUS_LIST.map(s => projects.filter(p => p.status === s).length));
      const real = projects.reduce((a, p) => a + (p.expenses || []).filter(e => e.type === "réel").reduce((x, e) => x + (Number(e.amount) || 0), 0), 0);
      const planned = projects.reduce((a, p) => a + (p.expenses || []).filter(e => e.type === "prévisionnel").reduce((x, e) => x + (Number(e.amount) || 0), 0), 0);

      const detailRow = (p) => {
        const n = (p.outcomes || []).length;
        return `<tr>
        <td data-label="Projet"><strong>${esc(p.name)}</strong></td>
        <td data-label="Statut">${UI.badge(p.status)}</td>
        <td data-label="Historique">${(p.history || []).length} étape${(p.history || []).length > 1 ? "s" : ""}</td>
        <td data-label="Objectifs">${(p.outcomes || []).filter(o => o.achieved).length} / ${n} objectif${n > 1 ? "s" : ""}</td>
        <td data-label=""><a class="btn btn-ghost btn-sm" href="#/suivi/${p.id}">Ouvrir →</a></td></tr>`;
      };

      return AppShell("Suivi et pilotage", "Évolution, dépenses et résultats par projet", "suivi", `
<div class="content"><div class="container page">
${!projects.length
  ? UI.empty({ icon: "◎", title: "Rien à suivre pour le moment", text: "Le suivi s'active dès que vous créez votre premier projet IA.", actionHtml: `<a class="btn btn-accent btn-sm" href="#/mes-projets">Ajouter un projet</a>` })
  : `
<div class="grid cols-2" style="align-items:stretch">
  <div class="card">
    <h3>Vue d'ensemble de vos projets</h3>
    ${vizBar("Idée", projects.filter(p => p.status === "Idée").length, "var(--ink-muted)", max)}
    ${vizBar("Étude / priorisation / recherche", projects.filter(p => ["À étudier", "À prioriser", "En recherche de prestataire"].includes(p.status)).length, "#3D5A80", max)}
    ${vizBar("En cours", projects.filter(p => p.status === "En cours").length, "var(--accent-strong)", max)}
    ${vizBar("Terminés", done.length, "#3E7A4E", max)}
    ${vizBar("Abandonnés", projects.filter(p => p.status === "Abandonné").length, "var(--danger)", max)}
  </div>
  <div class="card">
    <h3>Dépenses suivies</h3>
    <p style="margin:4px 0 10px"><strong style="font-size:24px">${fmtEUR(real)}</strong> <span class="hint">dépenses réelles renseignées</span></p>
    <div class="bar"><i style="width:${planned ? Math.min(100, real / planned * 100) : 0}%"></i></div>
    <p class="hint" style="margin-top:8px">Sur ${fmtEUR(planned)} de dépenses prévisionnelles (${planned ? Math.round(real / planned * 100) : 0} % engagés).</p>
    <p class="hint" style="margin-top:12px">Indicateur de suivi simple — ce n'est pas un calcul de rentabilité des projets.</p>
  </div>
</div>

<div class="card" style="margin-top:18px">
  <h3>Projets actifs</h3>
  <table class="tbl"><thead><tr><th>Projet</th><th>Statut</th><th>Historique</th><th>Objectifs</th><th></th></tr></thead>
  <tbody>${active.map(detailRow).join("")}</tbody></table>
  ${done.length ? `<h3 style="margin-top:18px">Projets terminés</h3><table class="tbl"><tbody>${done.map(detailRow).join("")}</tbody></table>` : ""}
</div>`}
</div></div>`);
    },

    detail(projectId) {
      const acc = Store.currentAccount();
      const p = Store.project(acc.id, projectId);
      if (!p) return FollowupPage.list();

      const realSum = (p.expenses || []).filter(e => e.type === "réel").reduce((a, e) => a + (Number(e.amount) || 0), 0);
      const plannedSum = (p.expenses || []).filter(e => e.type === "prévisionnel").reduce((a, e) => a + (Number(e.amount) || 0), 0);

      return AppShell(`Suivi : ${p.name}`, `${esc(p.service || "Service non précisé")}`, "suivi", `
<div class="content"><div class="container page">
<a class="btn btn-ghost btn-sm" href="#/suivi" style="margin-bottom:14px">← Tous les projets suivis</a>

<div class="grid cols-3">
  <div class="card kpi"><div class="lbl">Statut actuel</div><div style="margin:6px 0">${UI.badge(p.status)}</div>
    <select id="status-change" style="margin-top:8px">${STATUS_LIST.map(s => `<option ${s === p.status ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
  <div class="card kpi"><div class="lbl">Budget estimé vs dépenses</div>
    <div class="num">${fmtEUR(p.budget)}</div><div class="hint">Prévisionnel suivi : ${fmtEUR(plannedSum)} · Réel renseigné : <strong>${fmtEUR(realSum)}</strong></div></div>
  <div class="card kpi"><div class="lbl">Objectifs suivis</div>
    <div class="num">${(p.outcomes || []).filter(o => o.achieved).length}/${(p.outcomes || []).length || 0}</div>
    <div class="hint">objectifs marqués comme atteints</div></div>
</div>

<div class="grid cols-2" style="margin-top:18px;align-items:start">
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Historique des étapes</h3>
      <button class="btn btn-outline btn-sm" id="add-history">+ Étape</button></div>
    ${listItem(p.history, x => `<div class="t-date">${fmtDate(x.date)}</div><div class="t-txt">${esc(x.text)}</div>`, "history")}
  </div>
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Observations / notes</h3>
      <button class="btn btn-outline btn-sm" id="add-note">+ Note</button></div>
    ${listItem(p.notes, x => `<div class="t-date">${fmtDate(x.date)}</div><div class="t-txt">${esc(x.text)}</div>`, "notes")}
  </div>
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Contacts</h3>
      <button class="btn btn-outline btn-sm" id="add-contact">+ Contact</button></div>
    ${listItem(p.contacts, x => `<strong>${esc(x.name)}</strong> <span class="hint">${esc(x.role || "")}</span><div class="hint">${esc(x.detail || "")}</div>`, "contacts")}
  </div>
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Rendez-vous</h3>
      <button class="btn btn-outline btn-sm" id="add-meeting">+ Rendez-vous</button></div>
    ${listItem(p.meetings, x => `<strong>${esc(x.label)}</strong> <span class="hint">· ${fmtDate(x.date)}</span><div class="hint">${esc(x.note || "")}</div>`, "meetings")}
  </div>
</div>

<div class="grid cols-2" style="margin-top:18px;align-items:start">
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Dépenses</h3>
      <button class="btn btn-outline btn-sm" id="add-expense">+ Dépense</button></div>
    ${listItem(p.expenses, x => `<strong>${esc(x.label)}</strong> <span class="badge ${x.type === "réel" ? "progress" : "idea"}" style="margin-left:6px">${esc(x.type)}</span><div>${fmtEUR(x.amount)}</div>`, "expenses")}
    <div class="bar" style="margin-top:12px"><i style="width:${plannedSum ? Math.min(100, realSum / plannedSum * 100) : 0}%"></i></div>
    <p class="hint" style="margin-top:6px">${fmtEUR(realSum)} engagés sur ${fmtEUR(plannedSum)} prévus.</p>
  </div>
  <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Résultats observés & objectifs</h3>
      <button class="btn btn-outline btn-sm" id="add-outcome">+ Objectif / résultat</button></div>
    ${listItem(p.outcomes, x => `<strong>${esc(x.label)}</strong><div class="hint">Cible : ${esc(x.target || "—")} · Observé : ${esc(x.observed || "—")}</div>${x.achieved ? '<span class="badge done" style="margin-top:4px">Atteint</span>' : '<span class="badge idea" style="margin-top:4px">Non atteint / en cours</span>'}`, "outcomes",
      `<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" id="toggle-outcomes">Basculer atteints / non atteints</button></div>`)}
  </div>
</div>
</div></div>`, { breadcrumb: [{ label: "Suivi et pilotage", href: "#/suivi" }, { label: p.name }] });
    },

    bindDetailButtons(acc, id) {
      const add = (key, btnId, title, fields, appendFn) => {
        const b = document.getElementById(btnId);
        if (!b) return;
        b.onclick = () => itemEditor(title, fields, (f, back) => {
          const val = appendFn(f);
          if (!val) return true;
          updateProject(acc, id, (pr) => { pr[key] = [...(pr[key] || []), val]; });
          back.remove();
          UI.toast("Élément ajouté au suivi.");
          Router.refresh();
        });
      };

      const textModal = (key, btnId, title, placeholder) => add(key, btnId, title,
        `<div class="field"><label>Date</label><input name="date" type="date" value="${today()}"></div>
         <div class="field"><label>Texte</label><textarea name="text" required placeholder="${placeholder}"></textarea></div>`,
        f => f.elements.text.value.trim() ? { date: f.elements.date.value, text: f.elements.text.value.trim() } : null);

      textModal("history", "add-history", "Nouvelle étape", "Ex. : premier contact avec un prestataire");
      textModal("notes", "add-note", "Nouvelle observation", "Ce que vous avez appris, décidé ou remarqué");

      add("contacts", "add-contact", "Nouveau contact", `
        <div class="field"><label>Nom / organisation</label><input name="name" required></div>
        <div class="field"><label>Rôle</label><input name="role"></div>
        <div class="field"><label>Détail (e-mail, téléphone…)</label><input name="detail"></div>`,
        f => f.elements.name.value.trim() ? { name: f.elements.name.value.trim(), role: f.elements.role.value.trim(), detail: f.elements.detail.value.trim() } : null);

      add("meetings", "add-meeting", "Nouveau rendez-vous", `
        <div class="field"><label>Date</label><input name="date" type="date" value="${today()}"></div>
        <div class="field"><label>Intitulé</label><input name="label" required placeholder="Ex. : point de cadrage"></div>
        <div class="field"><label>Note</label><input name="note"></div>`,
        f => f.elements.label.value.trim() ? { date: f.elements.date.value, label: f.elements.label.value.trim(), note: f.elements.note.value.trim() } : null);

      add("expenses", "add-expense", "Nouvelle dépense", `
        <div class="field"><label>Intitulé</label><input name="label" required placeholder="Ex. : acompte prestataire"></div>
        <div class="field"><label>Type</label><select name="type"><option value="prévisionnel">Prévisionnelle</option><option value="réel">Réelle (engagée)</option></select></div>
        <div class="field"><label>Montant (€)</label><input name="amount" type="number" min="0" required></div>`,
        f => f.elements.amount.value ? { label: f.elements.label.value.trim(), type: f.elements.type.value, amount: Number(f.elements.amount.value) } : null);

      add("outcomes", "add-outcome", "Nouvel objectif / résultat", `
        <div class="field"><label>Indicateur</label><input name="label" required placeholder="Ex. : temps de traitement d'une facture"></div>
        <div class="field"><label>Cible visée</label><input name="target" placeholder="Ex. : -70 %"></div>
        <div class="field"><label>Résultat observé</label><input name="observed" placeholder="Laisser vide si non mesuré"></div>`,
        f => { return f.elements.label.value.trim() ? { label: f.elements.label.value.trim(), target: f.elements.target.value.trim(), observed: f.elements.observed.value.trim(), achieved: false } : null; });

      const sc = document.getElementById("status-change");
      if (sc) {
        sc.value = Store.project(acc.id, id).status;
        sc.addEventListener("change", () => {
          const oldStatus = Store.project(acc.id, id).status;
          updateProject(acc, id, (pr) => {
            pr.status = sc.value;
            pr.history = [...(pr.history || []), { date: today(), text: `Statut changé : « ${oldStatus} » → « ${sc.value} ».` }];
          });
          UI.toast(`Statut mis à jour : « ${sc.value} ».`);
          Router.refresh();
        });
      }

      document.querySelectorAll("[data-del]").forEach(btn => {
        const [key, idx] = btn.dataset.del.split(":");
        btn.onclick = () => {
          updateProject(acc, id, (pr) => { pr[key] = pr[key].filter((_, i) => Number(i) !== Number(idx)); });
          UI.toast("Élément retiré.");
          Router.refresh();
        };
      });

      const tog = document.getElementById("toggle-outcomes");
      if (tog) tog.onclick = () => updateProject(acc, id, (pr) => {
        pr.outcomes = (pr.outcomes || []).map(o => ({ ...o, achieved: !o.achieved }));
        UI.toast("Objectifs mis à jour.");
        Router.refresh();
      });
    }
  };
})();
