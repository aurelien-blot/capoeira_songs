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

Réglages → Ajouter un recueil : choisir un fichier JSON de format `capoeira-songs-collection`, version 1, contenant un tableau `songs` conforme au modèle. L'import ne remplace pas les notes, statuts, favoris, groupes ou chants existants. Les identifiants déjà présents et les paroles identiques après normalisation sont ignorés ; les versions de même titre restent distinctes. Les genres Samba de roda et Maculelê sont disponibles. Le contenu portugais extrait du Compendium fourni par l'utilisateur est désormais intégré au catalogue livré avec le dépôt. Le recueil demande une distribution gratuite sans exploitation commerciale. L'import ne crée pas de traductions artificielles.
# Catalogue livré automatiquement (0.6.1)

Le catalogue de paroles portugaises extrait des pièces jointes est publié dans
`src/generated/catalog.json`, à la demande de l'utilisateur. Le rapport est dans
`src/generated/report.json`. Le dépôt est public ; les droits des compositions
restent non vérifiés et aucune qualification de domaine public n'est attribuée.
Les PDF originaux, configurations et fichiers personnels restent ignorés par Git.

Le BAT récupère le catalogue avec la mise à jour de `main`. Aucun import manuel,
PDF ni Python n'est nécessaire sur une nouvelle installation pour lire les chants.
Le catalogue s'ajoute automatiquement aux données du navigateur. L'origine reste
`http://localhost:5173` pour conserver les favoris et les notes.

La régénération depuis les PDF reste facultative : elle se déclenche uniquement
si les documents existent dans `private/sources/`. Elle requiert Python 3 et
`pdfplumber` (`python -m pip install pdfplumber`). `CAPOEIRA_PYTHON` ou le fichier
ignoré `private/local-config.json` permettent de préciser `python` et `sources`.
`CAPOEIRA_SOURCES` permet aussi de choisir le dossier des documents.

Sources reconnues :

- `Carnet-chants-Angoleiros-do-Mar-Cherbourg.pdf`
- `capoeira_songbook.pdf`
- `basic_list_of_songs.pdf`
- `Cançao-de-Capoeira.pdf`
- `capoeira_lyrics.pdf`
- `Capoeira_Compendium_Portugais.json`, ou, s'il est absent,
  `Capoeira_Song_Compendium_Version_1.0_International.pdf`.

Les profils d'extraction lisent les colonnes dans l'ordre, repèrent les titres,
les caractères gras et les mentions CORO. Ils excluent les traductions, les
annexes de prononciation et les chants d'anniversaire. Le texte portugais extrait
est conservé dans `sourceText` et consultable dans la fiche. Les mentions CORO
sans réponse explicite sont conservées comme instructions : aucune réponse
n'est inventée. Le découpage musical reste indicatif et ne vaut pas une édition
relue de chaque chant. Les attributions figurant dans les titres sont conservées,
ainsi que le nom du recueil, les pages et l'empreinte SHA-256 du document.
Les traductions nouvelles ne sont pas produites par ce traitement.

Les doublons sont comparés sur les paroles complètes, après normalisation Unicode
NFC et des espaces seulement. Accents, ponctuation et variantes restent distincts.
Les provenances des doublons sont réunies. La migration est additive : elle garde
les identifiants existants, favoris, notes personnelles, évaluations mensuelles,
statuts, groupes et versions éditées. Restaurer une sauvegarde réapplique aussi
le catalogue local automatiquement. Les anciens chants locaux sont conservés
si une extraction ultérieure change leur identifiant, pour ne perdre aucune donnée.

`src/generated/report.json` contient les nombres exacts de fiches extraites,
doublons, variantes de titre, exclusions et lignes non affectées, par document.
Les nombres désignent des versions de texte, pas un nombre certifié d'œuvres.
L'absence d'un document est indiquée dans ce rapport. Sans aucun document local,
le catalogue livré reste disponible ; avec des documents mais sans extracteur
fonctionnel, le lancement signale l'erreur au lieu de prétendre les avoir intégrés.

Vérification : `npm test` et `python -m unittest discover -s tests -p test_extraction.py`.
Les tests utilisent des textes synthétiques. Un contrôle supplémentaire du corpus
réel vérifie aussi les données livrées.

Mesure sur les pièces jointes traitées le 30 novembre 2026 :

| Document | Fiches retenues avant dédoublonnage |
| --- | ---: |
| Carnet Angoleiros do Mar Cherbourg | 90 |
| Capoeira Songbook | 49 |
| Basic List of Songs | 15 |
| Canção de Capoeira | 18 |
| Capoeira Lyrics | 174 |
| Compendium, PDF de secours | 130 |
| Total | 476 |

Six fiches d'anniversaire exclues (une par document). Après regroupement de
19 doublons exacts : 457 versions et 3 320 sections ; 108 fiches partagent un titre
normalisé avec une fiche antérieure, indicateur non exhaustif de variantes.
Une version est déjà dans le catalogue de base : 456 ajouts, soit 497 fiches et
3 546 sections au total. Ces chiffres ne certifient pas une relecture exhaustive
des chants. Le JSON de l'ancienne conversation n'était pas accessible sur cet
ordinateur ; sa contribution a été reconstruite à partir du PDF original retrouvé.

## v0.6.2

Bloc Informations retiré des fiches ; attribution conservée dans les données et les crédits des réglages. Nettoyage des tags « Recueil personnel » et « Recueils personnels », y compris sur les sauvegardes et à l'import. Mémoire de traduction à partir des traductions rédigées existantes et de 29 expressions supplémentaires dans 12 langues ; correspondance sur sections ou lignes complètes uniquement, sans écraser les traductions existantes. Traduction locale facultative des sections manquantes via l'API Translator de Chrome, si disponible, avec cache IndexedDB et indication automatique. Les traductions de tout le corpus ne sont pas préproduites. Aucune traduction anglaise des recueils reprise.

## v0.6.3 — Audit des doublons et des paroles

Audit de 498 entrées, 5 doublons sûrs fusionnés après corrections. Les variantes de même titre ne sont pas supprimées. Les anciennes références sont réassociées aux fiches conservées (favoris, groupes, statut le plus prudent, note mensuelle la plus récente). Les copies éditables sont exclues de la fusion. Trois corrections de formatage documentées : Boa viagem (Cherbourg p. 17), Eu Aprendi Capoeira (Capoeira Lyrics p. 25), Xô xô meu canario (deux recueils). Rapport : `src/generated/audit-report.json`. Jatobá identifié dans des répertoires externes avec une attribution à Mestre Muito Tempo ; non intégré faute de texte fourni ou de droits établis. Vérification externe intégrale du corpus non effectuée.
