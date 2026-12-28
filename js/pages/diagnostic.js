"use strict";

const DiagnosticPage = (() => {
  const QUESTIONS = [
    {
      id: "goals", multi: true, title: "Quels sont les principaux objectifs de votre entreprise ?",
      help: "Sélectionnez toutes les réponses qui correspondent à votre situation.",
      options: ["Gagner du temps", "Réduire les coûts", "Améliorer la productivité", "Améliorer la relation client", "Automatiser certaines tâches", "Développer de nouveaux services", "Améliorer la prise de décision"]
    },
    { id: "usesAI", title: "Utilisez-vous actuellement des outils d'intelligence artificielle ?", options: ["Oui", "Non", "Je ne sais pas"] },
    {
      id: "tools", multi: true, title: "Si oui, lesquels ?", help: "Cette question est optionnelle si vous n'utilisez pas encore d'outils d'IA.",
      options: ["ChatGPT ou assistants IA", "Automatisation", "IA intégrée aux logiciels métiers", "Analyse de données", "Service client automatisé", "Autres"],
      skipIf: (a) => a.usesAI !== "Oui"
    },
    {
      id: "blockers", multi: true, title: "Quels sont vos principaux freins ?",
      options: ["Manque de connaissances", "Manque de temps", "Manque de budget", "Difficulté à identifier les bons prestataires", "Difficulté à mesurer les bénéfices", "Difficulté à prioriser les projets", "Manque de compétences internes"]
    },
    { id: "hasProjects", title: "Avez-vous des projets IA identifiés ?", options: ["Non", "Oui, un seul", "Oui, plusieurs"] },
    { id: "budget", title: "Quel budget envisagez-vous ?", options: CONFIG.budgets }
  ];

  const state = () => {
    const acc = Store.currentAccount();
    const d = acc.diagnostic;
    if (d && d.inProgress) return d.inProgress;
    const fresh = { step: 0, answers: (d && d.done) ? { goals: d.goals, usesAI: d.usesAI, tools: d.tools, blockers: d.blockers, hasProjects: d.hasProjects, budget: d.budget } : {} };
    return fresh;
  };

  const pickables = (answers) => QUESTIONS.filter(q => !q.skipIf || !q.skipIf(answers));

  function questionCard(q, answers, idx, total) {
    const current = answers[q.id] || [];
    const optsHtml = q.options.map(o => {
      const sel = Array.isArray(current) ? current.includes(o) : current === o;
      return `<label class="choice ${sel ? "selected" : ""}">
        <input type="${q.multi ? "checkbox" : "radio"}" name="q" value="${esc(o)}" ${sel ? "checked" : ""}> ${esc(o)}
      </label>`;
    }).join("");

    return `
<div class="card diag-card">
  <div class="diag-steps">${Array.from({ length: total }, (_, i) => `<i class="${i <= idx ? "on" : ""}"></i>`).join("")}</div>
  <p class="hint" style="margin:0 0 6px">Question ${idx + 1} sur ${total}</p>
  <div class="q-title">${esc(q.title)}</div>
  ${q.help ? `<p class="hint" style="margin:-8px 0 14px">${esc(q.help)}</p>` : ""}
  <div class="choices-grid">${optsHtml}</div>
  <div class="diag-nav">
    <button class="btn btn-ghost" id="diag-back" ${idx === 0 ? "disabled" : ""}>Retour</button>
    <div style="display:flex;gap:10px">
      ${q.multi ? `<button class="btn btn-ghost" id="diag-skip">Passer</button>` : ""}
      <button class="btn btn-primary" id="diag-next">${idx === total - 1 ? "Voir ma synthèse" : "Continuer"}</button>
    </div>
  </div>
</div>`;
  }

  function summaryHtml(acc, answers) {
    const goals = answers.goals || [];
    const blockers = answers.blockers || [];
    const tools = answers.tools || [];
    const uses = answers.usesAI === "Oui";
    return `
<div class="card diag-card">
  <h2 style="margin:0 0 4px;font-size:21px">Synthèse de votre diagnostic</h2>
  <p class="hint" style="margin:0 0 18px">Voici un résumé de vos réponses et quelques pistes de réflexion. Cette synthèse ne constitue ni un audit expert ni une recommandation technique certifiée.</p>

  <div class="grid cols-2">
    <div><h3>Vos objectifs prioritaires</h3>
      ${goals.length ? `<ul class="problems" style="padding-left:8px">${goals.map(g => `<li>${esc(g)}</li>`).join("")}</ul>` : `<p class="notset">Aucun objectif sélectionné.</p>`}</div>
    <div><h3>Votre utilisation actuelle de l'IA</h3>
      <p>${answers.usesAI === "Oui"
        ? `Vous utilisez déjà l'IA : ${tools.length ? tools.map(esc).join(", ") : "usages non précisés"}.`
        : answers.usesAI === "Non" ? "Vous n'utilisez pas encore d'outils d'IA — c'est une situation fréquente et un bon point de départ pour structurer votre démarche."
        : "Vous n'êtes pas certain d'utiliser des outils d'IA : certaines IA sont déjà intégrées à des logiciels courants (messagerie, CRM, bureautique)."}</p>
      <p><em>Situation déclarée : ${esc(acc.maturity || "—")}</em></p>
    </div>
    <div><h3>Vos freins identifiés</h3>
      ${blockers.length ? `<ul class="problems" style="padding-left:8px">${blockers.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : `<p class="notset">Aucun frein sélectionné.</p>`}</div>
    <div><h3>Vos projets et votre budget</h3>
      <p>Projets identifiés : <strong>${esc(answers.hasProjects || "—")}</strong><br>Budget envisagé : <strong>${esc(answers.budget || "—")}</strong></p>
    </div>
  </div>

  <h3 style="margin-top:8px">Pistes de réflexion pour la suite</h3>
  <ul class="problems" style="padding-left:8px">
    ${goals.includes("Automatiser certaines tâches") || answers.hasProjects === "Oui, plusieurs"
      ? `<li>Vous avez plusieurs pistes : commencez par <strong>comparer vos projets</strong> (importance, bénéfice, coût, facilité) dans la page « Mes projets » pour décider lequel lancer en premier.</li>` : ""}
    ${blockers.includes("Difficulté à identifier les bons prestataires") || !uses
      ? `<li>La page <strong>« Orientation »</strong> présente des catégories d'accompagnement (conseil, formation, dispositifs publics, solutions technologiques) pour vous repérer.</li>` : ""}
    ${uses ? `<li>Vous utilisez déjà des outils : la prochaine étape utile est de <strong>formaliser vos projets</strong> et de suivre les résultats observés, même simples.</li>`
           : `<li>Un premier projet à faible risque et bénéfice visible (tâches répétitives, brouillons de documents) permet de vous familiariser avant d'aller plus loin.</li>`}
    <li>Quelle que soit votre situation, gardez une règle simple : <strong>un projet = un problème précis + un objectif mesurable</strong>.</li>
  </ul>

  <div class="print-only" style="margin:0 0 16px;padding-bottom:12px;border-bottom:2px solid var(--ink)">
    <div style="font-weight:800;letter-spacing:.14em">SOBRE</div>
    <div style="font-weight:700;font-size:16px;margin:4px 0">Synthèse du diagnostic IA</div>
    <div style="font-size:13px">Entreprise : <strong>${esc(acc.company)}</strong> — ${esc(acc.sector || "secteur non précisé")}, ${esc(acc.location || "")}</div>
    <div style="font-size:13px">Éditeur : ${esc(acc.role || "—")} · Date du document : ${new Date().toLocaleDateString("fr-FR")}</div>
  </div>

  <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px">
    <a class="btn btn-accent" href="#/tableau-de-bord">Aller à mon tableau de bord</a>
    <a class="btn btn-outline" href="#/mes-projets">Créer mon premier projet</a>
    <button class="btn btn-outline" id="print-synthese">🖨 Imprimer / Enregistrer en PDF</button>
    <button class="btn btn-ghost" id="restart-diag">Recommencer le diagnostic</button>
  </div>
  <div class="notice" style="margin-top:14px"><span>Astuce : dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » comme destination pour obtenir un document partageable par e-mail.</span></div>
</div>`;
  }

  return {
    render(step = null) {
      const acc = Store.currentAccount();
      if (step === "synthese" || (acc.diagnostic && acc.diagnostic.done && step === null)) {
        return summaryHtml(acc, acc.diagnostic && acc.diagnostic.done ? {
          goals: acc.diagnostic.goals, usesAI: acc.diagnostic.usesAI, tools: acc.diagnostic.tools,
          blockers: acc.diagnostic.blockers, hasProjects: acc.diagnostic.hasProjects, budget: acc.diagnostic.budget
        } : state().answers);
      }
      const st = state();
      const qs = pickables(st.answers);
      const idx = step !== null && step !== undefined ? Math.min(Number(step) || 0, qs.length - 1) : st.step;
      const answers = st.answers;

      if (idx >= qs.length) {
        return summaryHtml(acc, answers);
      }
      const q = qs[idx];
      const qCard = questionCard(q, answers, idx, qs.length);
      return AppShell("Diagnostic entreprise", "Comprendre votre situation IA, question par question", "diagnostic", `
<div class="notice" style="max-width:780px;margin:0 auto 18px">
  <span>Le diagnostic vous permet de poser votre situation. Les réponses alimentent votre profil et votre tableau de bord.</span>
</div>${qCard}`);
    },

    after(step) {
      const acc = Store.currentAccount();
      const st = state();
      const qs = pickables(st.answers);
      const idx = step !== undefined ? Math.min(Number(step) || 0, qs.length - 1) : st.step;
      if (idx >= qs.length) return;
      const q = qs[idx];
      const card = document.querySelector(".diag-card");
      if (!card) return;

      const save = (vals) => {
        const fresh = { step: idx, answers: { ...st.answers, [q.id]: vals } };
        const patched = { ...acc.diagnostic, inProgress: fresh };
        Store.updateAccount(acc.id, { diagnostic: patched });
      };

      card.querySelectorAll(".choice input").forEach(inp => {
        inp.addEventListener("change", () => {
          const checked = [...card.querySelectorAll(".choice input:checked")].map(i => i.value);
          const vals = q.multi ? checked : checked[0];
          card.querySelectorAll(".choice").forEach(c => c.classList.remove("selected"));
          inp.closest(".choice").classList.add("selected");
          save(vals);
        });
      });

      const printBtn = document.getElementById("print-synthese");
      if (printBtn) printBtn.onclick = () => window.print();
      const restartBtn = document.getElementById("restart-diag");
      if (restartBtn) restartBtn.onclick = async () => {
        if (!await UI.confirm("Recommencer le diagnostic ? Vos réponses actuelles seront remplacées.")) return;
        Store.updateAccount(acc.id, { diagnostic: null });
        UI.toast("Diagnostic réinitialisé.");
        Router.go("/diagnostic/0");
        Router.refresh();
      };

      const next = document.getElementById("diag-next");
      if (!next) return;
      const finish = (nextIdx, done) => {
        const fresh = done
          ? { step: nextIdx, answers: st.answers }
          : { step: nextIdx, answers: { ...st.answers } };
        if (done) {
          const completed = {
            done: true, completedAt: new Date().toISOString().slice(0, 10),
            goals: st.answers.goals || [], usesAI: st.answers.usesAI || null,
            tools: st.answers.tools || [], blockers: st.answers.blockers || [],
            hasProjects: st.answers.hasProjects || null, budget: st.answers.budget || null
          };
          Store.updateAccount(acc.id, { diagnostic: completed });
          UI.toast("Diagnostic terminé — synthèse disponible.");
          Router.go("/diagnostic/synthese");
          Router.refresh();
          return;
        }
        Router.go(`/diagnostic/${nextIdx}`);
      };

      next.onclick = () => {
        const checked = [...card.querySelectorAll(".choice input:checked")].map(i => i.value);
        save(q.multi ? checked : checked[0]);
        st.answers[q.id] = q.multi ? checked : checked[0];
        if (idx === qs.length - 1) finish(qs.length, true);
        else finish(idx + 1, false);
      };
      const back = document.getElementById("diag-back");
      if (back) back.onclick = () => { save(st.answers[q.id]); Router.go(idx > 0 ? `/diagnostic/${idx - 1}` : "/diagnostic"); };

      const skip = document.getElementById("diag-skip");
      if (skip) skip.onclick = () => finish(idx + 1, idx + 1 >= qs.length);
    }
  };
})();
