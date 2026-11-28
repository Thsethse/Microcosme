# BIO-EPURE-03-L04-R02 — Pigmentation globale intégrée

La pigmentation est disponible dans **Création → Pigmentation de la peau**. Le moteur partagé applique les règles validées du lot 04 R01 aux portraits, aux corps et aux miniatures de l’atelier et des fiches habitants. La référence **04 Beige doré à tonalité 50 %** reprend le chemin de rendu historique à l’octet près.

Les deux valeurs de peau sont communes aux bases H/F de l’atelier. Les nouvelles sauvegardes les conservent dans des formats versionnés. À la restauration, les anciens formats complets reçoivent `300/11` et `50` et gardent leurs autres données. [Preview complète](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r02/) · [PR nº 85 en brouillon](https://github.com/Thsethse/Microcosme/pull/85)

## Base de travail

La branche `codex/bio-epure-03-l04-r02` part de `505c608ecc6a3b331d9cb695d263380d2ba45ad2`, tête de `docs/bio-epure-03-l04-r02`. Git et l’API GitHub confirment deux commits documentaires depuis la tête de la PR nº 84 `2e78e14da19c1ebaaf1085fa3d70eafc45d686bb`. Le rapport R01 correspond au blob contractuel `4b455984a80b6db9fedd5fb5e3e79467b0a82311`. [Contrat maître](../CONTRAT_MAITRE.md) · [Contrat lot 04](../CONTRAT_LOT_04.md) · [Mission R02](../MISSION_LOT_04_R02.md) · [Arbitrages validés](ARBITRAGES_R01.md) · [Rapport R01](RAPPORT_R01.md) · [Rapport du lot 03](../l03/RAPPORT_R02.md) · [BIO-SOCLE-01](https://github.com/Thsethse/Microcosme/blob/docs/bio-socle-01/docs/ai/bio-socle-01/CONTRAT.md)

## Rendu et commandes

- Les modules partagés de couleur et de peinture reprennent les douze ancres, l’interpolation affine OKLab, `s=(T−50)/50×(0,64+0,36×sin(π×P/100))`, le déplacement `(0,−0,012s,+0,0135s)`, la compression de chroma à clarté constante et l’encodage sRGB sur 8 bits. L’étude R01 reconstruite utilise la même source. La publication R01 reste disponible avec son propre manifeste. [Couleurs](../../../../bio-yeux-01/skin-colour.mjs) · [Peinture](../../../../bio-yeux-01/skin-paint.mjs)
- Le compositeur propage l’aplat aux surfaces du visage et du corps, puis applique les dérivations locales validées, dont la marge des reflets du nez, les paupières, les ombres corporelles, les aréoles, les marques et les cicatrices. Géométrie, masque, opacité, contraste interne et simplifications des petites échelles utilisent les solveurs existants. Les encres des cheveux, sourcils, cils, pilosité, yeux et du maquillage restent indépendantes. Les fonds ivoire et ardoise partagent les mêmes encres. [Compositeur](../../../../bio-yeux-01/render.mjs)
- Les boutons du nuancier affichent les douze noms du contrat et leur teinte. Leur sélection pose l’ancrage exact `i×100/11` et remet la tonalité à 50. Le curseur de pigmentation avance par dixièmes et conserve la tonalité. Le curseur de tonalité avance par pas entiers, avec les repères **0 Rosée**, **50 Naturelle** et **100 Dorée**. Le bouton de retour ne touche qu’à la tonalité. Les valeurs importées entre deux pas restent intactes jusqu’à une édition du curseur concerné. L’interface arrondit son texte d’affichage tout en gardant l’état numérique exact. [Commande de peau](../../../../bio-yeux-01/skin-editor.mjs)
- La peau suit le personnage lors des changements de base, de morphologie, d’espace, de teinte de cheveux et des tirages ciblés. L’atelier neuf utilise le neutre historique. Les comparatifs de réglages utilisent la peau courante lorsqu’ils isolent un calque. Les planches de référence, le dessin de comparaison intitulé **Historique**, les gabarits hérités et les quatre teintes d’étude gardent leur peinture propre. [Atelier](../../../../bio-yeux-01/app.mjs) · [Teintes d’étude](../../../../bio-yeux-01/marks-study.mjs)

## Versions de données et de rendu

| Document | Ancienne version | Version avec pigmentation | Écriture de la peau |
| --- | --- | --- | --- |
| `microcosme.appearance` | v1 à v22 | **v23** | Bloc de premier niveau `"skin": {"version": 1, "pigmentation": 27.272727272727273, "tonality": 50}`. Les autres blocs gardent leurs clés et leurs validations. |
| `microcosme.workshop` | v1 | **v2** | Peau une seule fois, dans `active.skin` de l’apparence v23. `inactiveBodies` contient les réglages corporels séparés. `historicalSource` reste la source d’origine lorsqu’elle existe. |
| `microcosme.adult-resident` | v1 | **v2** | `biology.skin` contient uniquement `pigmentation` et `tonality`. La version est portée par la fiche. `identity`, `history`, `generation`, `physical`, `acquired` et `voluntary` gardent leur contenu. |

Le moteur de peinture a sa version indépendante `bio-epure-03-l04-svg@1`. L’atelier et l’apparence complète peuvent aussi déclarer `bio-epure-03-l04-svg@1/historical-eyes` pour conserver la projection des yeux d’une ancienne enveloppe. La v2 d’atelier vérifie la concordance entre le profil déclaré par l’enveloppe et le `renderer` de l’apparence. Le résident v2 projette avec la version de peinture actuelle. Un appel explicite de l’ancien profil avec une peau non neutre donne un diagnostic. Les couleurs calculées, les noms d’ancres, le fond et les SVG ne font pas partie des sauvegardes. [Apparence](../../../../bio-yeux-01/appearance.mjs) · [Atelier](../../../../bio-yeux-01/workshop-archive.mjs) · [Fiche habitant](../../../../bio-yeux-01/resident.mjs) · [Profils de rendu](../../../../bio-yeux-01/render-profile.mjs)

### Règles de migration

1. **Apparence complète v1 à v22.** Le lecteur valide d’abord le document avec ses règles historiques. La restauration dans le nouvel atelier complète la peau avec `{pigmentation: 300/11, tonality: 50}`. À l’export, la forme reconstruite utilise la v23 et reprend les demandes, valeurs effectives et latences validées. Les anciens réglages de poitrine restent dans leur provenance et les sources v18–20 restent dans l’enveloppe atelier quand elles sont présentes.
2. **Atelier H/F v1.** L’import préserve les deux mémoires corporelles et le profil des yeux déclaré. Le nouvel export écrit une enveloppe v2 avec le profil correspondant. Un document d’apparence autonome continue de ne porter que la base active. Un v22 autonome est toujours signalé comme ambigu sur l’ancien tracé du bassin. Le premier export sous forme d’enveloppe fixe le profil affiché, avec pointillé R02 comme auparavant.
3. **Fiche habitant v1.** La migration d’une fiche valide ajoute les deux valeurs neutres et incrémente la version. Elle ne reconstruit aucun trait ni historique par tirage. Une fiche v2 valide se relit sans conversion. Les mêmes identités et les trois projections des témoins sont conservées.
4. **Imports partiels.** Relire la sélection brute du catalogue ou un JSON de maquillage conserve la peau du personnage en cours. La fiche habitant et l’atelier restent deux supports distincts. Une fiche restaurée ne remplace pas le personnage de Création.
5. **Erreurs.** Un document récent sans bloc requis, avec bloc incomplet, valeur non numérique, non finie ou hors de `[0,100]`, version de bloc inconnue ou profil discordant est rejeté. La même validation est appliquée à l’export de données canoniques. Le neutre s’applique aux anciens formats valides. L’erreur d’import laisse en place le dernier état valide.

Les API de lecture permettent de vérifier ou de réexporter au format ancien en conservant les réglages d’origine. Le nouvel atelier active la migration par `migrateSkin: true` pour les imports complets. Les lecteurs historiques publiés avant ce lot ne peuvent pas charger les nouvelles versions. [Validation des valeurs](../../../../bio-yeux-01/skin-settings.mjs) · [Tests de migration](../../../../bio-yeux-01/tests/skin-integration.test.mjs)

## Matrice C01 à C10

| Critère | Vérification R02 |
| --- | --- |
| C01 · Douze références | Douze noms et hex dans Création. Positions exactes contrôlées après relecture de l’apparence v23, de l’atelier v2 et de la fiche habitant v2. 04 reste à `300/11`. |
| C02 · Progression | Balayage des **101 101 couples** de R01 reproduit. Clarté OKLab continue strictement décroissante à tonalité fixe. Les **402** remontées d’encodage restent au plus **0,202 point** sur `100×L`. |
| C03 · Tonalités | Directions rosée/dorée et amplitudes validées conservées. Les distances d’extrême à extrême restent de 2,27 à 3,75 unités OKLab × 100 aux ancres. |
| C04 · Clarté | Tonalité à `ΔL=0` théorique. Dérive maximale de **0,338 point** après quantification, aucun aplat échantillonné sorti du gamut. |
| C05 · Cohérence du corps | Même aplat tête, gabarit adulte et surface de poitrine, avec dérivations locales R01. Les porteurs H/F et leurs mémoires restaurent la même peau. |
| C06 · Contours | Les SVG sont identiques au changement de fond. Le contraste faible accepté pour 09 dorée sur ardoise reste proche de **1,07:1**. |
| C07 · Détails | Présence, géométrie et dérivations vérifiées aux extrêmes, dont reflets du nez, paupières, aréoles, plis, marques et cicatrices. Les détails discrets suivent leurs réglages natifs. |
| C08 · Indépendants | Groupes SVG, pigments, masques et opacités des calques indépendants stables. Maquillage, tirage ciblé et import partiel laissent la peau intacte. |
| C09 · Trois échelles | Portrait, corps et miniature de l’atelier et de la fiche utilisent la même peinture. Les trois SVG d’une fiche colorée sont comparés à froid. |
| C10 · Historique identique | 60 comparaisons complètes strictes entre le chemin historique et 04 / 50. Comparaison navigateur des 22 anciennes versions d’apparence avec la distribution sans pigmentation et des témoins v1 avant et après conversion. |

## Vérifications et publication

| Vérification | Résultat |
| --- | --- |
| Suites Node | **245 réussis, 0 échec** sur la suite complète. Les 238 tests de référence incluent R01. Les 7 tests de migration R02 couvrent v1–22, les deux profils d’atelier, les données précises et invalides, les témoins et les trois représentations. |
| Règles graphiques communes | **60 égalités strictes** pour 04 / 50 avec le compositeur. Les mesures JSON des **101 101 couples** se reproduisent à l’identique depuis le module partagé. |
| Comparaison avec le lot 03 publié | Chromium **151.0.7922.34** et WebKit **26.5** comparent chacun à l’identique les six SVG du démarrage H/F, aux trois échelles, à 04 / 50. |
| Comparaison des archives historiques | **66 SVG identiques par moteur**, soit trois vues pour chacune des 22 apparences. Les gabarits non adultes sont comparés dans le Laboratoire, où leur vue historique est disponible. |
| Recette du lot 03 reconstruit avec les modules courants | Chromium et WebKit ont vérifié les trois espaces, la restauration de 22 versions, deux témoins à froid, les 18 planches et les dix modules de tirage. La disposition et les versions de l’atelier du lot 03 restent utilisables par leurs appels historiques. |
| Recette de la preview publiée | Parcours complet réussi sous Chromium et WebKit avec profil tactile iPad Mini. Chaque moteur vérifie les 12 références, deux restitutions colorées à froid (atelier et habitant), la migration des yeux historiques, les imports partiels, les valeurs invalides et les dernières données valides, les mémoires H/F, les 22 versions d’apparence, les deux témoins historiques, les dix tirages et les 18 planches. Les largeurs 390, 768 et 1 024 px et les zones tactiles d’au moins 44 px ont été vérifiées. Le banc d’essai relaye par HTTP local les fichiers obtenus en HTTPS avec validation du certificat et contrôle les trois empreintes du manifeste. |
| Planche R01 reconstruite | Les quatre planches, douze paires H/F, 60 cases et neuf égalités SVG affichées passent sous Chromium et WebKit avec la source de R02. |
| Publication | GitHub Pages indique `built` pour `f828652507d19884d785301591947c104c317ca6`. Le manifeste fixe `cc0b076af83c060c48479da05380d475720e3d9e` et `atelier-17a8b64656ce40a4.js`. Les quatre réponses HTTPS sont identiques au build local. La publication ajoute uniquement les quatre fichiers de la preview. |

Reproduction locale avec Node et les navigateurs Playwright installés.

```sh
npm ci
npx playwright install chromium webkit
node --test tests/*.test.js bio-col-01/tests/*.test.mjs bio-yeux-01/tests/*.test.mjs preview/bio-epure-03-l03-r01/study.test.mjs preview/bio-epure-03-l04-r01/study.test.mjs
node preview/bio-epure-03-l04-r01/measure.mjs
node preview/bio-epure-03-l02-r01/build.mjs /tmp/microcosme-l02
node preview/bio-epure-03-l04-r02/build.mjs /tmp/microcosme-l04-r02
PREVIEW_MISSION=BIO-EPURE-03-L04-R02 PREVIEW_DIR=/tmp/microcosme-l04-r02 REFERENCE_DIR=/tmp/microcosme-l02 \
  node bio-yeux-01/tests/editor-lot02-browser.cjs
```

[Manifeste public](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r02/version.json) · [Tests de migration](../../../../bio-yeux-01/tests/skin-integration.test.mjs) · [Recette navigateur](../../../../bio-yeux-01/tests/editor-lot02-browser.cjs)

## Limites

- Le résultat est celui du moteur adulte H/F. Les anciens gabarits de référence gardent leurs dessins propres. Les quatre teintes des planches restent des cas d’étude distincts.
- Les faibles contrastes acceptés de 09 dorée sur ardoise, les pas d’encodage 8 bits et la discrétion de certains détails à 70 px se retrouvent dans cette intégration. La recette physique détaillée reste à réaliser.

## Recette sur iPad physique

1. Ouvrir la preview dans Safari en portrait. Aller dans **Création → Pigmentation de la peau**. Vérifier les douze noms et l’échantillon actuel **#dbbf88** au premier démarrage. Choisir **01**, puis **12**. Comparer le visage, le corps et la miniature. Revenir à **04**, **50 %**.
2. Régler la tonalité à 0 puis à 100. Déplacer la pigmentation en observant que la tonalité est conservée. Rétablir la tonalité naturelle seule, puis choisir une référence pour contrôler le retour à 50. Sur **09 à 100**, alterner ivoire et ardoise et vérifier que le contour est de la même couleur. Tester ces gestes en paysage.
3. Régler une corpulence différente en H et F. Choisir une peau intermédiaire et une tonalité extrême, puis modifier la morphologie, l’ouverture des yeux, une aréole ou la pilosité selon la base, et activer un maquillage. Alterner les bases et vérifier que la peau reste commune et que les réglages corporels propres reviennent. Dans Laboratoire, ouvrir la planche de poitrine et choisir une des quatre teintes d’étude. Revenir en Création pour vérifier que l’expérience n’a pas changé la peau du personnage.
4. Exporter l’archive H/F depuis **Technique** et conserver le JSON. Fermer la preview, la rouvrir et vérifier le démarrage à 04 / 50. Restaurer le JSON sauvegardé. Comparer les trois vues, les deux mémoires de corpulence et les réglages locaux, y compris ceux qui étaient masqués.
5. Dans **Technique**, ouvrir puis exporter les témoins H et F. Vérifier la v2 et les deux valeurs sous `biology.skin`. Pour vérifier une fiche colorée sans toucher à l’identité, copier une fiche v2 de test et modifier uniquement `biology.skin`, par exemple avec `{"pigmentation":100,"tonality":0}`. Importer, vérifier les trois vues, exporter et relire après réouverture. Si une ancienne archive ou fiche v1 est disponible, l’importer et contrôler sa conversion au neutre et son dessin historique.
6. Réutiliser une sélection brute ou une composition de maquillage pendant que la peau est colorée. Vérifier que la peau reste active. Remplacer temporairement la tonalité d’une copie de l’archive v2 par une chaîne de caractères, puis importer. Vérifier le message dans Technique et dans Création, et la conservation du dernier état valide. [Ouvrir la preview dans Safari](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r02/)
