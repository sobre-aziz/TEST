"use strict";
/* =========================================================================
 * Test de débordement horizontal en VRAI navigateur (Chromium via Playwright).
 * Charge chaque page du site à 375 px et 1280 px et vérifie que
 * document.documentElement.scrollWidth ne dépasse pas la largeur de l'écran.
 * Prérequis : `npx playwright install chromium`
 * ========================================================================= */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..");
const PORT = 8127;

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = req.url.split("?")[0].replace(/^\/+/, "");
      let file = path.join(root, urlPath === "" ? "index.html" : urlPath);
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("404"); return; }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
      res.end(fs.readFileSync(file));
    });
    srv.listen(PORT, "127.0.0.1", () => resolve(srv));
  });
}

let failures = 0;
const check = (name, cond, detail) => {
  console.log((cond ? "✓ " : "✗ ") + name + (cond ? "" : "  [" + detail + "]"));
  if (!cond) failures++;
};

async function overflowAt(page, label, hash) {
  await page.goto("http://127.0.0.1:" + PORT + "/" + (hash || ""), { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const m = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    innerW: window.innerWidth
  }));
  check(`375-1280 ${label}`, m.scrollW <= m.innerW + 1, `scrollWidth=${m.scrollW} / viewport=${m.innerW}`);
}

(async () => {
  const srv = await serve();
  const browser = await chromium.launch();
  const viewports = [{ w: 375, h: 700 }, { w: 1280, h: 900 }];
  const pages = [
    ["Vitrine (accueil)", ""],
    ["Connexion", "#/connexion"],
    ["Inscription", "#/inscription"],
    ["Orientation (publique)", "#/orientation"],
    ["Mentions légales", "#/mentions-legales"]
  ];

  for (const vp of viewports) {
    console.log(`\n===== Viewport ${vp.w}×${vp.h} =====`);
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // pages publiques
    for (const [label, hash] of pages) await overflowAt(page, label, hash);

    // connexion démo en un clic, puis pages de l'application
    await page.goto("http://127.0.0.1:" + PORT + "/#/connexion", { waitUntil: "networkidle" });
    await page.click("#demo-login");
    await page.waitForTimeout(500);
    const appPages = [
      ["Tableau de bord", "#/tableau-de-bord"],
      ["Mes projets", "#/mes-projets"],
      ["Comparaison", "#/mes-projets/comparer"],
      ["Suivi (liste)", "#/suivi"],
      ["Diagnostic", "#/diagnostic"],
      ["Orientation (app)", "#/orientation"]
    ];
    for (const [label, hash] of appPages) await overflowAt(page, label, hash);

    // détail d'un projet démo (premier lien de suivi)
    await page.goto("http://127.0.0.1:" + PORT + "/#/suivi", { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const firstLink = await page.$('a[href^="#/suivi/"]');
    if (firstLink) {
      const href = await firstLink.getAttribute("href");
      await overflowAt(page, "Suivi (détail projet)", href);
    }

    check(`Aucune erreur JavaScript (${vp.w}px)`, errors.length === 0, errors.slice(0, 2).join(" | "));
    await ctx.close();
  }

  await browser.close();
  srv.close();
  console.log(failures ? `\n${failures} échec(s) de débordement` : "\nAUCUN DÉBORDEMENT HORIZONTAL");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error("ECHEC PLAYWRIGHT:", e.message); process.exit(1); });
