# sc_web

**Interface de l'application** — application front-end construite avec **React** et **Vite**.

StrasEvent est l'interface front-end dédiée à la gestion événementielle. Cette application permet de piloter la logistique de sécurité et le déploiement d'équipements sur le terrain grâce à une suite d'outils complets : cartographie interactive, suivi temporel (timeline) et gestion optimisée des équipes.

![Carte Blaesheimoise](./public/carte_Blaesheimoise.png)

## 🧩 Stack technique

Framework & Build : React + Vite (JavaScript)

- **Style** : Tailwind CSS
- **Navigation** : React Router (HashRouter)
- **Moteur Cartographique** : Leaflet & React-Leaflet
- **Sources de Données (Tiles)** : OpenStreetMap (Offline) & HERE Maps (Online)
- **Tests E2E** : Playwright
- **Qualité de code** : ESLint

## 📁 Structure principale

- `src/` — code source (pages, composants, hooks, utils, api, assets)
- `public/` — assets statiques
- `tests/` — tests Playwright
- `playwright-report/` — rapports Playwright générés

## 🔧 Prérequis

- Node.js (v18+ recommandé)
- npm

## 🚀 Installation & démarrage

Après avoir cloné et démarré l'API backend (voir le README de _sc_backend_), suivez ces étapes pour installer et lancer l'interface web :

```bash
# 1. Cloner le dépôt
git clone git@git.unistra.fr:stras_code/sc_web.git
cd sc_web

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développemen
npm run dev
```

Le site sera disponible par défaut sur `http://localhost:5173` (Vite).

## 🧪 Tests & rapport Playwright

- Lancer les tests :

```bash
npx playwright test
```

- Afficher le rapport HTML :

```bash
npx playwright show-report
```

> Le dossier `playwright-report/` contient un rapport (HTML) si des tests ont été exécutés.

## 🧰 Scripts utiles

- `npm run dev` — démarrer l'application en mode développement
- `npm run build` — construire pour la production
- `npm run preview` — servir l'application buildée en local
- `npm run lint` — exécuter ESLint sur le projet

## 🔌 Configuration de l'API

L'URL de l'API est définie dans `apiUrl.js` (par défaut `http://localhost:3000`). Modifiez ce fichier pour pointer vers votre backend :

```js
export const baseUrl = "http://localhost:3000";
```
Pour la carte en ligne, créer un fichier `apiKey.js` et y définir votre clé API Here afin de récupérer les tuiles :

```js
export const hereApiKey = "votre_cle_here";
```

> Si votre déploiement nécessite d'autres configurations (auth, variables d'environnement, tokens), ajoutez-les selon vos besoins.

## 📦 Déploiement

Construisez l'application :

```bash
npm run build
```

Servez ensuite le contenu du dossier `dist/` avec le serveur de votre choix (Netlify, Vercel, Docker, serveur statique, etc.).

##

## 👥 Auteurs

Projet StrasCode - Université de Strasbourg

Dernière mise à jour: janvier 2026
