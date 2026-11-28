# BIO-EPURE-03-L04-R01 — Étude de la pigmentation globale

La planche utilise le compositeur SVG de Microcosme. À **04 Beige doré, tonalité 50 %**, le chemin expérimental produit exactement le même SVG que le chemin historique à données et instance identiques. Cette identité a été vérifiée sur **60 comparaisons** couvrant H et F, cinq morphologies, deux configurations faciales et les trois représentations.

La proposition interpole les douze références en OKLab. La tonalité y déplace les composantes rosée et dorée à clarté constante. Le contour hérité garde son écart de couleur par rapport à la peau et les détails locaux réutilisent leurs calculs existants. L’amplitude de tonalité, la lecture du contour sur ardoise et le contraste des détails fins restent à valider sur iPad physique. [Preview](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r01/) · [PR nº 84 en brouillon](https://github.com/Thsethse/Microcosme/pull/84)

## Base et périmètre

La branche `codex/bio-epure-03-l04-r01` part de `a4c0dd0274f8fd2d4cb34eecac792b7c16cd3879`, tête de `docs/bio-epure-03-l04`. Git et la comparaison GitHub donnent deux commits documentaires au-dessus de la tête de la PR nº 83 `e9e3b4d6074c3f4247ef2cd2dcd1599e487ff12e`. Le code de la palette, les scènes, les quatre planches et les tests sont dans le dossier de la preview. Le compositeur expose un port de peinture optionnel pour cette étude. Les appels existants conservent leurs valeurs par défaut et leurs paramètres d’étude, et les solveurs utilisent les géométries historiques. Ce lot livre l’expérience R01. [Contrat maître](../CONTRAT_MAITRE.md) · [Contrat lot 04](../CONTRAT_LOT_04.md) · [Mission R01](../MISSION_LOT_04_R01.md) · [Rapport lot 03](../l03/RAPPORT_R02.md) · [Inventaire](../../bio-epure-01-r01/INVENTAIRE.md) · [Dépendances](../../bio-epure-01-r01/DEPENDANCES.md) · [BIO-SOCLE-01](https://github.com/Thsethse/Microcosme/blob/docs/bio-socle-01/docs/ai/bio-socle-01/CONTRAT.md)

## Audit chromatique et proposition de dérivation

`renderResident` et l’atelier passent par `renderView` et `character` pour les cadrages portrait, corps et miniature. La tête et les cheveux sortent de P5 et des variantes du catalogue via BIO-COL. L’atelier remplace `body-shape` par le gabarit adulte puis compose les remplacements du visage et les calques. Les tailles réduites partagent la même couleur de base et gardent les simplifications natives, dont la réduction des points de rousseur, le contraste de certaines cicatrices et l’épaisseur des paupières naturelles. L’unité graphique corps/pion expose un seul contour pour le cou, le tronc et ses extensions. Les oreilles ont des ancrages de coiffure et aucun calque de peau détaché. Ce prototype couvre les surfaces présentes dans le moteur. [Compositeur](../../../../bio-yeux-01/render.mjs) · [Cadrages](../../../../bio-yeux-01/render-profile.mjs) · [Gabarit](../../../../bio-yeux-01/adult-body.mjs)

| Famille | Entrée actuelle et règle proposée dans l’étude |
| --- | --- |
| Aplat et trait hérités | La palette P5 fixe `#dbbf88` et `#c2a873`. La tête, le corps adulte et le dessus de poitrine reçoivent le même aplat. Le contour et le détail hérité partagent la translation OKLab depuis l’écart historique `(−0,073756, −0,001155, −0,001902)`. La peinture du visage hérité touche seulement les attributs correspondants de cette sous-structure. Les sourcils historiques conservent leur trait même lorsque leur couleur d’origine coïncide avec le contour. |
| Lèvres et nez hérités | Le nez triangulaire et les variantes de bouche qui utilisent le détail héritent du contour local. La lèvre historique pleine `#af4b32` utilise son écart OKLab d’origine `(−0,276995, +0,103362, +0,000923)`, multiplié sur les peaux foncées par `min(1, L_peau/L_04)`. Le dessin historique reste le même au repère exact. |
| Nez procédural | Les rapports natifs en sRGB restent modulés par les demandes d’aplats et de traits. L’arête de base applique `(.95,.91,.88)`, les ailes `(.91,.85,.80)`, la base `(.76,.67,.62)`, les narines `(.53,.43,.40)`, l’arête de trait `(.82,.74,.65)`. Racine et pointe gardent leurs hausses `(.035,.023,.013)` et `(.105,.074,.038)`. Sur la peau claire, le prototype réduit ensemble les hausses des trois canaux si un canal consommerait plus de 90 % de sa marge disponible. Au repère, la peinture du nez appelle la formule historique. |
| Lèvres procédurales | Rapports natifs supérieure `(.82,.66,.66)`, inférieure `(.91,.79,.79)`, modulés par l’intensité locale. Le trait conserve `(.47,.38,.41)`, la même géométrie et le même ordre. |
| Paupières, cernes et poches | Le calcul sRGB natif désature vers la moyenne pondérée `(.25,.60,.15)` puis assombrit. Les paupières anatomiques conservent `0,29 + 0,11×lum` et `0,17 + 0,10×lum`. Plis `0,37×intensité`, cernes `0,21×intensité`, poches `0,24×volume^0,7` et désaturations natives `0,18 / 0,48 / 0,11`. Cils et blanc de l’œil restent indépendants. |
| Corps et thorax | Le même aplat alimente les mélanges natifs. Relief osseux ombre en rapport `(.62,.52,.48)`, clair en mélange 20 % vers `(1,.96,.86)`, avec opacité pilotée par la corpulence. Poitrine latéral/bas vers `(.24,.13,.09)` avec `0,085−0,018×corpulence` et `0,220−0,035×corpulence` à corpulence normalisée. Pectoraux vers `(1,.95,.80)` et `(.24,.14,.09)`, pondérés par volume, définition et corpulence. Abdominaux vers `(.25,.17,.13)` à 46 % et `(1,.97,.86)` à 19 %, puis opacités locales. |
| Aréoles, plis et bassin | Aréoles en rapport natif `(.80,.40,.50)` de poids `0,18+0,65×pigment` avec accent natif de petite échelle. Mamelon vers le rapport `(.76,.57,.62)` à 40 % de l’aréole. Pli abdominal et nombril réutilisent les mélanges pondérés de 46 % (ombre) et 45 % (trait), plus les accents existants. Le bassin utilise les mélanges natifs 31 % d’ombre, 18 % chaud et 31 % clair. La pousse et l’encre capillaire du pointillé restent liées à la pilosité. |
| Marques et cicatrices | Les marques conservent type, ton, forme, intensité, graine, positions et identifiants. Multiplicateurs de famille natifs `0,63 / 0,56 / 0,50 / 0,53 / 0,48` (grain, naissance, tache, rousseur, groupe pigmentaire). La rousseur garde sa correction de richesse actuelle jusqu’à 1,28. Les cicatrices gardent leur trajectoire 0/34/72/100. Les offsets négatifs s’appliquent à la peau disponible, les positifs à la marge vers le blanc, puis l’intensité locale et la variante petite échelle se composent. |
| Pigments indépendants et opacité | Cheveux, accessoires, sourcils, barbe/moustache, pilosité, iris/pupilles et blanc continuent d’utiliser leur palette et leurs réglages. Les cinq familles de maquillage gardent pigments, ordre, opacités, réserves et géométrie. Le mélange visuel change avec la peau sous ces calques translucides. Les masques dynamiques conservent leurs définitions, identifiants et valeurs noir/blanc. |

Les quatre teintes d’étude **Miel `#dbbf88`**, **Rosée `#f4cfb6`**, **Cuivrée `#a57155`** et **Brune `#573222`** restent des entrées propres aux planches historiques. L’ancien recoloriage local de la rousseur remplaçait des tokens de peau et contour après rendu. L’étude globale passe l’aplat en entrée des pigments locaux, en réservant le remplacement de tokens au visage hérité. Le solveur garde son dessin de référence pour détecter les yeux, le nez, la bouche et les zones réservées. [Peaux d’étude](../../../../bio-yeux-01/marks-study.mjs) · [Thorax](../../../../bio-yeux-01/thorax-details.mjs) · [Reliefs osseux](../../../../bio-yeux-01/body-bone-reliefs.mjs) · [Cicatrices](../../../../bio-yeux-01/scars.mjs) · [Maquillage](../../../../bio-yeux-01/makeup-render.mjs)

## Interpolation et mesures

Chaque position d’ancrage est exactement `i×100/11`, dont **300/11** pour 04. La sélection du nuancier fixe cette valeur en mémoire et remet la tonalité à 50. Le curseur de pigmentation se déplace par dixièmes, celui de tonalité par entiers. Déplacer la pigmentation conserve la tonalité et le bouton de retour agit sur la tonalité seule. Le curseur natif peut sérialiser la position d’ancrage avec quelques chiffres de moins. Le calcul et le nuancier gardent le nombre d’origine.

La proposition utilise les conversions sRGB et OKLab de la palette du moteur. Une interpolation affine par segment conserve l’ordre de clarté et restitue chaque hex au neutre. Les pas égaux du curseur ne promettent pas une distance perceptuelle constante entre ancrages, en particulier entre 03 et 04, proches en clarté avec une différence de sous-ton. Pour une tonalité `T` et une pigmentation `P`, on pose `s=(T−50)/50 × (0,64+0,36×sin(π×P/100))`. Le déplacement est `(ΔL,Δa,Δb)=(0,−0,012×s,+0,0135×s)`. À 0, le signal est plus rosé. À 100, il est plus doré. Aux extrêmes de pigmentation, l’amplitude tombe à 64 % de celle du milieu. Si une couleur quitte sRGB, la réduction de chroma se fait à clarté constante avant quantification.

Le balayage de **101 101 couples** (1 001 positions de pigmentation × 101 tonalités) donne une clarté OKLab continue décroissante pour chaque tonalité, avec `L` théorique strictement constant quand seule la tonalité bouge. Aucun aplat échantillonné n’a nécessité de compression de gamut. La conversion sRGB en 8 bits, requise par les peintures natives, donne **402 remontées locales** entre dixièmes, au plus **0,202 point** sur l’échelle `100×L`. L’écart maximal à la tonalité neutre est **0,338 point** après quantification. Des positions adjacentes peuvent donner le même hex. Les reflets du nez à aplats maximaux ont été atténués dans **13 des 60** cases de tonalité, avec **zéro canal à 255** au sommet. [Calcul OKLab](../../../../preview/bio-epure-03-l04-r01/colour.mjs) · [Peinture de l’étude](../../../../preview/bio-epure-03-l04-r01/projection.mjs) · [Balayage reproductible](../../../../preview/bio-epure-03-l04-r01/measure.mjs)

| Référence | Hex à 50 % | `100×L` à 50 % | Distance OKLab × 100 entre tonalités 0 et 100 |
| --- | --- | ---: | ---: |
| 01 Ivoire rosé | #f5e1d3 | 92,21 | 2,28 |
| 02 Beige rosé | #edcbb8 | 86,60 | 2,62 |
| 03 Beige pêche | #e5bba0 | 82,23 | 2,85 |
| 04 Beige doré | #dbbf88 | 81,57 | 3,18 |
| 05 Beige chaud | #cfa77e | 75,47 | 3,44 |
| 06 Beige ambré | #bc906b | 68,63 | 3,75 |
| 07 Brun clair | #aa7955 | 61,71 | 3,55 |
| 08 Brun cuivré | #956447 | 54,86 | 3,53 |
| 09 Brun chaud | #805039 | 48,02 | 3,18 |
| 10 Brun profond | #69402e | 41,54 | 3,06 |
| 11 Brun sombre | #503126 | 34,80 | 2,77 |
| 12 Brun intense | #38241e | 28,33 | 2,27 |

## Planches et portée de l’expérience

1. **Références H/F** présente les douze paires avec paramètres de visage communs, peau neutre en tonalité et mêmes réglages de comparaison.
2. **Tonalités** montre les 60 couples pour la base, la morphologie et l’échelle choisies. Les SVG des deux nuanciers sont calculés à l’approche du défilement.
3. **Anatomie et détails** propose les cinq morphologies pour chaque base, trois vues à leurs dimensions de référence, quatre cadrages rapprochés, les quatre étapes de maturation et un commutateur de maquillage. Le petit aperçu suit les curseurs pendant l’interaction et les vues détaillées sont recalculées après une courte pause.
4. **Comparaison historique** place côte à côte le rendu actuel et le chemin d’étude 04 / 50. Le contrôle fixe une instance pour comparer les octets du SVG, puis utilise des instances distinctes pour les deux dessins visibles. Le choix des formes historiques exerce le chemin sans les quatre formes procédurales R02.

Les fonds ivoire `#fffdf8` et ardoise `#474c55` sont ceux de l’atelier. Le portrait conserve 300 px de hauteur, le corps 178 px et la miniature 70 × 70 px. Le nuancier et la matrice partagent le sélecteur d’échelle. [Quatre planches](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r01/)

## Proposition de données et de compatibilité pour une phase ultérieure

| Surface de données | Proposition à valider avant intégration |
| --- | --- |
| Fiche habitant | Regrouper deux nombres continus `biology.skin.pigmentation` et `biology.skin.tonality`. L’épiderme est biologique et indépendant de `voluntary`, `physical`, de la morphologie et des valeurs locales. L’identité, l’histoire, la provenance et les données acquises restent telles quelles. La première version du résident qui introduirait cette structure porterait sa propre version de données. Le validateur v1 actuel rejette des clés biologiques inconnues, ce qui exclut un ajout silencieux. |
| Apparence v1–22 | Préserver les parseurs de chaque version, les validations demandé/effectif et les provenances. À la frontière d’une conversion future, ajouter le neutre `{pigmentation: 300/11, tonality: 50}` aux anciennes données sans peau. Un bloc `skin` au niveau de l’apparence, dans une version explicitement déclarée, permet aussi l’export de l’apparence individuelle. Les documents v18–20 qui portent un historique thorax/nombril gardent cette source originale. Le v22 autonome garde son diagnostic de profil graphique ambigu. |
| Atelier H/F v1 | La peau ferait partie de l’apparence active une seule fois, avec la morphologie faciale partagée. Les mémoires corporelles H/F continueraient de transporter leurs réglages seuls. L’enveloppe v1 valide strictement ses clés, donc l’emplacement dans l’apparence active évite un second champ dans l’enveloppe. L’acceptation de la nouvelle version d’apparence par les lecteurs d’atelier doit être décidée avec la compatibilité voulue. |
| Historique partiel et éléments latents | Le JSON brut du catalogue reste un import partiel. En atelier courant il préserve la pigmentation déjà chargée, comme les modules faciaux séparés. Une conversion future d’une ancienne apparence complète sans peau ajoute le neutre exact. Les latences, demandes et identifiants restent validés dans leur bloc d’origine. Les quatre teintes de planche gardent leurs clés indépendantes. |
| Valeurs et versions | Autoriser seulement deux nombres finis entre 0 et 100, en conservant la précision JSON, y compris pour les multiples de `100/11`. Des valeurs présentes mais invalides déclenchent un diagnostic explicite. Le neutre sert uniquement à un ancien document qui n’avait pas ce champ. Les pigments calculés, le nom d’un ancrage, les SVG et le fond d’aperçu restent dérivés. Le profil de rendu porte la version des coefficients et le format porte la version de structure. |

Les fichiers JSON et leurs lecteurs restent ceux du lot 03. Le prototype tient sa couleur en mémoire le temps de la page. La politique de lecture et les noms de champs ci-dessus sont des propositions de conception. [Apparence](../../../../bio-yeux-01/appearance.mjs) · [Atelier](../../../../bio-yeux-01/workshop-archive.mjs) · [Fiche habitant](../../../../bio-yeux-01/resident.mjs)

## Matrice C01 à C10

| Critère | Résultat de R01 | Point de recette |
| --- | --- | --- |
| C01 · Exactitude des références | Les douze hex concordent et 04 vaut exactement `300/11`. | Contrôler le nuancier, notamment 04 sur retour au neutre. |
| C02 · Progression | `L` continu décroît sur tout le domaine. Les inversions minimes dues au 8 bits sont mesurées. | Balayer les voisinages de 03 et 04 à faible vitesse. |
| C03 · Naturel des tonalités | Les écarts chromatiques 0–100 mesurent 2,27 à 3,75 unités OKLab × 100. Direction rosée/dorée vérifiée sur les douze ancrages. | Décider si l’amplitude et les extrêmes sont crédibles. |
| C04 · Clarté sensiblement constante | `ΔL` théorique nul et dérive maximale de 0,338 point après encodage. | Examiner si les tonalités se lisent comme des sous-tons dans Safari. |
| C05 · Cohérence du corps | Égalité d’aplat tête/corps/surface de poitrine vérifiée, mêmes règles aux trois échelles. | Comparer cou et thorax en H et F. |
| C06 · Contours lisibles | Écart peau–trait entre 7,20 et 7,55 points `100×L` dans le balayage. Sur les 60 couples, le contraste de luminance trait–fond descend à 1,57:1 sur ivoire (01 dorée) et 1,07:1 sur ardoise (09 dorée). | Examiner spécialement 09 sur ardoise. Arbitrer la lisibilité de la silhouette sur ce fond. |
| C07 · Détails visibles | Propagation et présence des familles de détails vérifiées sous les deux extrêmes. Les intensités faibles et certains détails réduits gardent leurs règles natives. | Juger la visibilité de la cicatrice ancienne, des aréoles et des paupières, notamment à 12. |
| C08 · Indépendants préservés | Groupes SVG de cheveux, iris, pupilles, sourcils, pilosité et maquillage identiques à géométrie fixe. Réserves, opacités et positions conservées. | Vérifier l’effet de la peau sous les pigments translucides avec le commutateur. |
| C09 · Trois échelles cohérentes | Port de peinture commun, vues testées à 300, 178 et 70 px. Les simplifications suivent le moteur. | Contrôler la miniature en portrait puis en paysage. |
| C10 · Historique identique | 60 égalités octet pour octet sous Node, plus comparaisons SVG des paires affichées dans les deux navigateurs. | Vérifier côte à côte sur les deux fonds. |

## Vérifications et publication

| Vérification | Résultat |
| --- | --- |
| Baseline Node | **232 tests existants réussis**. Ils couvrent notamment les archives et le lot 03, les anciens pigments et les compatibilités du moteur. |
| Suite expérimentale R01 | **6 tests réussis**. Les 12 hex, les entrées invalides, la continuité, la quantification, les 60 égalités strictes, les contours, les peintures locales et les groupes indépendants sont vérifiés. |
| Atelier lot 03 reconstitué depuis la branche | Chromium et WebKit ont vérifié 22 versions d’archives, 2 restitutions de fiches habitants, 10 tirages et 18 planches à la demande. |
| Recette navigateur locale | Chromium **151.0.7922.34** et WebKit **26.5** avec profil tactile iPad Mini. Les douze paires H/F, les 60 cases, quatre gros plans, deux fonds, les commandes et neuf comparaisons SVG affichées passent dans chaque moteur. Le défilement reste dans la matrice à 390 px et les essais couvrent 768 et 1 024 px. |
| Recette navigateur sur Pages | Le même parcours a réussi sous Chromium et WebKit avec les fichiers de la publication et contrôle des trois empreintes du manifeste. Le relais HTTP local du banc d’essai récupérait les fichiers en HTTPS avec validation du certificat. |
| Publication | Build Pages `built` pour `fce02e2aabd294e9ab53ddeaea2ef340d49522c5`. Le manifeste fixe le commit source `6a2ea566ce7799214804a717e5035bd4155b3ca4` et le bundle `pigment-09fca7e6b6a4eba5.js`. Les quatre réponses HTTPS correspondent octet pour octet au build local. La différence cumulée sur la source Pages `main` est limitée à ces quatre fichiers statiques sous le chemin demandé. |

[Manifeste public](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r01/version.json) · [Suite Node de l’étude](../../../../preview/bio-epure-03-l04-r01/study.test.mjs) · [Recette navigateur](../../../../preview/bio-epure-03-l04-r01/browser.test.cjs)

Reproduction avec Node et les navigateurs Playwright installés.

```sh
npm ci
npx playwright install chromium webkit
node --test tests/*.test.js bio-col-01/tests/*.test.mjs bio-yeux-01/tests/*.test.mjs preview/bio-epure-03-l03-r01/study.test.mjs preview/bio-epure-03-l04-r01/study.test.mjs
node preview/bio-epure-03-l04-r01/measure.mjs
node preview/bio-epure-03-l04-r01/build.mjs /tmp/microcosme-pigmentation
PREVIEW_DIR=/tmp/microcosme-pigmentation node preview/bio-epure-03-l04-r01/browser.test.cjs
```

## Limites et arbitrages

- L’amplitude de tonalité proposée reste à valider, en particulier sur les références 01, 04, 06 et 12. Les distances OKLab et rapports de luminance décrivent les fichiers produits. L’iPad physique fournit le jugement visuel.
- La faible différence de luminance du trait 09 doré sur ardoise est le principal point de vigilance. Le prototype garde le même trait d’un fond à l’autre. Juger l’ensemble du bord, de l’aplat et du fond avant de décider si une correction de contraste est nécessaire.
- Les traces très anciennes et certains volumes sont volontairement discrets selon les réglages natifs. Leur présence dans le SVG ne garantit pas leur visibilité à 70 px. Les régions sans calque anatomique distinct suivent la silhouette existante.
- L’étude porte sur l’adulte H/F, les surfaces et les profils rendus par ce compositeur. Les valeurs intermédiaires sont mesurées sur la grille des pas de l’interface. Les appuis colorés sont en sRGB. Les coefficients de cette proposition restent séparés des formats et de la direction artistique validée jusqu’à arbitrage.

## Recette sur iPad physique

1. Ouvrir **Références H/F** en portrait. Choisir **04 Beige doré** et vérifier `#dbbf88` dans l’aperçu. Comparer 01, 04, 08 et 12 sur ivoire puis ardoise. Faire défiler jusqu’à la dernière ligne et vérifier que ses vues apparaissent.
2. Dans **Tonalités**, comparer 0, 25, 50, 75 et 100 pour **01**, **04**, **06**, **09** et **12**. Observer les changements entre rosé et doré à luminosité perçue comparable. Déplacer les deux curseurs, vérifier que la pigmentation garde la tonalité, puis utiliser le retour à la tonalité naturelle et choisir une référence.
3. Dans **Anatomie et détails**, choisir H allongé puis F aux maxima. Comparer 01 et 12 dans les trois tailles et les gros plans. Contrôler la continuité de peau, le trait, les aréoles, les paupières et la lecture du bassin. Basculer le maquillage, puis passer une cicatrice de récente à très ancienne. Vérifier particulièrement le contour **09 à tonalité 100 sur ardoise**.
4. Dans **Comparaison historique**, comparer les trois paires à 04 / 50. Basculer les formes historiques puis changer H/F. Vérifier le message d’identité et la même image dans chaque paire. Refaire un passage en paysage et relever référence, tonalité, fond, morphologie et échelle pour tout écart. [Ouvrir la preview sur iPad](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r01/)
