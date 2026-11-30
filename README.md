# Capoeira Songs — v0.1.0

Première version web responsive du carnet de chants de capoeira. Application locale et autonome, sans compte, sans dépendances externes et sans collecte de données.

## Lancement

Prérequis : Node.js 20 ou supérieur. Dans le dossier du projet :

```sh
npm run dev
```

Ouvrir http://localhost:5173. Aucun `npm install` n'est nécessaire. `npm test` exécute les tests du modèle. Le serveur écoute uniquement en local, avec le port configurable via PORT.

## Fonctionnalités

- Bibliothèque, recherche insensible aux accents, filtres par type, tag et statut.
- Fiches avec couplets, chœurs, introductions, affichage optionnel des traductions et 13 langues sélectionnables (portugais original inclus). Les quatre chants de démonstration ont des traductions FR, EN et ES ; les autres langues peuvent être saisies dans l'éditeur.
- Favoris, flags de progression sur le chant et chaque section.
- Création, duplication, modification des copies personnelles, réorganisation des sections, métadonnées de provenance et droits.
- Groupes locaux, répertoires de chants et recherche par code de groupe sur le même appareil uniquement.
- Persistance locale et import/export JSON. Une sauvegarde importée remplace les données locales après confirmation.

## Structure

- `src/model.js` : modèle de données, recherche, validation, exemples originaux.
- `src/storage.js` : persistance et export ; couche à remplacer par une API ultérieurement.
- `src/app.js` : navigation et interface.
- `src/style.css` : mise en page responsive.
- `server.mjs` : serveur de développement minimal, pas destiné à la production.
- `tests/model.test.js` : tests unitaires.

## Limites et suite

Les quatre textes sont **des exemples originaux fictifs**, non des chants traditionnels authentifiés. Avant de constituer un catalogue réel, recenser les sources, vérifier les droits des paroles et traductions, enregistrer la provenance et distinguer les variantes. Aucun scraping n'est inclus.

Cette version ne comporte ni serveur de données ni authentification, ni invitations distantes ni synchronisation. Les codes de groupe permettent seulement de retrouver un groupe existant sur cet appareil. La langue choisie concerne les traductions, l'interface est en français. Les données sont stockées dans localStorage, il est conseillé d'exporter régulièrement.

Étapes suivantes : API et base PostgreSQL ; gestion des comptes et autorisations de groupe ; imports documentés et dédoublonnage ; traduction multilingue validée ; audio et mode roda ; PWA et application iOS/Android avec Capacitor (ou client natif utilisant la même API).

## Versionnage

Après extraction, copier le contenu dans le clone du dépôt puis :

```sh
git add .
git commit -m "feat: initial web prototype"
git push origin main
```

Ne pas écraser de fichiers existants sans les examiner.
