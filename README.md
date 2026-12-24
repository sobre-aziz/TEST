# Sobre — version bêta

Plateforme d'orientation et de pilotage des projets d'intelligence artificielle des PME.
Prototype bêta fonctionnel : application web statique (HTML / CSS / JavaScript vanilla, zéro dépendance), enregistrée dans le stockage local du navigateur.

## Lancer

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
npm start   # équivaut à : python3 -m http.server 8000
```

## Développer / tester

```bash
npm install
npm run check   # syntaxe de tous les scripts
npm test        # parcours complet simulé (jsdom)
npm run test:all
```

La CI (GitHub Actions) exécute ces vérifications sur chaque push et PR.

👉 **L'organisation du code, le modèle de données et les points d'extension (backend, migrations, nouvelles pages) sont documentés dans [ARCHITECTURE.md](ARCHITECTURE.md).**

## Compte de démonstration

- E-mail : `demo@sobre.fr`
- Mot de passe : `demo1234`

Entreprise fictive de 60 salariés (« Atelier Méridia »), diagnostic complété et trois projets préremplis
(facturation, assistant client, tâches administratives) avec suivi, dépenses et résultats.

## Structure

- `index.html` — shell applicatif
- `css/styles.css` — design system (blanc cassé, bleu nuit, gris clair, accent vert sauge)
- `js/store.js` — persistance localStorage, comptes, mots de passe hachés (SHA-256 + sel)
- `js/router.js` — routeur par hash avec garde d'authentification
- `js/ui.js` — toasts, modales, badges, états vides
- `js/app.js` — shell connecté (sidebar) + déclaration des routes
- `js/pages/*.js` — une module par page (landing, auth, diagnostic, tableau de bord, projets, orientation, suivi)
- `test/smoke.js` — test de fumée du parcours complet (nécessite `npm i jsdom`)

## Pages

`#/` landing publique · `#/inscription` · `#/connexion` · `#/diagnostic` · `#/tableau-de-bord`
`#/mes-projets` (+ `#/mes-projets/comparer`) · `#/orientation` · `#/suivi` (+ `#/suivi/:projetId`)

## Limites assumées de la bêta

- Stockage strictement local : aucune donnée n'est envoyée, synchronisée ou hébergée.
- Les fiches d'orientation sont des exemples fictifs, signalés comme tels.
- La priorisation est une moyenne simple de notes (1–5) : aucun calcul de rentabilité.
- Pas de moteur IA, d'audit automatisé, de connexions comptables/bancaires ni de paiement.
