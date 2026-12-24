"use strict";

const UI = {
  toast(msg, type = "success") {
    const wrap = document.getElementById("toast-wrap");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.setAttribute("role", "alert");
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  modal(html, { maxWidth } = {}) {
    const back = document.createElement("div");
    back.className = "modal-backdrop";
    back.innerHTML = `<div class="modal"${maxWidth ? ` style="max-width:${maxWidth}px"` : ""}>${html}</div>`;
    back.addEventListener("mousedown", e => { if (e.target === back) back.remove(); });
    document.addEventListener("keydown", function escClose(e) {
      if (e.key === "Escape") { back.remove(); document.removeEventListener("keydown", escClose); }
    });
    document.body.appendChild(back);
    return back;
  },

  confirm(message) {
    return new Promise(resolve => {
      const back = UI.modal(`
        <h2>Confirmation</h2>
        <p style="margin:0 0 20px;color:var(--ink-soft)">${esc(message)}</p>
        <div style="display:flex;gap:12px;justify-content:flex-end">
          <button class="btn btn-ghost" data-act="no">Annuler</button>
          <button class="btn btn-primary" data-act="yes">Confirmer</button>
        </div>`, { maxWidth: 440 });
      back.querySelector('[data-act="no"]').onclick = () => { back.remove(); resolve(false); };
      back.querySelector('[data-act="yes"]').onclick = () => { back.remove(); resolve(true); };
    });
  },

  empty({ icon = "○", title, text, actionHtml = "" }) {
    return `<div class="empty"><div class="e-ico">${icon}</div>
      <div style="font-weight:700;color:var(--ink);margin-bottom:4px">${title}</div>
      <div style="font-size:13.5px;max-width:420px;margin:0 auto 14px">${text}</div>${actionHtml}</div>`;
  },

  badge(status) {
    return `<span class="badge ${STATUS[status] || "idea"}">${esc(status)}</span>`;
  },

  priorityMark(p) {
    const color = p === "Haute" ? "var(--danger)" : p === "Moyenne" ? "var(--accent-strong)" : "var(--ink-muted)";
    return `<span style="color:${color};font-weight:600;font-size:13px">${esc(p || "Non définie")}</span>`;
  },

  /* Score de priorisation simple (moyenne pondérée des 4 critères, sur 5) */
  priorityScore(p) {
    const s = p.scores || {};
    const vals = [s.strategic, s.benefit, s.cost, s.ease].map(v => Number(v) || 0);
    if (vals.every(v => !v)) return null;
    return (vals.reduce((a, b) => a + b, 0) / vals.filter(v => v > 0).length).toFixed(1);
  }
};
