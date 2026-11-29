# BIO-SOCLE-03 · Annexe numérique R01


**Validation du porteur — 29 novembre 2026 :** PREP-01 P01–P10 validés intégralement, avec `iris.pupilShape` fixé à `circle` (100 %) pour le profil initial. Les cinq autres formes restent compatibles avec le lecteur et le rendu, sans apparition spontanée. Les propositions numériques et techniques ci-dessous sont approuvées sous cette réserve ; aucun résultat de génération n’est encore attesté. Le développement nécessite une autorisation explicite.

**Proposition pour validation.** Les poids G03 cités comme validés sont repris du contrat. Les seuils, les lois à l’intérieur des classes, les coefficients et les choix signalés ici sont proposés. Ils servent au profil expérimental du jeu. Les intervalles décrivent des unités de commande ou de projection. Les répartitions portent sur des tirages individuels, sans parité, quota, archétype ou catégorie ethnique. [Contrat maître G01–G03](CONTRAT_MAITRE.md) · [Catalogue vérifié du lot 05](../bio-epure-03/l05/CATALOGUE_CARACTERISTIQUES.md) · [Dépendances d’atelier](../bio-epure-03/l02/DEPENDANCES_CONDITIONNELLES.md)

## Conventions de la proposition

- **Tiré** désigne un tirage autonome. **Conditionné** désigne une loi soumise à un tirage amont ou à la compatibilité du porteur. **Fixé**, **absent** et **dérivé** désignent respectivement une valeur explicite, une clé facultative omise, et un résultat recalculé ou fourni par l’appelant selon la ligne.
- `U[a,b]` est uniforme, `T[a,b;r]` triangulaire avec mode `r`, et `C[a,b;r]` le mélange 90 % triangulaire et 10 % uniforme. Toutes les bornes canoniques restent accessibles quand la loi porte sur tout le domaine. `C(r)` reprend le domaine de la ligne et la référence `r`. Les pourcentages de choix prennent le sens de probabilités sur une fiche, avant solveur. `B(p)` désigne un booléen vrai à la probabilité `p`.
- Pour les lois par classes, les intervalles sont fermés à gauche et ouverts à droite, sauf la dernière borne du domaine. Tirer la classe, puis utiliser un rang indépendant dans la classe, par transformation inverse si nécessaire. Si un rang est partagé pour établir la dépendance entre deux classes, le rang existant sert directement à choisir les classes par leur CDF. Utiliser un cran de 1 pour ossature et comptes, 0,1 pour les nouveaux tirages exprimés en points de 0–100 ou degrés, et 0,001 pour les coefficients morphologiques et ratios. Pour une uniforme sur une grille, chaque cran admissible a le même poids. Pour la triangulaire, utiliser son inverse continue puis le cran admissible le plus proche, égalités vers le haut. Appliquer l’arrondi à l’intérieur de la classe tirée et utiliser les mêmes classes pour les contrôles statistiques. Les ancrages exacts de peau et la conversion de hauteur des sourcils conservent leurs valeurs calculées.
- Couplage faible proposé par partage de rang. Un rang-pivot uniforme est partagé avec probabilité `q`, sinon le rang propre est utilisé. Chaque marginale reste uniforme avant transformation. Dans un groupe avec une seule arête pivot→voisin, la corrélation des rangs uniformes est `q`. Les volets strictement indépendants utilisent des flux distincts. Le solveur peut créer une dépendance sur les résultats visibles à partir de demandes indépendantes.
- Les références numériques groupées sont dans l’ordre des clés de la ligne. Domaines inclusifs pour la validation de la fiche. Le profil produit des demandes canoniques acceptées par les normaliseurs. Les réserves, valeurs géométriques effectives, la visibilité et les SVG sont recalculés. Les sous-types facultatifs écartés du profil initial demeurent disponibles en lecture et en transformation selon leur contrat. [Validateur et rendu](../../../bio-yeux-01/resident.mjs)

## 1. Base, ossature et état corporel

