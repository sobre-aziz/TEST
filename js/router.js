"use strict";

const Router = (() => {
  const routes = {};

  function register(path, render, { auth = false } = {}) {
    routes[path] = { render, auth, after: null };
  }

  function after(path, fn) {
    if (routes[path]) routes[path].after = fn;
  }

  function parse() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, ...rest] = raw.split("/");
    return { path: path || "", params: rest };
  }

  function render() {
    const { path, params } = parse();
    const acc = Store.currentAccount();
    let route = routes[path] || routes[""];

    if (routes[path] && routes[path].auth && !acc) {
      location.hash = "#/connexion";
      return;
    }
    try {
      document.getElementById("root").innerHTML = route.render(...params);
      window.scrollTo(0, 0);
      if (route.after) route.after(...params);
    } catch (err) {
      console.error("Erreur de rendu Sobre :", err);
      document.getElementById("root").innerHTML =
        `<div class="auth-wrap"><div class="auth-card"><div class="card">
           <h2 style="margin:0 0 8px">Une erreur inattendue est survenue</h2>
           <p class="hint" style="margin:0 0 16px">Vos données enregistrées ne sont pas affectées. Vous pouvez revenir à l'accueil ou recharger la page.</p>
           <a class="btn btn-primary" href="#/">Retour à l'accueil</a>
         </div></div></div>`;
    }
  }

  function start() {
    window.addEventListener("hashchange", render);
    render();
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href^='#/']");
      if (a && a.getAttribute("href") === location.hash) {
        e.preventDefault();
        render();
      }
    });
  }

  return { register, after, start, go: (p) => { location.hash = "#" + p; }, refresh: render, routes };
})();
