"use strict";

const AuthPage = (() => {
  const { maturities: MATURITIES, sectors: SECTORS, sizes: SIZES, roles: ROLES } = CONFIG;

  const shell = (innerHtml) => `
<div class="auth-wrap"><div class="auth-card">
  <div class="auth-head">
    <div class="logo">S</div>
    <div style="font-weight:700;letter-spacing:.14em;font-size:16px">SOBRE</div>
  </div>
  <div class="card">${innerHtml}</div>
  <p class="hint" style="text-align:center;margin-top:14px;font-size:12.5px;color:var(--ink-muted)">
    Version bêta — vos informations sont enregistrées uniquement dans ce navigateur ; rien n'est envoyé sur un serveur.
  </p>
</div></div>`;

  return {
    register() {
      document.title = "Créer mon espace entreprise · Sobre";
      const opts = (arr) => arr.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
      return shell(`
<h2 style="margin:0 0 4px;font-size:20px">Créer votre espace entreprise</h2>
<p class="hint" style="margin:0 0 20px">Deux minutes pour ouvrir votre espace, puis le diagnostic vous est proposé automatiquement.</p>
<form id="register-form" novalidate>
  <div class="form-grid">
    <div class="field"><label>Nom de l'entreprise *</label><input name="company" required placeholder="Ex. : Atelier Méridia"></div>
    <div class="field"><label>Secteur d'activité *</label><select name="sector"><option value="">— Choisir —</option>${opts(SECTORS)}</select></div>
    <div class="field"><label>Localisation *</label><input name="location" required placeholder="Ville, région"></div>
    <div class="field"><label>Nombre de salariés *</label><select name="size"><option value="">— Choisir —</option>${opts(SIZES)}</select></div>
    <div class="field"><label>Votre fonction *</label><select name="role"><option value="">— Choisir —</option>${opts(ROLES)}</select></div>
    <div class="field"><label>Adresse e-mail *</label><input name="email" type="email" required placeholder="vous@entreprise.fr"></div>
    <div class="field"><label>Mot de passe * <span class="hint" style="display:inline">(8 caractères minimum)</span></label><input name="password" type="password" required minlength="8"></div>
    <div class="field"><label>Confirmer le mot de passe *</label><input name="password2" type="password" required></div>
    <div class="field full"><label>Où en êtes-vous avec l'IA ? *</label>
      <div class="choices-grid" id="maturity-choices" style="grid-template-columns:1fr">
        ${MATURITIES.map(m => `<label class="choice"><input type="radio" name="maturity" value="${esc(m)}"> ${esc(m)}</label>`).join("")}
      </div>
    </div>
    <div class="field full" id="reg-error" style="display:none"><p class="notice warn" id="reg-error-msg"></p></div>
  </div>
  <button class="btn btn-accent" type="submit" style="width:100%;margin-top:6px">Créer mon espace et démarrer le diagnostic</button>
</form>
<div class="notice warn" style="margin-top:16px">
  <span><strong>Testeurs, notez-le bien :</strong> toutes vos données (profil, diagnostic, projets, suivi) seront enregistrées <strong>uniquement dans le stockage local de ce navigateur</strong>. Elles ne sont ni transmises, ni sauvegardées ailleurs — elles peuvent être <strong>perdues</strong> si vous videz le stockage du navigateur, changez d'appareil ou de navigateur. N'y saisissez aucune donnée confidentielle.</span>
</div>
<p style="text-align:center;margin:16px 0 0;font-size:14px">Déjà un compte ? <a href="#/connexion">Se connecter</a></p>
<p style="text-align:center;margin:6px 0 0;font-size:13.5px;color:var(--ink-muted)">Essayer la démo : <a href="#/connexion">compte de démonstration</a></p>`);
    },
    registerAfter() {
      const form = document.getElementById("register-form");
      form.querySelectorAll(".choices-grid .choice input").forEach(inp => {
        inp.addEventListener("change", () => {
          form.querySelectorAll(".choices-grid .choice").forEach(c => c.classList.remove("selected"));
          inp.closest(".choice").classList.add("selected");
        });
      });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errBox = document.getElementById("reg-error");
        const showErr = (m) => { document.getElementById("reg-error-msg").textContent = m; errBox.style.display = "block"; };
        errBox.style.display = "none";
        form.querySelectorAll("[required],[data-req]").forEach(f => f.classList.remove("invalid"));
        form.querySelectorAll(".choices-grid .choice").forEach(c => c.classList.remove("invalid"));
        const g = (n) => form.querySelector(`[name="${n}"]`).value.trim();
        let missing = [];
        if (!g("company")) missing.push("company");
        if (!form.elements.sector.value) missing.push("sector");
        if (!g("location")) missing.push("location");
        if (!form.elements.size.value) missing.push("size");
        if (!form.elements.role.value) missing.push("role");
        if (!g("email")) missing.push("email");
        if (g("password").length < 8) missing.push("password");
        if (!form.elements.maturity.value) showErr("Merci d'indiquer où vous en êtes avec l'IA.");

        missing.forEach(n => form.querySelector(`[name="${n}"]`).classList.add("invalid"));
        if (missing.length) return showErr("Merci de compléter les champs obligatoires (mot de passe : 8 caractères minimum).");
        if (g("password") !== g("password2")) return showErr("Les deux mots de passe ne correspondent pas.");
        if (Store.findAccount(g("email"))) return showErr("Un espace existe déjà avec cette adresse e-mail. Connectez-vous ou utilisez une autre adresse.");

        const salt = Store.uid();
        const passHash = await Store.hashPassword(g("password"), salt);
        const account = {
          id: Store.uid(), demo: false,
          company: g("company"), sector: form.elements.sector.value, location: g("location"),
          size: form.elements.size.value, role: form.elements.role.value, email: g("email").toLowerCase(),
          salt, passHash, maturity: form.elements.maturity.value,
          diagnostic: null, createdAt: new Date().toISOString()
        };
        Store.saveAccounts([...Store.accounts(), account]);
        Store.saveProjects(account.id, []);
        Store.setSession(account.id);
        UI.toast("Votre espace entreprise est créé.");
        Router.go("/diagnostic");
      });
    },

    login() {
      return shell(`
<h2 style="margin:0 0 4px;font-size:20px">Connexion</h2>
<p class="hint" style="margin:0 0 20px">Accédez à votre espace de pilotage IA.</p>
<form id="login-form">
  <div class="field"><label>Adresse e-mail</label><input name="email" type="email" required placeholder="vous@entreprise.fr"></div>
  <div class="field"><label>Mot de passe</label><input name="password" type="password" required></div>
  <button class="btn btn-primary" type="submit" style="width:100%">Se connecter</button>
</form>
<div class="notice warn" style="margin-top:16px">
  <span><strong>Testeurs, notez-le bien :</strong> toutes vos données (profil, diagnostic, projets, suivi) sont enregistrées <strong>uniquement dans le stockage local de ce navigateur</strong>. Elles ne sont ni transmises, ni sauvegardées ailleurs — elles peuvent être <strong>perdues</strong> si vous videz le stockage du navigateur, changez d'appareil ou de navigateur. N'y saisissez aucune donnée confidentielle.</span>
</div>
<div class="notice" style="margin-top:18px">
  <button class="btn btn-outline" id="demo-login" style="width:100%;margin-top:16px">Découvrir la démonstration (données fictives)</button>
  <span>La démonstration ouvre une entreprise fictive de 60 salariés, trois projets préremplis — le moyen le plus rapide de voir ce que Sobre apporte.</span>
</div>
<p style="text-align:center;margin:16px 0 0;font-size:14px">Pas encore de compte ? <a href="#/inscription">Créer mon espace entreprise</a></p>`);
    },
    loginAfter() {
      document.title = "Connexion · Sobre";
      const demoBtn = document.getElementById("demo-login");
      if (demoBtn) demoBtn.onclick = () => {
        const form = document.getElementById("login-form");
        form.elements.email.value = "demo@sobre.fr";
        form.elements.password.value = "demo1234";
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      };
      const form = document.getElementById("login-form");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = form.elements.email.value.trim().toLowerCase();
        const acc = Store.findAccount(email);
        const fail = () => UI.toast("E-mail ou mot de passe incorrect.", "error");
        if (!acc) return fail();
        const hash = await Store.hashPassword(form.elements.password.value, acc.salt);
        if (hash !== acc.passHash) return fail();
        Store.setSession(acc.id);
        UI.toast(`Bienvenue, ${acc.company}.`);
        Router.go("/tableau-de-bord");
      });
    },

    logout() {
      Store.clearSession();
      UI.toast("Vous êtes déconnecté.");
      Router.go("");
      return "";
    },
  };
})();