| Chemin v2 et arbitrage | Domaine · référence | Mode et loi proposés | Dépendance et contrainte |
| --- | --- | --- | --- |
| `biology.body` · G01–G03 | `adult-h, adult-f`. Champ requis, sans référence canonique. | Tiré. 50/50 validé, par individu. | Compatibilité stricte des volumes thoraciques. Les autres variations demeurent superposables. |
| `biology.structure.neck, shoulders, thorax, pelvis` · G02 | 70–130 entiers · 100 | Conditionné. (T) mode 100 à 85 % H / 90 % F, complément uniforme. `shoulders` indépendant, `neck` et `thorax` reprennent son rang chacun à 0,15. `pelvis` pivot indépendant. | Différence H/F de dispersion proposée, mêmes bornes. Aucune dépendance des demandes à la corpulence ou au muscle. |
| `biology.structure.waist` · G02 | 75–125 entiers · 100 | Conditionné. Même mélange par base, rang de `pelvis` à 0,15. | Les solveurs calculent la jonction avec le tronc. |
| `biology.structure.base` · G02 | 70–130 entier · 100 | Fixé à 100 par G02. | Largeur du pied du pion. Le bloc d’ossature explicite doit être complet. |
| `physical.corpulence` · G03 | 0–100 · 50 | Tiré. Catégories et seuils ci-dessous, uniforme à l’intérieur. | Flux autonome, indépendant de l’ossature, des volumes et du visage. Le dessin du thorax peut réagir à l’enveloppe. |
| `physical.abdominals.volume` · G02/G03 | 0–100 · 0 | Conditionné. Classes musculaires ci-dessous, loi `C` par classe, mode au milieu de chaque intervalle, commun à H et F. | Rang indépendant de la corpulence et de l’ossature, y compris sur l’échantillon H/F agrégé. Pivot pour les pectoraux H. |
| `physical.abdominals.definition, width, obliques` | 0–100 · 56/52/46 | Tiré, `C(r)` indépendant par axe. | Volume nul conserve la demande latente. La géométrie reste bornée par l’enveloppe. |
| `physical.pectorals.volume` · G02/G03 | 0–100 · 0 | Conditionné H. Même loi de classes et mode intérieur. Reprise du rang abdominal à 0,15. | Clé absente côté F. Le couplage concerne le volume demandé. |
| `physical.pectorals.width, height, angularity, definition` | 0–100 · 55/46/62/53 | Tiré pour H, `C(r)` par axe. | Volume nul rend ces axes latents. Aucun bloc côté F. |
| `physical.chest.volume` · G02 | 0–100 · 0 | Conditionné F. 15 % exactement 0, 85 % `C` sur 0,1–100, mode 40. | Clé absente côté H. Flux indépendant de la corpulence, de l’ossature et des abdominaux. |
| `physical.chest.width, length, roundness, spacing, sag` | 0–100 · 50/46/62/43/24 | Tiré pour F, `C(r)` par axe. | À volume zéro, valeurs conservées. Supports et occultations calculés par le solveur. |
| `physical.thoraxDetails.size, shape, pigment, horizontal, vertical` | 0–100 · H 36/13/44/54/52 · F 44/19/48/50/48 | Conditionné. `C(r)` par axe, mode selon la base. | Possible sur support plat. Positions bornées par le porteur, encre locale relative à la peau. |
| `physical.pubicHairLength` · G03 | 0–100 · 0 | Conditionné. Zéro H 25 % / F 40 %. Sinon `C` sur 0,1–100, mode H 35 / F 25. | Champ de pousse pelvienne, seul champ pileux corporel. Profil pelvien et pigment lié calculés par le rendu. |


