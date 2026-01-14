# Plan de Test - StrasCode Web

## Vue d'ensemble

Ce document présente le plan de test détaillé de l'application web StrasCode, incluant tous les tests end-to-end (E2E) avec Playwright.

**Technologies utilisées:**
- Framework de test: Playwright
- Langage: JavaScript
- Framework web: React avec Vite
- Navigation: React Router (en mode hash)
- Carte: Leaflet

**Statistiques des tests:**
- **11 fichiers de tests** couvrant l'application
- **56 cas de test** au total

---

## Table des matières

1. [Tests Authentification (z_auth_test.spec.js)](#1-tests-authentification-z_auth_testspecjs)
2. [Tests Événements (events_test.spec.js)](#2-tests-événements-events_testspecjs)
3. [Tests Équipements (equipments_test.spec.js)](#3-tests-équipements-equipments_testspecjs)
4. [Tests Employés (people_test.spec.js)](#4-tests-employés-people_testspecjs)
5. [Tests Équipes (teams_test.spec.js)](#5-tests-équipes-teams_testspecjs)
6. [Tests Timeline/Gantt (timeline_gantt_test.spec.js)](#6-tests-timelinegantt-timeline_gantt_testspecjs)
7. [Tests Paramètres (settings.test.spec.js)](#7-tests-paramètres-settingstestspecjs)
8. [Tests Exports (exports_test.spec.js)](#8-tests-exports-exports_testspecjs)
9. [Tests Carte - Interface (map/map.spec.js)](#9-tests-carte---interface-mapmapspecjs)
10. [Tests Carte - Timeline (map/timeline.spec.js)](#10-tests-carte---timeline-maptimelinespecjs)
11. [Tests Carte - Toolbox (map/toolbox.spec.js)](#11-tests-carte---toolbox-maptoolboxspecjs)

---

## Résumé par Module

| Module | Fichier | Nb Tests | Criticité | Description |
|--------|---------|----------|-----------|-------------|
| Authentification | z_auth_test.spec.js | 7 | 🔴 Haute | Connexion, déconnexion, gestion mot de passe |
| Événements | events_test.spec.js | 5 | 🔴 Haute | CRUD projets/événements, validation dates |
| Équipements | equipments_test.spec.js | 2 | 🟡 Moyenne | Liste et création d'équipements |
| Employés | people_test.spec.js | 4 | 🟡 Moyenne | CRUD employés, recherche |
| Équipes | teams_test.spec.js | 4 | 🟡 Moyenne | CRUD équipes, validation numéros uniques |
| Timeline/Gantt | timeline_gantt_test.spec.js | 7 | 🔴 Haute | Diagramme Gantt, affichage planning |
| Paramètres | settings.test.spec.js | 3 | 🔴 Haute | Modification projet, suppressions |
| Exports | exports_test.spec.js | 3 | 🟡 Moyenne | Export PDF et Excel |
| Carte Interface | map/map.spec.js | 5 | 🔴 Haute | Navigation carte, recherche adresse |
| Carte Timeline | map/timeline.spec.js | 2 | 🟡 Moyenne | Frise chronologique interactive |
| Carte Toolbox | map/toolbox.spec.js | 13 | 🔴 Haute | Création géométries, mesures, parcours |

**Légende criticité:**
- 🔴 **Haute**: Fonctionnalités critiques affectant le cœur métier
- 🟡 **Moyenne**: Fonctionnalités importantes mais non bloquantes
- 🟢 **Basse**: Fonctionnalités secondaires ou utilitaires

---

## 1. Tests Authentification (z_auth_test.spec.js)

### 1.1 Description
Tests du système d'authentification incluant la connexion, déconnexion et la gestion du mot de passe.

### 1.2 Environnement de Test
- **Framework**: Playwright
- **Mode**: Serial (exécution séquentielle)
- **Fixtures**: login (helper d'authentification)

### 1.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 1.1 | loads auth page | Vérifie affichage page connexion | Accès page / | Formulaire visible | Champs username/password + bouton |
| 1.2 | empty fields fails | Validation champs vides | Submit sans données | Message erreur | "Tous les champs sont requis" |
| 1.3 | invalid username/password fails | Identifiants invalides | Login avec mauvais credentials | Erreur authentification | "Nom d'utilisateur ou mot de passe invalide" |
| 1.4 | admin logs in | Connexion réussie admin | Login valide | Accès dashboard | Boutons navigation visibles |
| 1.5 | logging off | Déconnexion | Clic déconnexion | Retour login | Formulaire connexion visible |
| 1.6 | change password mismatch fails | Mots de passe différents | Nouveau mdp ≠ confirmation | Erreur validation | "Les mots de passe ne correspondent pas" |
| 1.7 | change password success | Changement mdp réussi | Nouveau mdp valide | Confirmation succès | "Mot de passe modifié avec succès !" |

### 1.4 Scope
✅ **Inclus:**
- Flux complet connexion/déconnexion
- Validation formulaires
- Changement de mot de passe

---

## 2. Tests Événements (events_test.spec.js)

### 2.1 Description
Tests de gestion des événements/projets: création, liste, recherche et navigation.

### 2.2 Environnement de Test
- **Fixtures**: login, createEvent
- **BeforeEach**: Authentification automatique

### 2.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 2.1 | loads events list | Affichage liste événements | Navigation vers Événements | Page chargée | Titre + recherche + bouton création |
| 2.2 | create new event success | Création événement | Formulaire complet + submit | Événement créé | Confirmation + apparition dans liste |
| 2.3 | create event date validation fails | Validation dates | Date fin < date début | Erreur validation | "La date de début doit être antérieure" |
| 2.4 | filter events by name | Recherche événements | Saisie dans recherche | Filtrage dynamique | Résultats filtrés / message vide |
| 2.5 | navigate to event details | Navigation vers détails | Clic sur carte événement | Page détails | URL projet + nom affiché |

### 2.4 Scope
✅ **Inclus:**
- CRUD basique (Create, Read)
- Validation des dates
- Recherche dans la liste

❌ **Hors Scope:**
- Affichage événement passés, en cours, à venir
- Vérification du dernier événement visité


---

## 3. Tests Équipements (equipments_test.spec.js)

### 3.1 Description
Tests du catalogue d'équipements utilisables dans les mesures de sécurité.

### 3.2 Environnement de Test
- **BeforeEach**: Login + navigation vers page Equipements

### 3.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 3.1 | equipment page display | Affichage page équipements | Navigation vers Équipements | Page chargée | Titre + recherche + bouton création |
| 3.2 | create equipment flow | Création équipement | Modal + formulaire + submit | Équipement créé | Confirmation + apparition dans liste |
| 3.3 | delete equipment flow | Suppression d'un équipement | Modal + submit | Équipement supprimé | Confirmation + disparition dans liste |

### 3.4 Scope
✅ **Inclus:**
- Affichage liste
- Création équipement
- Suppression équipement

❌ **Hors Scope:**
- Recherche d'équipements dans la liste
- Création de différents types (ligne, point)

---

## 4. Tests Employés (people_test.spec.js)

### 4.1 Description
Tests de gestion des employés: CRUD complet et recherche.

### 4.2 Environnement de Test
- **BeforeEach**: Login + navigation vers page Employés

### 4.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 4.1 | create new person success | Création employé | Formulaire + submit | Employé créé | Confirmation + carte visible avec données |
| 4.2 | edit person flow | Modification employé | Création + édition | Données mises à jour | "Informations mises à jour" + nom modifié |
| 4.3 | delete person flow | Suppression employé | Création + suppression | Employé supprimé | Confirmation + carte cachée |
| 4.4 | filter people by search | Recherche employés | Création 2 employés + recherche | Filtrage correct | 1 visible, 1 caché |

### 4.4 Scope
✅ **Inclus:**
- CRUD complet (Create, Read, Update, Delete)
- Recherche dans la liste

❌ **Hors Scope:**
- Validation email (format) et champs requis

---

## 5. Tests Équipes (teams_test.spec.js)

### 5.1 Description
Tests de gestion des équipes: création, édition, suppression et validation.

### 5.2 Environnement de Test
- **Fixtures**: createEvent (chaque test crée un événement dédié)
- **BeforeEach**: Login + création événement + navigation équipes

### 5.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 5.1 | should create a new team successfully | Création équipe | Formulaire + submit | Équipe créée | Carte équipe visible avec numéro |
| 5.2 | should prevent duplicate team numbers | Validation numéro unique | 2 créations avec même numéro | Erreur validation | "Le numéro d'équipe #X est déjà utilisé" |
| 5.3 | should edit team name and number | Édition inline | Modification nom et numéro | Données mises à jour | Nouvelles valeurs affichées |
| 5.4 | should delete a team | Suppression équipe | Création + suppression | Équipe supprimée | Carte cachée |

### 5.4 Scope
✅ **Inclus:**
- CRUD basique (Create, Read, Update, Delete)
- Validation unicité numéro

❌ **Hors Scope:**
- Gestion des membres (ajout/retrait)
- Recherche d'équipes
- Qr code d'import du planning 
- Téléchargement du pdf de planning

---

## 6. Tests Timeline/Gantt (timeline_gantt_test.spec.js)

### 6.1 Description
Tests du diagramme de Gantt affichant le planning des mesures de sécurité.

### 6.2 Environnement de Test
- **BeforeEach**: Login + création équipement temporaire + création événement
- **Helper**: ensureEquipment (crée équipement avec timestamp unique)

### 6.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 6.1 | should navigate to timeline tab | Navigation timeline | Clic onglet Timeline | Page chargée | URL + boutons vue (Jour, Semaine) |
| 6.2 | should switch view modes correctly | Changement de vue | Clics sur Semaine, Mois, Jour | Modes changent | Pas d'erreur |
| 6.3 | should add a measure on map and see it in timeline | Ajout mesure visible timeline | Création mesure carte + nav timeline | Mesure affichée | Nom équipement visible |
| 6.4 | should show empty timeline initially | Timeline vide | Navigation timeline sans mesures | Aucune tâche | Équipement non visible |
| 6.5 | should navigate weeks in Hour view | Navigation temporelle | Vue Heure + flèches navigation | Plage change | Texte date différent |
| 6.6 | should open measurement details when clicking on a task | Détails mesure | Clic sur tâche timeline | Modal détails | Popup visible |
| 6.7 | should display legend info | Affichage légende | Vue Heure | Légende visible | Texte "Interaction" présent |

### 6.4 Scope
✅ **Inclus:**
- Navigation et changement de vues
- Affichage des mesures
- Interaction basique (clic détails)

❌ **Hors Scope:**
- Édition depuis la timeline 
- Adaptation de l'affichage aux dates et/ou équipes d'installation/désinstallation

---

## 7. Tests Paramètres (settings.test.spec.js)

### 7.1 Description
Tests de la page paramètres: modification projet et zone de danger (suppressions).

### 7.2 Environnement de Test
- **BeforeEach**: Login + création événement + navigation settings

### 7.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 7.1 | should update project details successfully | Modification détails projet | Changement nom/description/dates + save | Événement mis à jour | Confirmation + valeurs persistées |
| 7.2 | should delete all teams | Suppression équipes | Bouton + confirmation | Toutes équipes supprimées | "Toutes les équipes ont été supprimées !" |
| 7.3 | should delete the project and redirect | Suppression projet | Bouton + confirmation | Projet supprimé + redirection | Confirmation + URL /projects |

### 7.4 Scope
✅ **Inclus:**
- Modification détails projet
- Suppressions danger zone (équipes, projet)

❌ **Hors Scope:**
- Validation modifications (dates incohérentes)
- Annulation des modifications

---

## 8. Tests Exports (exports_test.spec.js)

### 8.1 Description
Tests des fonctionnalités d'export: PDF, Excel et synchronisation mobile.

### 8.2 Environnement de Test
- **BeforeEach**: Login + création événement + navigation settings

### 8.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 8.1 | export page display | Affichage page export | Navigation settings | Boutons export visibles | PDF, Excel, Mobile Send/Receive |
| 8.2 | pdf export | Génération PDF | Clic Export PDF + options + génération | PDF généré | Loader visible puis caché |
| 8.3 | excel export | Génération Excel | Clic Export Excel | Téléchargement Excel | Fichier .xlsx téléchargé |

### 8.4 Scope
✅ **Inclus:**
- Export PDF basique
- Export Excel basique
- Interface import/export mobile

❌ **Hors Scope:**
- Options de personnalisation PDF
- Qr code du mobile

---

## 9. Tests Carte - Interface (map/map.spec.js)

### 9.1 Description
Tests de l'interface générale de la carte: affichage, navigation, recherche d'adresse.

### 9.2 Environnement de Test
- **Fixture**: mapContext (setup automatique carte + événement)

### 9.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 9.1 | Should display project header information | En-tête projet | Chargement carte | Infos projet affichées | Nom événement + dates formatées |
| 9.2 | Should allow address search and result selection | Recherche adresse | Saisie "Strasbourg" + sélection | Résultat appliqué | Input rempli + bouton clear visible |
| 9.3 | Should clear the search input when clicking the X button | Clear recherche | Saisie + clic X | Input vidé | Input vide + bouton caché |
| 9.4 | Should toggle the sidebar visibility | Toggle sidebar | Clic masquer/afficher | Sidebar toggle | Boutons alternés |
| 9.5 | Should open and close the equipment filter dropdown | Filtre équipements | Clic bouton filtre | Dropdown toggle | Options visibles/cachées |

### 9.4 Scope
✅ **Inclus:**
- Affichage interface
- Recherche adresse / Nettoyage de la barre de recherche
- Ouvrir/fermer liste des mesures
- Ouverture du filtre par équipements

❌ **Hors Scope:**
- Interactions avancées carte (Zoom, Pan, Rotation)
- Séléction de filtres
- Séléction d'une mesure pour ouvrir la mesure

---

## 10. Tests Carte - Timeline (map/timeline.spec.js)

### 10.1 Description
Tests de la frise chronologique interactive sur la carte.

### 10.2 Environnement de Test
- **Fixture**: mapContext

### 10.3 Tests Réalisés

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 10.1 | Should handle timeline visibility | Toggle timeline | Clic afficher/masquer | Timeline visible/cachée | Bouton Play visible/caché |
| 10.2 | Should handle play button and date input | Contrôles timeline | Play/Pause + saisie date | Lecture contrôlée | Pause visible + date valide |

### 10.4 Scope
✅ **Inclus:**
- Toggle visibilité
- Contrôles basiques Play/Pause
- Saisie date manuelle

❌ **Hors Scope:**
- Animation automatique complète
- Vitesse de lecture


---

## 11. Tests Carte - Toolbox (map/toolbox.spec.js)

### 11.1 Description
Tests des outils de création sur la carte: géométries, points d'attention, parcours, mesures de sécurité.

### 11.2 Environnement de Test
- **Fixture**: mapContext
- **Helper**: formatForInput (conversion dates)

### 11.3 Tests Réalisés

#### Géométries

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 11.1 | Should open geometry panel, customize style, and create a Polygon | Création polygone stylisé | Ouverture panel + style + dessin + validation | Polygone créé | Réponse API 2xx + confirmation |
| 11.2 | Should switch geometry type and create a Line | Création ligne | Switch vers Ligne + dessin + validation | Ligne créée | Confirmation "Géométrie enregistrée !" |
| 11.3 | Should show validation error when creating a Polygon with insufficient points (< 3) | Validation polygone | Dessin 2 points + validation | Erreur affichée | "Un polygone doit avoir au moins 3 points" |
| 11.4 | Should show validation error when creating a Line with insufficient points (< 2) | Validation ligne | Dessin 1 point + validation | Erreur affichée | "Une ligne doit avoir au moins 2 points" |
| 11.5 | Should prevent deleting a point if Polygon becomes invalid (< 3 points) | Protection polygone | Tentative suppression point | Erreur affichée | "Un polygone doit avoir au moins 3 points" |

#### Points d'Attention

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 11.6 | Should create a Point of Attention | Création point | Ouverture panel + nom + clic carte + validation | Point créé | Confirmation "Point d'attention enregistré !" |

#### Parcours

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 11.7 | Should configure and create a Path with speeds and dates | Création parcours | Config (nom, date, vitesses) + dessin + validation | Parcours créé | Confirmation "Parcours enregistré !" |
| 11.8 | Should show validation error for invalid Path configuration | Validation parcours | Vitesse min > max + validation | Erreur affichée | "La vitesse maximale doit être supérieure" |

#### Mesures de Sécurité

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 11.9 | Should create a single point measure (Option 1: No Equipment) | Mesure point unique | Panel + option 1 + clic + validation | Mesure créée | Confirmation "Mesure ajoutée !" |
| 11.10 | Should create a polyline measure (Option 2: First Equipment) | Mesure polyline | Panel + équipement + dessin ligne + validation | Mesure créée | Confirmation "Mesure ajoutée !" |

#### Édition et Modes

| # | Nom du Test | Description | Actions | Résultat Attendu | Assertions Clés |
|---|------------|-------------|---------|------------------|-----------------|
| 11.11 | Should clear current drawing on Cancel and prevent submission | Annulation dessin | Dessin + annulation + tentative validation | Pas de requête | Aucune requête POST |
| 11.12 | Should display correct banner text when switching modes | Bannières modes | Changements de modes | Textes corrects | Textes spécifiques à chaque mode |
| 11.13 | Should edit an existing geometry's properties (Title & Description) | Édition géométrie | Création + mode édition + sélection + modif + validation | Géométrie modifiée | Réponse PATCH 2xx + confirmation |

### 11.4 Scope
✅ **Inclus:**
- Création basique de tous types d'éléments (Polygone, Ligne, Point, Parcours, Mesure)
- Validation des contraintes de création (Points minimum, vitesses)
- Édition simple des propriétés
- Changement de modes et UI
- Annulation en cours de création

❌ **Hors Scope:**
- Suppression de géométries
- Couleurs des géométries

---

## Annexe : Configuration Globale

### Technologies
- **Langage:** JavaScript
- **Framework Frontend:** React (avec Vite)
- **Framework de test:** Playwright
- **Navigation:** React Router (hash)
- **Carte:** Leaflet (via React-Leaflet)
- **Stockage:** LocalStorage 
- **Timeline Gantt** : gantt-task-react
- **Icônes** : Lucide React
- **Qr Code** : QrCode React
- **Style** : Tailwind CSS
- **Pop-up** : Sweet Alert 2



### Structure des Tests
```
tests/
├── fixtures.js                      # Helpers communs
├── z_auth_test.spec.js             # Auth
├── events_test.spec.js             # Gestion événements
├── equipments_test.spec.js         # Catalogue équipements
├── people_test.spec.js             # Gestion employés
├── teams_test.spec.js              # Gestion équipes
├── timeline_gantt_test.spec.js     # Timeline Gantt
├── settings.test.spec.js           # Paramètres projet
├── exports_test.spec.js            # Exports PDF/Excel
└── map/
    ├── map.spec.js                 # Interface carte
    ├── timeline.spec.js            # Frise chronologique
    └── toolbox.spec.js             # Outils de création
```

**Date de création**: 14 janvier 2026  
**Version**: 1.0 
**Auteur**: Équipe StrasCode Web
