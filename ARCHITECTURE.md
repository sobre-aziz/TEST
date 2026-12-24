# Architecture de Sobre (bêta)

Document destiné aux développeurs qui interviendront sur le projet après la bêta.

## Vue d'ensemble

Application web **100 % statique** (aucune dépendance d'exécution) :

- **Rendu** : JavaScript vanilla, templates par literal strings, une fonction `render()` par page.
- **Navigation** : routeur par hash (`#/tableau-de-bord`, `#/suivi/:projetId`…) avec garde d'authentification déclarative.
- **Persistance** : `localStorage` du navigateur, cloisonnée par compte (`sobre.projects.<accountId>`).
- **Authentification (bêta)** : comptes locaux, mots de passe hachés **SHA-256 + sel** via `crypto.subtle` (jamais en clair).

## Organisation des fichiers

```
index.html            Shell : charge les scripts dans l'ordre (config → store → ui → router → pages → app)
js/config.js          ⭐ Toute la configuration métier : statuts, listes de formulaires, budgets,
                      compte démo, catalogue d'orientation (fictif). On change ici, pas ailleurs.
js/store.js           Persistance + comptes + migration de schéma versionnée. Point d'extension backend.
js/ui.js              Helpers transverses : toasts, modales, badges, états vides, scores.
js/router.js          Enregistrement des routes (auth optionnelle), rendu sécurisé (try/catch).
js/app.js             Shell connecté (sidebar), déclaration des routes + callbacks `after`.
js/pages/*.js         Un module par page : `render(...)` (retourne du HTML) + éventuel `after(...)`
                      (branchement des événements une fois le DOM injecté).
test/smoke.js         Test de fumée du parcours complet (jsdom).
test/check-syntax.js  Vérification de syntaxe de tous les scripts.
.github/workflows/ci.yml  CI : syntaxe + tests sur chaque push/PR.
```

## Cycle de rendu d'une page

1. Changement de hash → `Router.render()`.
2. Le routeur applique la garde d'authentification si la route l'exige.
3. `route.render(params)` retourne le HTML → injection dans `#root`.
4. `route.after(params)` branche les événements (jamais de logique dans le HTML).

**Pour ajouter une page** : créer `js/pages/monPage.js` (module avec `render`/`after`), l'ajouter à `index.html`, enregistrer la route dans `js/app.js` (`Router.register("ma-page", …, { auth: true })` + `Router.after(...)` si nécessaire).

## Modèle de données (localStorage)

| Clé | Contenu |
|---|---|
| `sobre.accounts.v1` | Comptes : `id`, `company`, `email`, `salt`, `passHash`, `maturity`, `diagnostic`, `demo`… |
| `sobre.session.v1` | Session courante : `{ id, at }` |
| `sobre.projects.<accountId>` | Projets du compte : champs du formulaire + `scores`, `history`, `notes`, `contacts`, `meetings`, `expenses`, `outcomes` |
| `sobre.schema.v1` | Version du schéma local (migrations, cf. ci-dessous) |

### Migrations

`Store.seedDemo()` appelle `migrate()` à l'initialisation. **Toute évolution du format des données** (nouveau champ obligatoire, renommage) doit :
1. incrémenter `SCHEMA_VERSION` dans `js/store.js` ;
2. ajouter une fonction de transformation des données existantes dans `migrate()`.

C'est ce qui garantit que les utilisateurs de la bêta ne perdent pas leurs données lors des mises à jour.

## Point d'extension vers un vrai backend

Toute la persistance passe par l'API unique du module `Store` (`accounts`, `findAccount`, `updateAccount`, `projects`, `saveProjects`, `project`, `session`…). Pour brancher un backend :

1. Créer un adaptateur (ex. `js/store-http.js`) exposant **les mêmes méthodes** ;
2. Remplacer l'implémentation retournée dans l'IIFE de `js/store.js` ;
3. Les pages n'ont **aucune** référence directe à `localStorage` et ne changent pas.

Bonnes pratiques déjà en place à conserver : échappement systématique (`esc()`), mots de passe hachés, garde d'authentification au routeur, dégradation propre (page d'erreur + toast).

## Règle de mise en ligne (anti-cache)

`js/app-version.js` définit `APP_VERSION`, affichée dans la barre latérale de l'application.
**À chaque mise en ligne** : incrémenter `APP_VERSION` **et** les paramètres `?v=` des balises
`<script>` de `index.html` (même valeur). Cela force les navigateurs à recharger les fichiers
modifiés — sans cela, un visiteur peut conserver une version obsolète jusqu'à 10 minutes
(cache GitHub Pages), voire plus selon le navigateur.

## Tests et CI

```bash
npm install        # jsdom (dev uniquement)
npm run check      # syntaxe de tous les scripts
npm test           # parcours complet simulé (inscription → diagnostic → projets → suivi → démo)
npm run test:all   # les deux
npm start          # servir l'app sur http://localhost:8000
```

La CI (`.github/workflows/ci.yml`) exécute `check` + `test` sur chaque push et chaque PR. **Toute modification doit passer ces deux étapes** avant fusion.

## Conventions

- Textes utilisateurs en français, sans jargon ; toute donnée de démonstration signalée comme fictive.
- Aucune promesse de sécurité/serveur non tenue : la mention « stockage navigateur uniquement » doit rester visible.
- Le catalogue d'orientation reste fictif tant qu'aucune référence réelle évaluée n'existe ; les mentions légales de la page Orientation sont obligatoires.