| Corpulence · poids validés | Intervalle proposé | Musculature · poids validés | Intervalle proposé |
| --- | --- | --- | --- |
| Très mince · 5 % | [0–20[ | Faible · 25 % | [0–20[ |
| Mince · 15 % | [20–35[ | Modérée · 40 % | [20–45[ |
| Moyenne · 40 % | [35–60[ | Marquée · 25 % | [45–70[ |
| Ronde · 25 % | [60–75[ | Forte · 8 % | [70–85[ |
| Forte · 12 % | [75–90[ | Exceptionnelle · 2 % | [85–100] |
| Très forte · 3 % | [90–100] | | |

## 2. Pigmentation et clés réelles

| Chemin | Domaine · référence | Mode et loi proposés | Dépendance et contrainte |
| --- | --- | --- | --- |
| `biology.skin.pigmentation` | 0–100 · `300/11` | Tiré. Ancre `i×100/11` uniforme, `i=0…11` (G03). À ancre fixée, 20 % valeur exacte, 80 % uniforme sur les crans du voisinage aux deux demi-intervalles adjacents, limités par 0 et 100. | Classer par ancre la plus proche, médiane de cellule affectée à l’indice supérieur. Aucun déplacement de classe par arrondi. |
| `biology.skin.tonality` | 0–100 · 50 | Tiré, `C[0,100;50]`. | Indépendant de l’ancre. `biology.skin` fait autorité. L’hex et ses variantes sont dérivés. |
| `biology.naturalHairColor` | 14 clés naturelles ci-dessous · aucune référence imposée par le résident | Conditionné, poids nominaux G03 puis partage intra-famille uniforme. | Voir pondération douce par ancre. La teinte est conservée même pour une coupe rasée. |
| `biology.face.iris.primary, secondary` | 8 clés naturelles ci-dessous · `noisette, bleu` | Principal conditionné par ancre. Secondaire tiré de la même loi, excluant le principal uniquement en cas d’hétérochromie. | Palette iris distincte de la palette capillaire, y compris pour `brun-sombre`. Aucune influence sur capacités ou personnalité. |

Les ancrages sont les références **01** à **12** du code, de `#f5e1d3` à `#38241e`. `04` reste exactement `#dbbf88` à tonalité 50 et pigmentation `300/11`. Les choix chromatiques réels et le calcul de peau sont épinglés par la révision de référence. [Ancrages](../../../bio-yeux-01/skin-colour.mjs) · [Palette capillaire](../../../bio-col-01/palette.mjs) · [Iris naturels](../../../bio-yeux-01/iris.mjs)

| Palette · famille | Poids nominal validé | Clés et partage proposé | Score `s` proposé |
| --- | ---: | --- | ---: |
| Cheveux · noir | 30 % | `noir-profond, noir-ebene` · 1/2 chacune | +1 |
| Cheveux · brun/châtain | 35 % | `brun-sombre, brun-chocolat, chatain, chatain-clair` · 1/4 chacune | +0,4 |
| Cheveux · blond | 20 % | `blond-cendre, blond-dore, blond-pale` · 1/3 chacune | −1 |
| Cheveux · roux | 10 % | `roux-cuivre, roux-auburn` · 1/2 chacune | −0,4 |
| Cheveux · gris/blanc | 5 % | `gris-acier, gris-perle, blanc-ivoire` · 1/3 chacune | 0 |
| Iris · brun | 40 % | `brun-sombre, marron` · 1/2 chacune | +1 |
| Iris · noisette/ambre | 20 % | `noisette, ambre` · 1/2 chacune | +0,3 |
| Iris · bleu | 20 % | `bleu, bleu-clair` · 1/2 chacune | −1 |
| Iris · vert | 15 % | `vert` | −0,6 |
| Iris · gris | 5 % | `gris` | −0,2 |

Pour chaque palette, centrer ces scores par `s̄ = somme(p_f × s_f)` avec les poids nominaux `p_f`. À l’ancre `i`, poser `z = (2i − 11)/11` et `P(f|i) = p_f × [1 + 0,10 z (s_f − s̄)]`. Chaque poids reste positif, leur somme vaut 1 pour chaque ancre et leur moyenne sur les douze ancres retrouve les cibles nominales. La clé est uniforme dans la famille. Les deux palettes utilisent des tirages indépendants à ancre donnée. L’influence proposée sur la rousseur est `P(freckles|i) = 0,15 − 0,03 z`. La moyenne reste 15 %. Les fréquences effectives sont contrôlées séparément. [Protocole statistique](PROTOCOLE_RECETTE_R01.md)

## 3. Morphologie faciale

Pour chacun des huit axes, référence 1. Tirer une classe de distance relative à la référence, puis un signe équiprobable et une distance uniforme dans la classe. Pour une valeur `x` au-dessus de 1, diviser `x−1` par `max−1`. En dessous de 1, diviser `1−x` par `1−min`. Affecter le cran de référence à la classe proche et aux deux supports de signe avec une convention de liste stable. Pour une valeur couplée, partager un rang unique. Sa demi-plage fixe le signe et le rang redimensionné dans cette demi-plage sélectionne la classe selon les seuils cumulés 0,60 et 0,90, puis la distance par le rang résiduel. Les groupes indépendants ci-dessous évitent un axe latent unique pour tout le visage.

| Classe par axe · poids validés | Distance relative proposée |
| --- | --- |
| Proche référence · 60 % | [0–0,20[ |
| Variation marquée · 30 % | [0,20–0,55[ |
| Extrême · 10 % | [0,55–1] |

| Chemin sous `biology.morphology` | Domaine · référence | Mode | Rang partagé proposé |
| --- | --- | --- | --- |
| `skull_width` | 0,86–1,18 · 1 | Tiré | Pivot largeur crâne/front/tempes. |
| `forehead_width` | 0,88–1,14 · 1 | Conditionné | Rang de `skull_width` à 0,15. |
| `temple_width` | 0,90–1,16 · 1 | Conditionné | Rang de `skull_width` à 0,15. |
| `skull_height` | 0,88–1,18 · 1 | Tiré | Pivot hauteur. |
| `forehead_height` | 0,84–1,18 · 1 | Conditionné | Rang de `skull_height` à 0,15. Peut rester latent selon la coupe. |
| `cheek_width` | 0,88–1,22 · 1 | Tiré | Pivot joues/bajoues/mâchoire. |
| `jowls` | 0,75–1,35 · 1 | Conditionné | Rang de `cheek_width` à 0,15. |
| `jaw_width` | 0,82–1,22 · 1 | Conditionné | Rang de `cheek_width` à 0,15. |

Le visage reste indépendant de H/F, de la pigmentation et de la corpulence dans les demandes. Le modèle P5 fixe les ancrages et le contour qui contraignent ensuite les calques. L’indépendance statistique ne supprime pas les effets géométriques de la résolution. [Modèle P5 et axes](../../../preview/bio-vis-p5-i6/model.mjs)

## 4. Détails du visage

Les axes d’un même bloc sont tirés indépendamment, sauf conditions indiquées. Les blocs restent présents même lorsque quelques axes sont latents. Les références normalisées sont celles du code. Les huit axes des yeux ont une référence normale et une amorce différente pour un personnage neuf. [Amorce procédurale](../../../bio-yeux-01/procedural-face.mjs) · [Axes et dépendances](../bio-epure-03/l05/CATALOGUE_CARACTERISTIQUES.md#demandes-du-visage-de-la-pilosité-et-des-cicatrices)

| Clés sous `biology.face` | Domaine · références dans l’ordre | Mode et loi proposés | Dépendance et contrainte |
| --- | --- | --- | --- |
| `eyes.width, height, upper, lower, tilt, taper, upperPeak, lowerPeak` | 75–120, 40–130, 50–150, 30–140, −12–12°, 0–100, −20–20, −20–20 · 100/100/100/100/0/48/0/0. Amorce Rond 86/110/124/135/0/3/0/0. | Conditionné par enveloppe. `C` autour des huit valeurs de Rond. | `eyesFor` et `acceptsEyes` vérifient l’ouverture, l’enveloppe et le ratio. Garder le vecteur canonique retenu, puis mesurer les corrections effectives. |
| `iris.irisSize, irisRatio, pupilSize, outline, secondarySize` | 60–140, 0,75–1,25, 15–80, 0–10, 0–80 · 100/1/45/5/50 | Tiré `C(r)` sur les cinq axes. En mode central, le tirage de `secondarySize` est conditionné aux tailles positives effectivement utilisables. | L’iris utilise le cadre de l’ouverture. Les paramètres secondaires restent latents hors du mode compatible. |
| `iris.heterochromia` | `none, complete, central` · `none` | Conditionné par une présence G03 de 2 %. Si présente, complète/centrale à parts égales proposées. | Deux clés naturelles distinctes dans ce cas. En mode central, utiliser les domaines de `irisFor`. Si aucun cran central admissible, utiliser le mode complet de même présence et compter la conversion. |
| `iris.pupilShape` | `circle, vertical, horizontal, diamond, star, ring` · `circle` | Fixé à `circle` (100 %). | Autres formes conservées dans le catalogue et le rendu, exclues du profil initial. |
| `details.upper.count, details.lower.count` | 0–2 comptes · 1/0 | Tiré. Haut 10/80/10 %, bas 80/17/3 % pour 0/1/2. | Fenêtre bornée par l’ouverture, les contours et les cils. |
| `details.upper.{distance,length,curve,thickness,intensity}`, mêmes clés sous `details.lower` | 0–100, 20–100, 0–100, 10–100, 0–100 · 34/76/36/33/42 pour les deux | Tiré `C(r)` par axe. | Les demandes restent latentes sans pli utile ou à intensité nulle. |
| `details.lashes.count, length, spacing` | 0–3, 5–15, 0–100 · 1/8/48 | Tiré. Comptes 10/70/17/3 % pour 0/1/2/3. Autres axes `C(r)`. | Longueur utile à partir d’une pointe et espacement à partir de deux, dans le domaine effectif. |
| `details.contours.upper, lower` | 50–250, 50–200 · 115/74 | Tiré `C(r)`. | Les contours contraignent l’espace des détails voisins. |
| `details.shadows.intensity, volume` | 0–100 · 0/0 | Conditionné. Cernes marqués `B(0,12)`, poches marquées `B(0,08)` indépendants. Pour chacun, marqué → `C` sur [60–100] avec mode 72. Sinon 65 % de zéro et 35 % `C` sur [0,1–60[ avec mode 20. | Seuil « marqué » 60 proposé. Contrôler demandes et effectifs. Un effet nul ou réduit par la fenêtre inférieure peut changer la fréquence visible. |
| `details.shadows.width, height, puffWidth` | 30–100, 10–100, 30–100 · 68/46/67 | Tiré `C(r)`. | Largeur et hauteur dépendantes de la présence effective du cerne. Largeur de poche utile si volume. |
| `brows.length, thickness, arc, summit, tilt, angularity, taper, spacing` | 50–125, 20–220, 0–100, 20–80, −20–20°, 0–100, 0–100, 0–100 · 100/100/35/60/0/20/65/50 | Tiré `C(r)` par axe. | Contour, arcade, ouverture et médiane. Avec arc nul, sommet et angularité restent enregistrés et sont inactifs. |
| `brows.height` | 0–100 en échelle historique · 50 normalisé, 6 pour l’amorce neuve | Conditionné. Sur l’échelle recentrée, 20 % de 50 exact et 80 % `C[0,100;50]`. Stocker la demande historique donnée par `historicalBrowHeight` sur `browHeightRange`. | Calculer les bornes avec le solveur contextuel sur les autres axes. La demande 50 recentrée donne toujours 6. Pour un sourcil absent, calculer avec `absent:false` puis conserver la demande latente sous le flag d’absence. |
| `brows.absent, monobrow, slit` | Booléens · faux/faux/faux | Tiré `B(0,01)` et `B(0,04)` indépendamment. `slit` fixé à faux pour le profil initial. | L’absence rend le monosourcil latent. La cible visible indicative est 3,96 % avant autres restrictions de géométrie. La fente reste compatible avec les commandes existantes. |
| `brows.colourMode, colour` | `linked, darker, independent` · `linked` et `brun-chocolat` | Tiré 85/12/3 %. La clé naturelle indépendante suit la loi capillaire de l’ancre, tirée séparément et conservée même en mode lié. | Priorité au lien chromatique. Une coupe sans aplat conserve la couleur mémorisée. |
| `nose.length, bridge, wings, tip, roundness, nostrils, tilt, fills, lines` | 55–150, 40–180, 60–160, 30–180, 0–100, 0–180, −100–100, 0–100, 0–100 · 100/100/100/100/50/100/0/45/40 | Tiré `C(r)` par axe, bloc toujours présent. | Résolution commune avec détails de l’œil et bouche. Le triangle du dessin historique est remplacé par le nez procédural. |
| `mouth.width, upper, lower, cupid, peaks, corners, curvature, intensity, thickness` | 60–130, 0–200, 0–200, 0–100, 15–55, −100–100, −100–100, 0–100, 50–200 · 100/100/100/45/35/0/0/55/100 | Tiré `C(r)` par axe, bloc toujours présent. | Bouche procédurale, réserves nez et contour. Sommets et arc peuvent être latents sans volume supérieur. |

Pour les yeux, le nez et la bouche, normaliser, puis laisser les solveurs ajuster le projeté. Si le solveur existant signale une impossibilité géométrique, reprendre uniquement les demandes du bloc compatible avec **16 propositions au total**, sur le flux local de ce bloc. En cas d’épuisement, remonter un diagnostic avec la graine et la phase. La coiffure, la base et les autres classes ne sont pas retirées pour faire passer un cas difficile. La réussite des 10 000 fiches exige zéro épuisement. Le budget et la cible de visibilité proposés devront être confirmés par la recette. [Ouverture](../../../bio-yeux-01/eyes.mjs) · [Iris](../../../bio-yeux-01/iris.mjs) · [Hauteur des sourcils](../../../bio-yeux-01/brow-height-control.mjs) · [Ordre de résolution](../../../bio-yeux-01/render.mjs)

## 5. Pilosité faciale H et marques naturelles

| Chemin | Domaine · référence | Mode et loi proposés | Dépendance et contrainte |
| --- | --- | --- | --- |
| `physical.beard` côté F | Bloc facultatif, schéma commun | Absent à la génération F. | Le socle résident peut projeter une barbe si une fiche en fournit une. Le lecteur reste intact. La proposition suit la suspension de création F du lot 02. |
| `physical.beard.density`, `voluntary.shaved` côté H | 0–100 · 100. Booléen facultatif, inactif par omission. | Conditionné. Non visible (40 % validés) → 30 % de tous les H à densité zéro, et 10 % de tous les H rasés avec un bloc conservé. Léger 25 % → [0,1–35[, moyen 25 % → [35–70[, important 10 % → [70–100], `C` au milieu de chaque classe. Pour le sous-groupe rasé, tirer la densité latente selon les poids des trois classes visibles renormalisés à 25:25:10. Fixer `shaved:true` seulement dans ce sous-groupe. | La densité n’est pas une mesure du potentiel biologique. Le rasage l’emporte à la projection sans effacer le bloc. |
| `physical.beard.zones.{sideburns,cheeks,moustache,soulPatch,chin,jaw}` | Six booléens · tous faux au normaliseur, référence Courte favoris/joues/menton/mâchoire | Tiré par masque parmi les 63 non vides, poids de Bernoulli indépendants 0,55/0,55/0,35/0,22/0,62/0,55 puis normalisés hors masque vide. | Les zones masquées restent en mémoire à densité zéro ou rasage. Le solveur peut suspendre une moustache. Pour une classe visible, jusqu’à 16 propositions de forme et zones à densité constante, puis conserver la dernière et compter la non-visibilité si aucune ne correspond. |
| `physical.beard.length, volume, chinShape, moustacheWidth, moustacheThickness, moustacheCurl, sideburnLength, sideburnWidth` | 0–100 sauf courbure −100–100 · 30/50/25/60/50/0/60/50 | Tiré `C(r)` par axe. | Dépendances d’effet par zone et réserves entre nez, bouche et menton. Comparer la visibilité au parcours résolu. |
| `physical.beard.colourMode, colour` | `hair, darker, independent` · `hair` et `brun-sombre` | Tiré 85/12/3 %. Clé naturelle indépendante tirée selon l’ancre, toujours mémorisée. | Pas de mode chromatique nouveau. |
| `biology.marks[].type` | `mole, birth, pigment, freckles, pigmentGroup` · liste vide | Conditionné. Portes cumulables `mole` 35 %, `birth` 5 %, `freckles` selon §2. Additionnel proposé `pigment` à 2 % et `pigmentGroup` à 1 %. | Origine naturelle dans cette liste. L’absence de résultat omet la liste. Chaque porte ouverte crée au moins une entrée. |
| Nombre par type présent | Total 24 maximum entre naturel et acquis · 0 | Conditionné. Un exemplaire par porte ouverte. Par fiche avec une marque, 1 % de tirage additionnel de 1 jusqu’à la capacité restante avec un poids proportionnel à `2^(−k)` pour `k` ajouts. | Réserver d’abord un élément à chaque type présent. Choisir un type présent à chaque ajout, puis insérer en ordre stable `mole, birth, pigment, freckles, pigmentGroup`. Pour un maximum de `m` ajouts, on peut utiliser les poids entiers `2^(m−k)` pour `k=1…m`, ce qui garde les cas les plus rares sélectionnables. |
| `biology.marks[].id, shape, tone` | `m[1-9][0-9]{0,8}`. Formes `circle, oval, irregular, diffuse`. Tons `brown, dark, rose, light`. Références par type dans l’ordre ci-dessus `circle/dark, irregular/rose, diffuse/light, irregular/brown, diffuse/light`. | ID fixé séquentiellement `m1…` dans l’ordre des types et occurrences. Forme et ton tirés séparément, 85 % référence et 5 % chacun des trois autres. | Unicité sur les deux listes. Les pigments sont relatifs à la peau. |
| `biology.marks[].size, intensity` | 0–100 · tailles 28/44/39/45/35 et intensités 68/68/68/58/64 | Tiré `C` à la référence de type. Intensité dans [0,1–100] à la génération visible, avec cran zéro toujours lisible et éditable dans le socle. | Le solveur peut borner l’empreinte. |
| `biology.marks[].x, y, elongation, irregularity, angle` pour élément individuel | 0–100 sauf angle 0–180° · x/y 30/70 (`mole`), 76/71 (`birth`), 27/75 (`pigment`), puis 42/57/23 | Conditionné. Position `C(r)` par axe sur le repère cutané. Autres axes `C(r)`. | Utiliser le domaine de surface existant et ses obstacles. Au plus 16 propositions locales pour obtenir un point effectif, sans remplacer une autre caractéristique. Si épuisement, conserver la demande finale et relever la perte de visibilité. |
| `biology.marks[].zones, seed, density, extent, sizeVariation` pour groupe | Zones `forehead, temples, nose, cheeks, perioral, jaw`. Graine ≤128 caractères. Scalaires 0–100. Réf. rousseur `nose/cheeks` et 64/72/65, groupe pigmentaire `temples/cheeks` et 42/72/57. | Zones 85 % référence, 15 % uniforme sur les 63 sous-ensembles non vides. Dériver la graine propre au groupe sur son flux, en 4 mots sur 8 chiffres hex chacun. Scalaires `C(r)`, densité positive [0,1–100] à la génération. | Densité et zones engendrent un nombre de sites effectifs. Préserver graine, identité et ordre. |

Pour lever toute ambiguïté sur le nombre de marques, la porte rare à 1 % est **par fiche ayant au moins un type présent**. Le nombre d’ajouts est tiré une fois selon la capacité restante. Puis, pour chaque ajout, choisir uniformément parmi les types déjà présents. Les listes et IDs sont assemblés ensuite par ordre stable des types. Le zéro effectif du groupe et les marques dont la zone est occultée restent mesurables séparément.

La cible « grain de beauté visible » est évaluée sur **au moins un point effectivement projetable au portrait**, avec encre d’intensité positive. Elle est vérifiée par la géométrie de surface sur 10 000 fiches, puis par la présence du calque et l’observation du portrait sur l’échantillon avec rendu. La perception à petite échelle dépend de la réduction, du recouvrement et du style existant. Le cas ponctuel du lot 05 demeure un point d’observation, avec graine et fiche à consigner si reproduit. [Résolution des marques](../../../bio-yeux-01/marks.mjs#L253) · [Pilosité et réserves](../../../bio-yeux-01/beard.mjs#L249) · [Clôture](../bio-epure-03/CLOTURE.md)

## 6. Apparence volontaire et coiffures

| Chemin | Domaine · référence | Mode et loi proposés | Dépendance et contrainte |
| --- | --- | --- | --- |
| `voluntary.hairstyle.style, arrangement` | Entrée `style:arrangement` de `ordinaryChoices`, arrangement `U/G/D`. Champ obligatoire, sans référence canonique. | Tiré en une seule fois, poids `1/119` pour chaque entrée ordinaire résoluble. | La combinaison exacte est persistée. Aucune pondération H/F ou tirage séparé de G/D après choix. Les 238 validations de lecture H/F ont réussi avec une fiche témoin et les options à leur référence. |
| `voluntary.hairstyle.accessories, contrast, monochrome` | Booléens facultatifs · mise en jeu proposée `true, true, false` à la référence du catalogue | Tiré `B(0,80)`, `B(0,85)`, `B(0,03)` indépendamment des deux bases et des pigmentations. | Garder les demandes. La normalisation de projection et la coupe décident de leur effet, y compris le masquage d’accessoires sous monochrome. L’option « disponible » d’atelier compare des SVG, elle est réservée au contrôle avec rendu. |
| `voluntary.dye, makeup` et sous-champs de maquillage | 26 clés de teinture, 5 familles de maquillage, 36 peintures au plus, détails au catalogue | Absents à la génération. | Le potentiel de transformation reste dans le socle. `biology.naturalHairColor` reste la source naturelle. |
| `voluntary.shaved` | Booléen · inactif par omission | Voir §5. Absent côté F et hors sous-groupe H rasé. | La coupe `shaved:U` est distincte et reste une entrée ordinaire. |

### Jeu des 119 entrées ordinaires

L’ordre lexicographique stable des clés ASCII fixe le support de tirage. La liste correspond à `ordinaryChoices` dans la révision du contrat. Le catalogue historique contient 126 entrées, dont `p5-065:D`, alias en lecture, hors tirage. Les nouvelles versions de catalogue demandent une version de profil explicite même si seule une clé est ajoutée ou retirée. [Catalogue exposé](../../../bio-yeux-01/catalogue.mjs) · [Inventaire capillaire](../bio-epure-01-r01/INVENTAIRE.md#ecat--bibliothèque-capillaire--entrées-individuelles)

```text
afro:U asym_long:U bob:U braids:U bun:U classic:U curls:U fringe_bob:U long_curls:U long_straight:U mid_waves:U p5-019:D
p5-019:G p5-020:D p5-020:G p5-021:D p5-022:D p5-022:G p5-023:D p5-023:G p5-024:D p5-024:G p5-025:D p5-025:G
p5-026:D p5-026:G p5-027:D p5-027:G p5-028:D p5-028:G p5-029:D p5-029:G p5-030:D p5-030:G p5-031:D p5-031:G
p5-032:D p5-032:G p5-033:D p5-033:G p5-034:D p5-034:G p5-035:D p5-035:G p5-036:D p5-036:G p5-037:D p5-037:G
p5-038:D p5-038:G p5-039:D p5-039:G p5-040:D p5-040:G p5-041:D p5-041:G p5-042:D p5-042:G p5-043:D p5-043:G
p5-044:D p5-044:G p5-045:D p5-045:G p5-046:D p5-046:G p5-047:D p5-047:G p5-048:D p5-048:G p5-049:D p5-049:G
p5-050:D p5-051:D p5-051:G p5-052:D p5-052:G p5-053:D p5-053:G p5-054:D p5-054:G p5-055:D p5-055:G p5-056:D
p5-056:G p5-057:D p5-057:G p5-058:D p5-058:G p5-059:D p5-060:D p5-060:G p5-061:D p5-062:G p5-063:D p5-063:G
p5-064:D p5-064:G p5-065:G p5-066:D p5-066:G p5-067:D p5-067:G p5-068:D p5-068:G p5-069:D p5-069:G p5-070:D
p5-071:D p5-071:G p5-072:D p5-072:G pony:U shaved:U short:U side_braid:U waist_curls:U waist_straight:U waist_waves:U
```

## 7. Métadonnées, absences et résultats dérivés

| Clé ou famille | Domaine et référence | Mode · dépendance |
| --- | --- | --- |
| `schema, version` | `microcosme.adult-resident`, 2 | Fixés. Les lecteurs v1 gardent leur accès et leur migration explicite. |
| `identity.id` | Chaîne non blanche · aucune référence | Fourni par le consommateur. Unicité vérifiée à ce niveau, sans influence sur le tirage. |
| `generation.seed, generatorVersion` | Chaînes, version non blanche. L’objet peut être `null` pour les témoins existants. | Graine effective fournie et identifiant de provenance fixé selon le plan. Les fichiers générés ont l’objet complet. |
| `history[]` | Liste de couples textuels `target, source` | Fixée à `[]` à la création. Aucun passé simulé. |
| `acquired.marks, acquired.scars` et leurs champs | Listes facultatives, 24 marques au total et 16 cicatrices, domaines du catalogue | Section `acquired` fixée à `{}`, listes absentes. Aucune origine ni cicatrice inventée. |
| Géométrie, peau peinte, reliefs, mamelons, nombril, ouvertures effectives, sites de marques, latences graphiques, SVG | Sorties des solveurs et du compositeur | Dérivés par les paramètres de la fiche et la version de rendu. Nécessaires à la validation et à la projection, sans deuxième autorité de sauvegarde. |
| Nature, texture et longueur capillaires, prédisposition pileuse, âge, origine structurée d’événement, seconde base H/F et contrôles d’atelier | Absence de porteur adapté en v2 ou hors profil | Absents. La coupe, les demandes de pousse et les réglages de projection existants sont les seules entrées correspondantes de génération. |

[Responsabilités et provenance](PLAN_IMPLEMENTATION_R01.md) · [Tolérances et recette](PROTOCOLE_RECETTE_R01.md)
