# Capoeira Songs — v0.3.1

Carnet de roda web. Sous Windows, double-cliquer sur `Capoeira Songs.bat` depuis le clone du dépôt : Git met à jour main en avance rapide, démarre Node et ouvre le navigateur. Git et Node 20+ nécessaires. Le lanceur n'écrase pas les changements locaux. Sinon `npm run dev`, puis http://localhost:5173. `npm test` exécute les tests du modèle.

## Catalogue

409 fiches bibliographiques de chants ou variantes repérés dans quatre répertoires publics : Música de Capoeira (https://www.musicadecapoeira.org/); Aprenda Capoeira (https://www.aprenda-capoeira.com/fr/cantigas); FICA Study Group Montréal (https://jogodeangola-mtl.com/en/music/); Dendê Arts (https://dendearts.com/songbook/). Les titres normalisés identiques sont rapprochés ; les titres distincts peuvent correspondre à des variantes du même chant. Types renseignés lorsqu'explicitement identifiés ; le reste est classé Autre. Tags indicatifs déduits des titres. Pas de paroles ni traductions copiées, car droits et variantes à vérifier. Liens vers les répertoires, pas toujours vers une fiche individuelle. Quatre textes fictifs de démonstration sont accessibles via le filtre Démonstrations. Ajout de paroles personnelles via l'éditeur ou copie d'une référence. Les traductions sont saisissables dans 12 langues en plus du portugais.

## Interface

Recherche sans accents (raccourci /), filtres, pagination, favoris, flags par chanson et section, groupes locaux, lecture agrandie en mode roda, mémorisation avec couplets masqués, import/export JSON. Mise en page responsive. La migration ajoute les références au stockage existant sans écraser les chansons personnelles. Aucun serveur de données, compte, partage distant ou traduction automatique. L'import JSON remplace les données personnelles après confirmation et réintègre le catalogue.

## Développement

`src/catalog.js` catalogue bibliographique ; `src/model.js` modèle ; `src/storage.js` stockage ; `src/app.js` interface ; `src/style.css` design. `server.mjs` serveur local uniquement. Prochaines étapes : corpus de paroles autorisées, sources individuelles, traductions validées, audio et prononciation, comptes et groupes partagés, PWA puis mobile.


## RODA. — v0.3.0

Refonte sombre : navigation horizontale, répertoire en liste, recherche dans les titres, paroles et traductions, accès direct aux chants disponibles, lecteur roda. Neuf chants traditionnels avec des versions de pratique (certaines abrégées), traductions originales indicatives FR/EN/ES et Camugerê dans les douze langues cibles. Les références historiques restent intactes. Les paroles sont sourcées et identifiées comme traditionnelles dans les sources ; aucune piste audio ou arrangement reproduit. Validation par un mestre recommandée. La migration conserve les identifiants existants lorsque possible, et ajoute les chants manquants.

## v0.3.1

Les couplets et chœurs sont numérotés indépendamment ; les répétitions d'un même chœur gardent le même numéro. Un seul statut d'apprentissage par chanson, accessible dans l'en-tête. Les statuts de section anciens sont migrés vers le chant si aucun statut global n'existe : à apprendre prioritaire, puis à revoir, maîtrisé uniquement si toutes les sections étaient maîtrisées.

## v0.4.0

Top 5 personnel du mois : notes de 1 à 5, une note par chanson et par mois local, modifiable et supprimable ; classement par note décroissante puis date. Aucun vote fictif. Les données sont locales et incluses dans les sauvegardes. Les titres sans paroles restent dans les données mais sont cachés du catalogue et les liens externes de lecture supprimés. Cinq versions de plus classées domaine public par leurs sources, soit 14 versions traditionnelles intégrées ; traductions indicatives FR/EN/ES. Une qualification juridique indépendante et une validation musicale restent à faire.

## v0.5.0 — Brasil

Palette verte, jaune et bleue, 41 chants traditionnels intégrés, dont 27 nouvelles versions. Le catalogue de références n’est plus chargé ni distribué en tant que catalogue actif ; les anciennes références associées à des favoris, groupes ou statuts restent invisibles afin de préserver les données locales. Les démonstrations ne sont plus chargées pour une installation neuve.

### Attribution du lot Montpellier

*Cancioneiro da Capoeira Angola*, Treinel Pierre (GCALV), association Salade Culturelle, 2e édition 2018 mise à jour avril 2020 : https://capoeira-angola-montpellier.org/wp-content/uploads/2020/04/cancionero_capoeira_angola_2020_v2-1.pdf. Licence du recueil : CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/). Adaptations : retrait des appels de notes, segmentation, traductions originales indicatives. Le lot tiré de ce recueil est réservé à une utilisation non commerciale et au partage sous la même licence. Cette licence ne vaut pas autorisation pour d’éventuelles compositions de tiers : les chansons avec attribution contradictoire ont été écartées ; une vérification indépendante reste nécessaire avant publication commerciale. Les autres nouvelles chansons sont présentées comme domaine public par leur source individuelle. Aucune exhaustivité des traditions orales n’est revendiquée.

## v0.5.1 — import de recueils personnels

Réglages → Ajouter un recueil : choisir un fichier JSON de format `capoeira-songs-collection`, version 1, contenant un tableau `songs` conforme au modèle. L'import ne remplace pas les notes, statuts, favoris, groupes ou chants existants. Les identifiants déjà présents et les paroles identiques après normalisation sont ignorés ; les versions de même titre restent distinctes. Les genres Samba de roda et Maculelê sont disponibles. Le fichier extrait du *Capoeira Song Compendium*, Mathew Brigham (Espaguete), mai 2006, fourni par l'utilisateur, est destiné à l'import local et n'est pas redistribué avec le dépôt. Le recueil demande une distribution gratuite sans exploitation commerciale. L'import ne crée pas de traductions artificielles.
