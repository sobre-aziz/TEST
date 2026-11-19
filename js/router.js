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
    document.getElementById("root").innerHTML = route.render(...params);
    window.scrollTo(0, 0);
    if (route.after) route.after(...params);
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
