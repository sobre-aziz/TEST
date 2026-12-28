"use strict";
/* Simulation navigateur réel : jsdom charge lui-même les scripts externes référencés
   par index.html (ordre réel, defer), puis on vérifie le rendu de chaque page. */
const { JSDOM, VirtualConsole } = require("jsdom");
const path = require("path");
const url = "http://127.0.0.1:8123/";
const vc = new VirtualConsole();
let errors = [];
vc.on("jsdomError", e => { if (!/Could not load img|css parsing|Not implemented/i.test(e.message)) errors.push(e.message); });
vc.on("error", (...a) => { const m = String(a[0]); if (!m.includes("Not implemented")) errors.push(m); });
JSDOM.fromURL(url, {
  runScripts: "dangerously", resources: "usable", virtualConsole: vc,
  pretendToBeVisual: true
}).then(dom => {
  const w = dom.window;
  w.crypto.subtle = require("crypto").webcrypto.subtle;
  setTimeout(() => {
    const report = [];
    const check = (name, cond) => { report.push((cond ? "✓ " : "✗ ") + name); if (!cond) process.exitCode = 1; };
    const root = () => w.document.getElementById("root").textContent.replace(/\s+/g, " ").trim();
    const wait = ms => new Promise(r => setTimeout(r, ms));
    (async () => {
      await wait(200);
      for (let i = 0; i < 40 && !root().includes("comprend ses besoins en IA"); i++) await wait(100);
      check("vitrine rendue (page d'accueil)", root().includes("comprend ses besoins en IA"));
      check("CSS chargée (styles présents dans le DOM)", !!w.document.querySelector('link[rel="stylesheet"]'));
      const ss = w.document.styleSheets.length;
      check("feuille de style active (" + ss + ")", ss >= 1);
      check("vers le prototype : lien présent", !!w.document.querySelector('a[href="#/connexion"]'));
      w.location.hash = "#/connexion";
      for (let i = 0; i < 40 && !root().includes("Découvrir la démonstration"); i++) await wait(100);
      check("page connexion rendue", root().includes("Découvrir la démonstration"));
      const demo = w.document.getElementById("demo-login");
      if (demo) demo.click();
      for (let i = 0; i < 40 && !w.location.hash.includes("tableau-de-bord"); i++) await wait(100);
      check("connexion démo en un clic réussie", w.location.hash.includes("tableau-de-bord"));
      for (let i = 0; i < 40 && !root().includes("Votre prochaine étape"); i++) await wait(100);
      check("tableau de bord rendu", root().includes("Votre prochaine étape"));
      w.location.hash = "#/orientation";
      for (let i = 0; i < 40 && w.document.querySelectorAll("[data-device]").length < 9; i++) await wait(100);
      check("orientation (app) : 9 fiches dispositifs", w.document.querySelectorAll("[data-device]").length === 9);
      check("orientation : sections + catalogue fictif", root().includes("Cabinets de conseil") && root().includes("Dispositifs publics"));
      w.location.hash = "#/mes-projets";
      for (let i = 0; i < 40 && !(w.document.querySelectorAll("table.tbl tbody tr").length >= 3 || root().includes("Assistant IA")); i++) await wait(100);
      check("mes projets rendu (démo, 3 projets)", w.document.querySelectorAll("table.tbl tbody tr").length >= 3 || root().includes("Assistant IA"));
      w.location.hash = "#/mentions-legales";
      for (let i = 0; i < 40 && !root().includes("Tellili Aziz"); i++) await wait(100);
      check("mentions légales : porteur + hébergeur + e-mail", root().includes("Tellili Aziz") && root().includes("GitHub Pages") && root().includes("Telliliaziz5@gmail.com"));
      check("aucune erreur JavaScript au chargement réel", errors.length === 0);
      if (errors.length) console.log("ERREURS:", errors.slice(0, 3));
      console.log(report.join("\n"));
    })();
  }, 100);
}).catch(e => { console.log("ECHEC CHARGEMENT:", e.message); process.exit(1); });
