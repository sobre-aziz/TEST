"use strict";
/* Vérification de syntaxe de tous les scripts applicatifs (exécuté par la CI). */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith(".js") && !p.includes("node_modules")) files.push(p);
  }
})(path.join(root, "js"));

let failed = 0;
for (const f of files) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); console.log("✓ " + path.relative(root, f)); }
  catch (e) { failed++; console.error("✗ " + path.relative(root, f) + "\n" + e.stderr); }
}
if (failed) { console.error(`${failed} fichier(s) en échec`); process.exit(1); }
console.log(`${files.length} scripts vérifiés : OK`);
