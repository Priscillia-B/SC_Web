# Tests (Playwright)

> Bref mémo pour exécuter et diagnostiquer les tests end-to-end.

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

## Plan de test 
Objectif : couvrir les flows principaux de l'application (authentification, navigation, gestion d'événements/équipes/équipements, map & mesures de sécurité, export).

- Authentification
  - Vérifier affichage du formulaire de connexion, validations et connexion/déconnexion.

- Navigation / UI principale
  - Vérifier que les pages principales (Événements, Équipements, Équipes, Carte, Personnes) s'ouvrent et affichent leurs composants clés.

- Événements
  - Lister les événements, ouvrir page événement, vérifier exports (PDF/Excel), vérifier page paramètres de l'événement.

- Équipes
  - Vérifier listing, création d'équipe, affichage des membres.

- Équipements
  - Vérifier listing et détails succincts d'un équipement.

- Carte & Mesures de sécurité
  - Vérifier que la carte se charge, que les outils de dessin sont disponibles et qu'un ajout de point à sécuriser peut être initié.

- Export + Import
  - Vérifier les boutons d'export, le démarrage de téléchargements et les états d'UI (loader, messages).


## Problèmes fréquents

- Erreurs d'import relatifs : vérifier que les specs importent `./fixtures.js` (et non un ancien chemin).
- Le serveur de dev doit être démarré par Playwright (voir `playwright.config.js` `webServer`) ou démarré manuellement sur `http://localhost:5173`.

---

Fichier des tests : `tests/` (organisation par domaine : auth, projects, teams, measures, map, equipments, etc.).

Si tu veux, j'ajoute une courte section sur la configuration CI GitLab (jobs Playwright) dans ce README.
