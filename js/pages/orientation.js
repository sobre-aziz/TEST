"use strict";

const OrientationPage = (() => {
  /* Statut effectif d'un dispositif selon la date : après `expireLe`, la fiche
     affiche « Conditions 2027 à confirmer » — plus jamais « Ouvert » ni « 0 € ». */
  const effDevice = (d, now = new Date()) => {
    if (!d || !d.expireLe) return d;
    const expired = now.getTime() > new Date(d.expireLe + "T23:59:59").getTime();
    return expired
      ? { ...d, statut: "Conditions 2027 à confirmer", resteACharge: "Conditions 2027 à confirmer", verified: false }
      : d;
  };
  if (typeof window !== "undefined") window.SobreTestEffDevice = effDevice;  const CATALOG = ORIENTATION_CATALOG;
  const DISCLAIMER = ORIENTATION_DISCLAIMER;
  const FICTION = ORIENTATION_FICTION;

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

      const deviceCard = (d, di) => `
        <div class="card" ${d.verified ? 'style="border-top:3px solid var(--accent-strong)"' : 'style="border-top:3px solid #E0C97F"'}>
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
            <h3 style="margin-right:8px">${esc(d.name)}</h3>
            <span class="badge ${d.verified ? "progress" : "idea"}" style="flex-shrink:0">${d.verified ? "Vérifié" : "À confirmer"}</span>
          </div>
          <p class="hint" style="margin:4px 0 10px">${esc(d.description)}</p>
          <table style="width:100%;font-size:13px;border-collapse:collapse;margin-bottom:10px">
            <tr><td style="color:var(--ink-muted);padding:2px 0">Portée</td><td style="padding:2px 0;font-weight:600">${esc(d.scope)}${d.region && d.scope === "Région" ? " — " + esc(d.region) : ""}</td></tr>
            <tr><td style="color:var(--ink-muted);padding:2px 0">Statut</td><td style="padding:2px 0;font-weight:600">${esc(d.statut)}</td></tr>
            <tr><td style="color:var(--ink-muted);padding:2px 0">Reste à charge</td><td style="padding:2px 0;font-weight:600">${esc(d.resteACharge)}</td></tr>
          </table>
          ${d.note ? `<p class="hint" style="margin:0 0 10px"><em>${esc(d.note)}</em></p>` : ""}
          <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px">
            ${d.sources.map(src => `<a href="${esc(src.url)}" target="_blank" rel="noopener" style="font-size:13px">🔗 ${esc(src.label)}</a>`).join("")}
          </div>
          <button class="btn btn-outline btn-sm" data-device="${di}">Voir la fiche</button>
        </div>`;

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

  <section style="margin-top:44px" id="dispositifs">
    <h2 style="font-size:21px;margin:0 0 4px">Dispositifs publics d'accompagnement — vérifiés</h2>
    <p class="hint" style="margin:0 0 6px">Référentiel Sobre ${esc(REFERENTIEL.version)}, mise à jour du ${esc(REFERENTIEL.miseAJour)} — charte qualité : ${esc(REFERENTIEL.charte)}.</p>
    <p class="hint" style="margin:0 0 16px">Contrairement aux catégories ci-dessus (exemples fictifs), les dispositifs ci-dessous sont réels et sourcés : chaque fiche renvoie aux pages officielles correspondantes.</p>
    <div class="grid cols-2">${REFERENTIEL.devices.map((d, i) => deviceCard(effDevice(d), i)).join("")}</div>
    <details style="margin-top:16px">
      <summary style="cursor:pointer;font-weight:600;font-size:14px;color:var(--ink-soft)">Points non tranchés à ce jour</summary>
      <ul style="color:var(--ink-soft);font-size:14px">${REFERENTIEL.ouvertes.map(o => `<li style="margin-bottom:6px">${esc(o)}</li>`).join("")}</ul>
    </details>
  </section>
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
      return AppShell("Orientation et accompagnement", "Explorer les familles d'accompagnement", "orientation", `<div class="content"><div class="page">${body}</div></div>`);
    },

    after() {
      document.querySelectorAll("[data-device]").forEach(btn => {
        btn.onclick = () => {
          const d = effDevice(REFERENTIEL.devices[Number(btn.dataset.device)]);
          const row = (label, val) => `<div style="margin-bottom:12px"><div class="hint" style="margin-bottom:2px">${label}</div><div>${val || "—"}</div></div>`;
          const back = UI.modal(`
            <h2>${esc(d.name)}</h2>
            <span class="badge ${d.verified ? "progress" : "idea"}" style="margin-bottom:14px;display:inline-block">${d.verified ? "Vérifié (charte qualité Sobre)" : "À confirmer — chiffres divergents ou mono-source"}</span>
            ${row("Portée", esc(d.scope) + (d.scope === "Région" ? " — " + esc(d.region) : ""))}
            ${row("Description", esc(d.description))}
            ${row("Statut", esc(d.statut))}
            ${row("Reste à charge", esc(d.resteACharge))}
            ${d.note ? row("Précaution", `<em>${esc(d.note)}</em>`) : ""}
            <div style="margin-bottom:12px"><div class="hint" style="margin-bottom:4px">Sources officielles</div>
              ${d.sources.map(src => `<div><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a></div>`).join("")}
            </div>
            <div class="notice warn" style="margin-top:14px"><span>${esc(DISCLAIMER)}</span></div>
            <div style="display:flex;justify-content:flex-end;margin-top:18px">
              <button class="btn btn-primary" data-mclose>Fermer</button>
            </div>`, { maxWidth: 640 });
          back.querySelector("[data-mclose]").onclick = () => back.remove();
        };
      });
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
