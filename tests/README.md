# Tests (Playwright)

> Bref mémo pour exécuter et diagnostiquer les tests end-to-end.

Vous trouverez le plan de test de l'application ici : [PLAN_DE_TEST.md](./PLAN_DE_TEST.md)

## Commandes de base

- Lancer l'ensemble des tests en headless (par défaut) :

```
npx playwright test
```

- Ouvrir l'interface graphique interactive :

```
npx playwright test --ui
```

- Générer des actions/locators (codegen) pour une page :

```
npx playwright codegen http://localhost:5173
```

- Ouvrir le rapport après exécution :

```
npx playwright show-report
```

Astuce : pour déboguer un test spécifique en mode headed et avec slow-mo :

```
npx playwright test tests/auth_test.spec.js -g "admin logs in" --headed --slow-mo=100
```

## Variables d'environnement utiles

- `TEST_USER_USERNAME` et `TEST_USER_PASSWORD` : permettent d'overrider les identifiants utilisés par les fixtures.
- `PLAYWRIGHT_BROWSERS_PATH=0` : si vous préférez que Playwright télécharge les navigateurs dans le dossier du projet (CI parfois nécessaire).

## Problèmes fréquents

- Le serveur de dev doit être démarré par Playwright (voir `playwright.config.js` `webServer`) ou démarré manuellement sur `http://localhost:5173`.
