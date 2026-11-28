# BIO-EPURE-03-L05-R01 · Catalogue des caractéristiques adultes

Le format exploitable est `microcosme.adult-resident` v2. Le tableau des chemins suit les champs acceptés par `serializeResident`, `parseResident` et `renderResident`. Les références numériques décrivent des demandes d’atelier ou des références normalisées de projection. Chaque SVG est recalculé à partir des champs sauvegardés. [Contrat du socle](../../bio-socle-01/CONTRAT.md) · [API résident](../../../../bio-yeux-01/resident.mjs) · [Dépendances](../../bio-epure-01-r01/DEPENDANCES.md)

## Chemins et responsabilités

| Identifiant ou chemin stable | Type, nature, valeur et validation | Stockage et projection |
| --- | --- | --- |
| `schema`, `version` | Chaîne `microcosme.adult-resident` et entier 1 ou 2. La v2 exige les deux champs de peau. | Métadonnées de structure. L’option `migrateSkin:true` convertit une fiche v1 valide au neutre historique. |
| `identity.id` | Chaîne non blanche fournie par l’appelant. L’unicité entre habitants relève du consommateur. | Identité v1+. Aucun effet de rendu. |
| `generation` | `null` ou `{seed: string, generatorVersion: string non blanche}`. | Provenance v1+, indépendante des demandes sauvegardées. Le lecteur accepte une version de provenance inconnue. |
| `history[]` | Liste ordonnée de `{target, source}`, deux chaînes non blanches déclarées. | Historique v1+. Aucun calendrier, horodatage ou lien événementiel structuré validé. |
| `biology.body` | `adult-h` ou `adult-f`. Base anatomique. | Obligatoire v1+. Conditionne silhouette, compatibilité thoracique, réserves et paramètres de référence. |
| `biology.structure.*`, `biology.morphology.*` | Coefficients nominaux ci-dessous. L’ossature facultative présente doit porter ses six entiers. Le dictionnaire morphologique obligatoire peut être vide ou partiel. | Biologie v1+. Visage, corps et ancrages recalculés. La largeur de pied sous `structure.base` reste une dimension graphique de présentation. |
| `biology.skin.pigmentation`, `biology.skin.tonality` | Nombres finis 0–100 inclus. Pas de saisie respectifs 0,1 et 1. Neutre exact `300/11` et 50. | Biologie v2 obligatoire. Pigmentation globale des surfaces et dérivations locales. Même donnée dans les trois vues. |
| `biology.naturalHairColor` | Une des 14 clés naturelles de `palette` ci-dessous. | Biologie v1+, obligatoire. Teinture facultative prioritaire pour le rendu. Les modes liés peuvent reprendre le pigment capillaire affiché. |
| `biology.face.eyes/iris/details/brows/nose/mouth` | Blocs de demandes facultatifs. `face` obligatoire, éventuellement vide. Un bloc présent doit être complet selon sa normalisation. Domaines et références ci-dessous. | v1+. Le modèle stocke le visage sous biologie. Des axes composites tels que cernes, poches ou absence de sourcils servent au rendu. Leur interprétation biologique individuelle reste ouverte. |
| `physical.corpulence`, `physical.chest/pectorals/thoraxDetails/abdominals`, `physical.pubicHairLength`, `physical.beard` | État physique facultatif, nombres ou blocs normalisés. Poitrine réservée à F et pectoraux à H. | v1+. Le corps projette l’enveloppe, le volume et la pousse. La barbe stocke la demande sans catégorie H/F/T. |
| `biology.marks[]`, `acquired.marks[]` | Deux listes facultatives de demandes cutanées. Type, ID, forme et coordonnées ci-dessous. 24 entrées au total et identifiants disjoints. | v1+. Le choix de liste déclare l’origine. La projection fusionne les listes et recalcule la surface utile. |
| `acquired.scars[]` | Liste facultative de 16 demandes. Identifiant stable, forme, graine et maturation graphique. | v1+. Origine acquise par emplacement. Pour une future création, l’origine d’une cicatrice doit être événementielle. Le format actuel permet à l’appelant de la déclarer dans `history`. |
| `voluntary.hairstyle` | Objet obligatoire `{style, arrangement, accessories?, contrast?, monochrome?}`. Arrangement `G`, `D` ou `U` dans les combinaisons réelles du catalogue. Options booléennes. | v1+. Frange, implantation, options et arrangement peuvent être dormants selon la coupe. Aucun champ séparé de longueur, texture ou nature capillaire. |
| `voluntary.dye` | Clé facultative parmi les 26 nuances capillaires, dont 12 fantaisie. | v1+. Remplace la nuance affichée sans modifier `biology.naturalHairColor`. |
| `voluntary.shaved` | Booléen facultatif. `true` suspend la projection pileuse faciale. | v1+. Préserve `physical.beard`. La coiffure `shaved:U` et la pousse pelvienne ont leurs propres porteurs. |
| `voluntary.makeup` | Composition facultative normalisée, cinq familles et liste ordonnée de peintures. | v1+. Réutilise le calque d’atelier. Le nom d’une composition et sa bibliothèque locale restent dans le navigateur. |

La fiche exige les sections `identity`, `biology`, `physical`, `acquired`, `voluntary`, `history`, `generation`. Toute clé inconnue du niveau validé ou demande incompatible déclenche un diagnostic. Les normaliseurs des modules peuvent borner une entrée lors de la préparation d’une demande. Le validateur résident exige l’égalité avec la forme normalisée et refuse les demandes qui changeraient à cette étape. La pose de références, le réglage d’un axe et la résolution anatomique sont trois opérations distinctes.

## Corps, morphologie et peau

Les tables donnent `clé · intervalle · référence`. Les pourcentages corporels sont relatifs au dessin. `biology.structure` avance par points entiers. Les curseurs de corpulence, poitrine, pectoraux, aréoles, abdominaux et pousse pelvienne sont continus. Les coefficients faciaux varient par centième dans l’interface, affiché comme un point de pourcentage. [Ossature](../../../../bio-yeux-01/body-structure.mjs) · [Corps adulte](../../../../bio-yeux-01/adult-body.mjs) · [Modèle du visage et morphologies](../../../../preview/bio-vis-p5-i6/model.mjs)

| Chemin | Axes, domaine et référence | Effets et conditions |
| --- | --- | --- |
| `biology.structure` | `neck, shoulders, thorax, pelvis, base` 70–130, `waist` 75–125. Toutes à 100. | Applique des largeurs de référence et déplace les supports. La demande `base` est conservée par la fiche. En Création la projection du pied est fixée à 100. |
| `physical.corpulence` | 0–100, 50. | Interpole le contour de la silhouette et modifie la place disponible pour volumes et reliefs. |
| `physical.chest` | `volume 0, width 50, length 46, roundness 62, spacing 43, sag 24`, tous 0–100. | Porteur F. À volume 0, les autres demandes restent latentes. |
| `physical.pectorals` | `volume 0, width 55, height 46, angularity 62, definition 53`, tous 0–100. | Porteur H. À volume 0, les autres demandes restent latentes. |
| `physical.thoraxDetails` | `size, shape, pigment, horizontal, vertical` 0–100. H `36/13/44/54/52`, F `44/19/48/50/48`. | Référence par thorax. Position et taille bornées sur porteur plat ou volumineux. Le pigment d’aréole est relatif à la peau. |
| `physical.abdominals` | `volume 0, definition 56, width 52, obliques 46`, tous 0–100. | Définition liée au volume, à l’enveloppe et à la corpulence. |
| `physical.pubicHairLength` | 0–100, 0. | Pousse relative. Le pointillé et son emprise suivent le profil adulte R02 et les réserves sous le pli. |
| `biology.morphology` | `skull_width` 0,86–1,18, `skull_height` 0,88–1,18, `forehead_width` 0,88–1,14, `forehead_height` 0,84–1,18, `temple_width` 0,90–1,16, `cheek_width` 0,88–1,22, `jowls` 0,75–1,35, `jaw_width` 0,82–1,22. Référence 1. | Contour, calotte, arcade, enveloppes des calques. L’implantation peut être latente selon la coupe. Les cas d’étude restent identifiés dans l’inventaire B. |

Les deux valeurs de peau empruntent le même point d’entrée dans les trois projections. La peau de l’atelier est commune H/F. Les références exactes suivantes correspondent aux positions `i×100/11`, avec `i` de 0 à 11. Le choix d’une ancre remet la tonalité à 50. Les pigments et ombrages calculés ne sont pas sauvegardés. [Nuancier et conversion](../../../../bio-yeux-01/skin-colour.mjs) · [Validation](../../../../bio-yeux-01/skin-settings.mjs) · [Dérivations et limites](../l04/ARBITRAGES_R01.md)

| ID | Nom | Hex à tonalité 50 |
| --- | --- | --- |
| 01 | Ivoire rosé | #f5e1d3 |
| 02 | Beige rosé | #edcbb8 |
| 03 | Beige pêche | #e5bba0 |
| 04 | Beige doré | #dbbf88 |
| 05 | Beige chaud | #cfa77e |
| 06 | Beige ambré | #bc906b |
| 07 | Brun clair | #aa7955 |
| 08 | Brun cuivré | #956447 |
| 09 | Brun chaud | #805039 |
| 10 | Brun profond | #69402e |
| 11 | Brun sombre | #503126 |
| 12 | Brun intense | #38241e |

## Demandes du visage, de la pilosité et des cicatrices

Chaque préfixe de la première colonne est un chemin stable. Les domaines sont nominaux. Le réglage d’interface parcourt en général les crans disponibles au contexte, avec le pas nominal ci-dessous et possibilité de conserver une demande fractionnaire déjà présente. Les nombres sont des pourcentages de projection sauf degré, rapport ou compte indiqué. Le canon garde les demandes. L’apparence de l’atelier exposera aussi les projections effectives et, pour les modules facultatifs correspondants, les demandes globalement latentes quand le calque est éteint. [Dépendances et récupération](../l02/DEPENDANCES_CONDITIONNELLES.md)

| Chemin précis | Sens | Domaine | Pas d’interface nominal | Référence de normalisation |
| --- | --- | --- | --- | --- | --- |
| `biology.face.eyes.width` | Largeur | 75 à 120 % | 1 | 100 |
| `biology.face.eyes.height` | Hauteur d’ouverture | 40 à 130 % | 1 | 100 |
| `biology.face.eyes.upper` | Courbure supérieure | 50 à 150 % | 1 | 100 |
| `biology.face.eyes.lower` | Courbure inférieure | 30 à 140 % | 1 | 100 |
| `biology.face.eyes.tilt` | Inclinaison | -12 à 12 ° | 1 | 0 |
| `biology.face.eyes.taper` | Effilement des coins | 0 à 100 % | 1 | 48 |
| `biology.face.eyes.upperPeak` | Décalage du sommet supérieur | -20 à 20 % | 1 | 0 |
| `biology.face.eyes.lowerPeak` | Décalage du sommet inférieur | -20 à 20 % | 1 | 0 |
| `biology.face.iris.irisSize` | Taille de l’iris | 60 à 140 % | 1 | 100 |
| `biology.face.iris.irisRatio` | Rapport largeur/hauteur | 0,75 à 1,25 rapport | 0,01 | 1 |
| `biology.face.iris.pupilSize` | Taille de la pupille | 15 à 80 % | 1 | 45 |
| `biology.face.iris.outline` | Contour de l’iris | 0 à 10 % | 1 | 5 |
| `biology.face.iris.secondarySize` | Zone secondaire | 0 à 80 % | 1 | 50 |
| `biology.face.details.upper.count` | Nombre de plis | 0 à 2 compte | 1 | 1 |
| `biology.face.details.upper.distance` | Distance à l’œil | 0 à 100 % | 1 | 34 |
| `biology.face.details.upper.length` | Longueur | 20 à 100 % | 1 | 76 |
| `biology.face.details.upper.curve` | Courbure | 0 à 100 % | 1 | 36 |
| `biology.face.details.upper.thickness` | Épaisseur | 10 à 100 % | 1 | 33 |
| `biology.face.details.upper.intensity` | Intensité | 0 à 100 % | 1 | 42 |
| `biology.face.details.lower.count` | Nombre de plis | 0 à 2 compte | 1 | 0 |
| `biology.face.details.lower.distance` | Distance à l’œil | 0 à 100 % | 1 | 34 |
| `biology.face.details.lower.length` | Longueur | 20 à 100 % | 1 | 76 |
| `biology.face.details.lower.curve` | Courbure | 0 à 100 % | 1 | 36 |
| `biology.face.details.lower.thickness` | Épaisseur | 10 à 100 % | 1 | 33 |
| `biology.face.details.lower.intensity` | Intensité | 0 à 100 % | 1 | 42 |
| `biology.face.details.lashes.count` | Nombre de pointes | 0 à 3 compte | 1 | 1 |
| `biology.face.details.lashes.length` | Longueur | 5 à 15 % | 1 | 8 |
| `biology.face.details.lashes.spacing` | Espacement | 0 à 100 % | 1 | 48 |
| `biology.face.details.shadows.intensity` | Intensité des cernes | 0 à 100 % | 1 | 0 |
| `biology.face.details.shadows.width` | Largeur des cernes | 30 à 100 % | 1 | 68 |
| `biology.face.details.shadows.height` | Hauteur des cernes | 10 à 100 % | 1 | 46 |
| `biology.face.details.shadows.volume` | Volume des poches | 0 à 100 % | 1 | 0 |
| `biology.face.details.shadows.puffWidth` | Largeur des poches | 30 à 100 % | 1 | 67 |
| `biology.face.details.contours.upper` | Contour supérieur | 50 à 250 % | 1 | 115 |
| `biology.face.details.contours.lower` | Contour inférieur | 50 à 200 % | 1 | 74 |
| `biology.face.brows.length` | Longueur | 50 à 125 % | 1 | 100 |
| `biology.face.brows.thickness` | Épaisseur | 20 à 220 % | 1 | 100 |
| `biology.face.brows.arc` | Hauteur d’arc | 0 à 100 % | 1 | 35 |
| `biology.face.brows.summit` | Position du sommet | 20 à 80 % | 1 | 60 |
| `biology.face.brows.tilt` | Inclinaison | -20 à 20 ° | 1 | 0 |
| `biology.face.brows.angularity` | Angularité | 0 à 100 % | 1 | 20 |
| `biology.face.brows.height` | Hauteur sur le visage | 0 à 100 % | 1 | 50 historique · 6 au démarrage neuf |
| `biology.face.brows.taper` | Affinement de la pointe | 0 à 100 % | 1 | 65 |
| `biology.face.brows.spacing` | Écartement | 0 à 100 % | 1 | 50 |
| `biology.face.nose.length` | Longueur | 55 à 150 % | 1 | 100 |
| `biology.face.nose.bridge` | Largeur de l’arête | 40 à 180 % | 1 | 100 |
| `biology.face.nose.wings` | Largeur des ailes | 60 à 160 % | 1 | 100 |
| `biology.face.nose.tip` | Volume de la pointe | 30 à 180 % | 1 | 100 |
| `biology.face.nose.roundness` | Arrondi de la pointe | 0 à 100 % | 1 | 50 |
| `biology.face.nose.nostrils` | Taille des narines | 0 à 180 % | 1 | 100 |
| `biology.face.nose.tilt` | Inclinaison des narines | -100 à 100 % | 1 | 0 |
| `biology.face.nose.fills` | Intensité des aplats | 0 à 100 % | 1 | 45 |
| `biology.face.nose.lines` | Intensité des traits | 0 à 100 % | 1 | 40 |
| `biology.face.mouth.width` | Largeur | 60 à 130 % | 1 | 100 |
| `biology.face.mouth.upper` | Volume supérieur | 0 à 200 % | 1 | 100 |
| `biology.face.mouth.lower` | Volume inférieur | 0 à 200 % | 1 | 100 |
| `biology.face.mouth.cupid` | Arc de Cupidon | 0 à 100 % | 1 | 45 |
| `biology.face.mouth.peaks` | Écartement des sommets | 15 à 55 % | 1 | 35 |
| `biology.face.mouth.corners` | Hauteur des commissures | -100 à 100 % | 1 | 0 |
| `biology.face.mouth.curvature` | Courbure de séparation | -100 à 100 % | 1 | 0 |
| `biology.face.mouth.intensity` | Intensité chromatique | 0 à 100 % | 1 | 55 |
| `biology.face.mouth.thickness` | Épaisseur de séparation | 50 à 200 % | 1 | 100 |
| `physical.beard.length` | Longueur de barbe | 0 à 100 % | 1 | 30 normalisé · 11 référence Courte |
| `physical.beard.volume` | Volume de barbe | 0 à 100 % | 1 | 50 normalisé · 44 référence Courte |
| `physical.beard.density` | Densité | 0 à 100 % | 1 | 100 |
| `physical.beard.chinShape` | Forme du menton | 0 à 100 % | 1 | 25 normalisé · 12 référence Courte |
| `physical.beard.moustacheWidth` | Largeur de la moustache | 0 à 100 % | 1 | 60 |
| `physical.beard.moustacheThickness` | Épaisseur de la moustache | 0 à 100 % | 1 | 50 |
| `physical.beard.moustacheCurl` | Courbure de la moustache | -100 à 100 % | 1 | 0 |
| `physical.beard.sideburnLength` | Longueur des favoris | 0 à 100 % | 1 | 60 |
| `physical.beard.sideburnWidth` | Largeur des favoris | 0 à 100 % | 1 | 50 |
| `acquired.scars[].x` | Position horizontale | 0 à 100 % | 1 | 31 |
| `acquired.scars[].y` | Position verticale | 0 à 100 % | 1 | 63 |
| `acquired.scars[].length` | Longueur | 0 à 100 % | 1 | 46 |
| `acquired.scars[].width` | Largeur | 0 à 100 % | 1 | 24 |
| `acquired.scars[].angle` | Orientation | 0 à 360 ° | 1 | 72 |
| `acquired.scars[].curve` | Courbure | -100 à 100 % | 1 | 0 |
| `acquired.scars[].irregularity` | Irrégularité | 0 à 100 % | 1 | 14 |
| `acquired.scars[].intensity` | Intensité chromatique | 0 à 100 % | 1 | 67 |
| `acquired.scars[].traces` | Nombre de traces | 1 à 5 compte | 1 | 1 |
| `acquired.scars[].spacing` | Espacement des traces | 0 à 100 % | 1 | 34 |
| `acquired.scars[].maturity` | Maturation graphique | 0 à 100 % | 1 | 47 |

| Famille | Conditions, valeurs discrètes et références d’éditeur |
| --- | --- |
| Ouverture | La morphologie détermine contour, ancrages, réserve médiane et réserve du nez historique. `acceptsEyes` et `solveEyes` contrôlent le vecteur conjoint. Initialisation neuve `round` = `86/110/124/135/0/3/0/0` dans l’ordre des axes. Références `round, oval, almond, narrow, upturned, downturned, heavy, crescent`. `custom, historical, minimum, maximum` décrivent des états de l’atelier. La fiche garde le vecteur. |
| Iris | `primary=noisette`, `secondary=bleu` par normalisation. `heterochromia` = `none` (référence), `complete`, `central`. `pupilShape` = `circle` (référence), `vertical`, `horizontal`, `diamond`, `star`, `ring`. Les nuances sont énumérées plus bas. La taille et le ratio s’inscrivent dans l’ouverture calculée. Pigment secondaire actif avec hétérochromie, taille secondaire avec centrale et pigments distincts. |
| Détails | Plis supérieurs et inférieurs indépendants. Nombre de cils et fenêtre règlent longueur et espacement. Nombre de plis et intensité conditionnent les axes secondaires. Cernes et poches occupent la fenêtre inférieure. Les comptes sont entiers. Les réserves servent aussi au nez et à la barbe. |
| Sourcils | Booléens `absent, monobrow, slit`, initialement faux. `colourMode` = `linked` (référence), `darker`, `independent`. `colour` garde la clé de palette indépendante même en mode lié ou en l’absence de sourcils. Référence `brun-chocolat`. Presets `straight, round, angular, rising, falling, inflected, thick, fine, short` et état `custom`. Le curseur recentré va par points entiers de 0 à 100, convertis en demande historique continue. 50 s’enregistre exactement comme 6. Le domaine, les plafonds et les plateaux dépendent de l’ouverture et du contour. |
| Nez | Presets `thin, wide, long, short, rounded, pointed, flat, broadBridge, distinctNostrils`, états `custom` ou historique côté atelier. Détail `minimal 28/0, discreet 45/40, defined 77/83` pour `fills/lines`. Les réserves restent actives même quand les encres sont nulles. |
| Bouche | Presets `fine, full, wide, small, upper, lower, cupid, raised, lowered`, états personnalisé ou historique côté atelier. Le nez et la lèvre se réservent leur espace. Reliefs et intensité conditionnent les commandes secondaires. Les autres calques suivent les réserves buccales effectives. |
| Pilosité | `zones` contient six booléens `sideburns, cheeks, moustache, soulPatch, chin, jaw`. La référence atelier Courte active favoris, joues, menton et mâchoire. Presets `clean, stubble, short, full, long, pointed, goatee, patch, strap, moustache, circle, sideburns` et `custom`. `colourMode` = `hair` (référence), `darker`, `independent`. Clé `colour` par défaut `brun-sombre`. Une moustache peut rester latente faute de marge, les axes dépendent de la densité et des zones. Le rasage d’une fiche suspend les tracés sans modifier ces demandes. |
| Cicatrices | Identifiant `s[1-9][0-9]{0,8}`, unique dans la liste. `mode` = `line` (référence) ou `patch`, `sutures` booléen, `seed` chaîne de 128 caractères max (référence `Microcosme s…`). Traces entières. Presets `linear, curved, irregular, multiple, sutured, surface`. Stades graphiques `0,34,72,100`. Position sur peau, interruption aux yeux/narines/lèvres et densité à petite échelle sont des sorties du moteur. |

Les vecteurs exacts des presets historiques et les labels sont consultables dans les déclarations et les sections C, D, E2 et F2 de l’inventaire. Le futur appelant d’une création neuve doit fournir le nez et la bouche procéduraux. `initialProceduralFace()` expose les références validées. Les anciens blocs absents continuent à projeter le dessin hérité. [Yeux](../../../../bio-yeux-01/eyes.mjs) · [Iris](../../../../bio-yeux-01/iris.mjs) · [Détails](../../../../bio-yeux-01/details.mjs) · [Sourcils](../../../../bio-yeux-01/brows.mjs) · [Nez](../../../../bio-yeux-01/nose.mjs) · [Bouche](../../../../bio-yeux-01/mouth.mjs) · [Pilosité](../../../../bio-yeux-01/beard.mjs) · [Cicatrices](../../../../bio-yeux-01/scars.mjs) · [Amorces neuves](../../../../bio-yeux-01/procedural-face.mjs) · [Inventaire](../../bio-epure-01-r01/INVENTAIRE.md)

## Marques et maquillage

Le tableau décrit les chemins présents selon le type. Les demandes numériques de marques, cicatrices et maquillage gardent les fractions hors comptes entiers. L’interface de placement traduit aussi un toucher en coordonnées de surface. [Marques](../../../../bio-yeux-01/marks.mjs) · [Repère](../../../../bio-yeux-01/surface.mjs) · [Maquillage](../../../../bio-yeux-01/makeup.mjs)

| Chemin de marque | Type et domaine | Référence et dépendance |
| --- | --- | --- |
| `id` | Chaîne `m[1-9][0-9]{0,8}`. | Unique entre les deux listes du canon. |
| `type` | Individuel `mole, birth, pigment`. Groupe `freckles, pigmentGroup`. | Le type sélectionne les clés et les valeurs d’amorce. Le type ne fixe pas l’origine acquise ou naturelle dans une fiche. |
| `shape`, `tone` | Formes `circle, oval, irregular, diffuse` et tons `brown, dark, rose, light`. | Références par type dans l’ordre ci-dessus, `circle/dark`, `irregular/rose`, `diffuse/light`, `irregular/brown`, `diffuse/light`. L’encre dérive de la peau. À intensité nulle, la forme reste stockée. |
| `size`, `intensity` | Nombres 0–100 sur les deux formes de porteur. | Taille 28/44/39/45/35 dans l’ordre des types ci-dessus, intensité 68/68/68/58/64. |
| `x, y`, `elongation, irregularity, angle` | Individuels. 0–100 sauf angle 0–180° et les crans effectifs contextuels. | X/Y 30/70, 76/71, 27/75 respectivement. Allongement 42, irrégularité 57, angle 23. Les axes peuvent être suspendus par forme ou réserve. |
| `zones, seed`, `density, extent, sizeVariation` | Groupes. Zones `forehead, temples, nose, cheeks, perioral, jaw`. Graine de 128 caractères max. Nombres 0–100. | Rousseur `nose/cheeks`, `64/72/65`. Pigmentaire `temples/cheeks`, `42/72/57`. Graine par défaut `Microcosme m…`. Le solveur redistribue dans la surface permise. |

Chaque famille de maquillage comporte `enabled`, booléen initialement faux. Les peintures contiennent jusqu’à 36 éléments ordonnés, avec une forme obligatoire `shape` et le booléen `mirror`, faux par défaut. Formes `point, circle, ring, line, stripe, triangle, diamond, crescent, arc, wave, zigzag, star`. Le pas d’interface est 1, sauf liste de couleurs et autres choix discrets. Les réglages de position sont des coordonnées de surface en points relatifs. [Cinq familles et conditions](../../../../bio-yeux-01/makeup.mjs) · [Onze références et sauvegarde locale](../../../../bio-yeux-01/makeup-editor.mjs)

| Chemin précis sous `voluntary.makeup` | Sens | Domaine | Référence |
| --- | --- | --- | --- |
| `lips.colour` | Couleur | 32 hex | `#a52f47` |
| `lips.intensity` | Intensité | 0 à 100 % | `66` |
| `lips.coverage` | Couverture | 0 à 100 % | `76` |
| `lips.edge` | Épaisseur du contour | 0 à 100 % | `0` |
| `lips.edgeColour` | Couleur du contour | 32 hex | `#79243e` |
| `shadow.colour` | Couleur principale | 32 hex | `#79549e` |
| `shadow.accent` | Couleur secondaire | 32 hex ou `null` | `null` |
| `shadow.intensity` | Intensité | 0 à 100 % | `57` |
| `shadow.height` | Hauteur | 0 à 100 % | `66` |
| `shadow.extent` | Étendue horizontale | 0 à 100 % | `82` |
| `shadow.outer` | Concentration externe | 0 à 100 % | `38` |
| `liner.colour` | Couleur | 32 hex | `#151519` |
| `liner.top` | Épaisseur supérieure | 0 à 100 % | `43` |
| `liner.bottom` | Épaisseur inférieure | 0 à 100 % | `0` |
| `liner.wing` | Longueur de la pointe externe | 0 à 100 % | `37` |
| `liner.slant` | Inclinaison de la pointe | -45 à 45° | `0` |
| `liner.intensity` | Intensité | 0 à 100 % | `89` |
| `blush.colour` | Couleur | 32 hex | `#d78399` |
| `blush.intensity` | Intensité | 0 à 100 % | `65` |
| `blush.x` | Position horizontale | 0 à 100 % | `50` |
| `blush.y` | Position verticale | 0 à 100 % | `35` |
| `blush.extent` | Étendue | 0 à 100 % | `62` |
| `blush.diffusion` | Diffusion | 0 à 100 % | `72` |
| `paint.elements[].x` | Position horizontale | 0 à 100 % | 24 + 13 × (index modulo 5) |
| `paint.elements[].y` | Position verticale | 0 à 100 % | `62` |
| `paint.elements[].size` | Taille | 0 à 100 % | `35` |
| `paint.elements[].stretch` | Allongement | 0 à 100 % | `30` |
| `paint.elements[].rotation` | Orientation | -180 à 179° | `0` |
| `paint.elements[].weight` | Épaisseur | 0 à 100 % | `38` |
| `paint.elements[].colour` | Couleur | 32 hex | `#397e62` |
| `paint.elements[].intensity` | Intensité | 0 à 100 % | `84` |

Les lèvres utilisent le masque buccal, les paupières et l’eyeliner l’ouverture et les contours, le fard à joues et les peintures la surface cutanée. Les familles éteintes conservent leurs demandes dans la composition. Les dimensions et le miroir dépendent de la forme et de l’effet visible. Le fichier d’échange `microcosme.makeup` v1 porte la composition seule. Les références de maquillage historiques sont documentées dans la section J de l’inventaire. [Inventaire J](../../bio-epure-01-r01/INVENTAIRE.md#j--maquillage) · [Rendu](../../../../bio-yeux-01/makeup-render.mjs)

## Clés capillaires et pigments

Les 126 entrées `style:arrangement` du résolveur et les 119 entrées proposées en Création sont documentées individuellement avec les alias dans l’inventaire et la matrice, sections E. Une entrée historique peut rester canonique si le catalogue la résout exactement. `choice(key)`, `choices`, `ordinaryChoices` et `restoreSelection` sont les accès existants. Les clés `p5-065:D` et `p5-048:D` restent distinctes en lecture. [Entrées, labels et variantes](../../bio-epure-01-r01/INVENTAIRE.md#ecat--bibliothèque-capillaire--entrées-individuelles) · [Destinations](../l02/MATRICE.md#e) · [API du catalogue](../../../../bio-yeux-01/catalogue.mjs)

| Palette | Clé | Nom | Hex | Catégorie |
| --- | --- | --- | --- | --- |
| Cheveux, sourcils, barbe | `noir-profond` | Noir profond | #29272f | Naturelle |
| Cheveux, sourcils, barbe | `noir-ebene` | Noir ébène | #3a3035 | Naturelle |
| Cheveux, sourcils, barbe | `brun-sombre` | Brun sombre | #4b2f25 | Naturelle |
| Cheveux, sourcils, barbe | `brun-chocolat` | Brun chocolat | #694332 | Naturelle |
| Cheveux, sourcils, barbe | `chatain` | Châtain | #875435 | Naturelle |
| Cheveux, sourcils, barbe | `chatain-clair` | Châtain clair | #a57950 | Naturelle |
| Cheveux, sourcils, barbe | `blond-cendre` | Blond cendré | #b7a17a | Naturelle |
| Cheveux, sourcils, barbe | `blond-dore` | Blond doré | #d7b966 | Naturelle |
| Cheveux, sourcils, barbe | `blond-pale` | Blond pâle | #f0dfad | Naturelle |
| Cheveux, sourcils, barbe | `roux-cuivre` | Roux cuivré | #b95d32 | Naturelle |
| Cheveux, sourcils, barbe | `roux-auburn` | Roux auburn | #853d2d | Naturelle |
| Cheveux, sourcils, barbe | `gris-acier` | Gris acier | #737a83 | Naturelle |
| Cheveux, sourcils, barbe | `gris-perle` | Gris perle | #cbd0d4 | Naturelle |
| Cheveux, sourcils, barbe | `blanc-ivoire` | Blanc ivoire | #f5f1e7 | Naturelle |
| Cheveux, sourcils, barbe | `rouge-vif` | Rouge vif | #ed344f | Fantaisie |
| Cheveux, sourcils, barbe | `rouge-profond` | Rouge profond | #a12746 | Fantaisie |
| Cheveux, sourcils, barbe | `rose-clair` | Rose clair | #f0b6ce | Fantaisie |
| Cheveux, sourcils, barbe | `rose-framboise` | Rose framboise | #d74691 | Fantaisie |
| Cheveux, sourcils, barbe | `violet-amethyste` | Violet améthyste | #9756bf | Fantaisie |
| Cheveux, sourcils, barbe | `violet-profond` | Violet profond | #643c92 | Fantaisie |
| Cheveux, sourcils, barbe | `bleu-vif` | Bleu vif | #3b66e3 | Fantaisie |
| Cheveux, sourcils, barbe | `bleu-nuit` | Bleu nuit | #304680 | Fantaisie |
| Cheveux, sourcils, barbe | `turquoise-clair` | Turquoise clair | #6dcfc8 | Fantaisie |
| Cheveux, sourcils, barbe | `turquoise-profond` | Turquoise profond | #238f96 | Fantaisie |
| Cheveux, sourcils, barbe | `vert-emeraude` | Vert émeraude | #2c9b70 | Fantaisie |
| Cheveux, sourcils, barbe | `vert-sauge` | Vert sauge | #99b57a | Fantaisie |
| Iris | `brun-sombre` | Brun sombre | #4c3226 | Naturelle |
| Iris | `marron` | Marron | #82532f | Naturelle |
| Iris | `noisette` | Noisette | #9b864a | Naturelle |
| Iris | `ambre` | Ambre | #c18b36 | Naturelle |
| Iris | `vert` | Vert | #748b58 | Naturelle |
| Iris | `gris` | Gris | #929da4 | Naturelle |
| Iris | `bleu` | Bleu | #638cae | Naturelle |
| Iris | `bleu-clair` | Bleu clair | #a2c9df | Naturelle |
| Iris | `rouge` | Rouge | #b73943 | Fantaisie |
| Iris | `rose` | Rose | #df83b1 | Fantaisie |
| Iris | `violet` | Violet | #9668bc | Fantaisie |
| Iris | `turquoise` | Turquoise | #40b9b5 | Fantaisie |
| Iris | `or` | Or | #e8bb39 | Fantaisie |
| Iris | `argent` | Argent | #d5dbe0 | Fantaisie |
| Iris | `orange` | Orange | #ed873c | Fantaisie |
| Iris | `blanc` | Blanc | #f4f2e9 | Fantaisie |
| Maquillage | `#e7c5a9` | Beige porcelaine | #e7c5a9 | Naturelles |
| Maquillage | `#c89a7c` | Beige rosé | #c89a7c | Naturelles |
| Maquillage | `#ae785e` | Beige cuivré | #ae785e | Naturelles |
| Maquillage | `#85543d` | Brun cannelle | #85543d | Naturelles |
| Maquillage | `#684331` | Brun cacao | #684331 | Naturelles |
| Maquillage | `#493026` | Brun espresso | #493026 | Naturelles |
| Maquillage | `#c88e80` | Rose naturel | #c88e80 | Naturelles |
| Maquillage | `#ad7467` | Rose boisé | #ad7467 | Naturelles |
| Maquillage | `#edb3ba` | Rose poudré | #edb3ba | Roses et rouges |
| Maquillage | `#d78399` | Rose tendre | #d78399 | Roses et rouges |
| Maquillage | `#cf526f` | Rose framboise | #cf526f | Roses et rouges |
| Maquillage | `#a52f47` | Rouge carmin | #a52f47 | Roses et rouges |
| Maquillage | `#79243e` | Bordeaux | #79243e | Roses et rouges |
| Maquillage | `#a83d30` | Rouge brique | #a83d30 | Roses et rouges |
| Maquillage | `#db7452` | Corail | #db7452 | Roses et rouges |
| Maquillage | `#733447` | Prune | #733447 | Roses et rouges |
| Maquillage | `#e0b43f` | Jaune doré | #e0b43f | Fantaisie |
| Maquillage | `#dc8437` | Orange ambré | #dc8437 | Fantaisie |
| Maquillage | `#829e4d` | Vert olive | #829e4d | Fantaisie |
| Maquillage | `#397e62` | Vert émeraude | #397e62 | Fantaisie |
| Maquillage | `#4d9eab` | Bleu turquoise | #4d9eab | Fantaisie |
| Maquillage | `#3f649b` | Bleu saphir | #3f649b | Fantaisie |
| Maquillage | `#79549e` | Violet améthyste | #79549e | Fantaisie |
| Maquillage | `#ac65b2` | Mauve orchidée | #ac65b2 | Fantaisie |
| Maquillage | `#fff8e9` | Blanc ivoire | #fff8e9 | Neutres et contrastes |
| Maquillage | `#e5e2d9` | Blanc nacré | #e5e2d9 | Neutres et contrastes |
| Maquillage | `#b7b8bd` | Gris argenté | #b7b8bd | Neutres et contrastes |
| Maquillage | `#85858e` | Gris cendré | #85858e | Neutres et contrastes |
| Maquillage | `#53545e` | Gris ardoise | #53545e | Neutres et contrastes |
| Maquillage | `#28272d` | Noir anthracite | #28272d | Neutres et contrastes |
| Maquillage | `#151519` | Noir profond | #151519 | Neutres et contrastes |
| Maquillage | `#b38b4f` | Bronze | #b38b4f | Neutres et contrastes |

Les iris et les couleurs indépendantes des sourcils ou de la barbe stockent les clés effectivement sélectionnées. La classification visuelle naturelle/fantaisie existe dans la palette, sans champ d’origine naturelle ou volontaire propre à ces calques dans la fiche. Le maquillage est volontaire, quelle que soit la famille de son pigment. [Palette de cheveux](../../../../bio-col-01/palette.mjs) · [Palette d’iris](../../../../bio-yeux-01/iris.mjs) · [Noms de maquillage](../../../../bio-yeux-01/makeup-colour-names.mjs)

## Porteurs correspondants dans l’apparence de l’atelier

La fiche et l’archive d’atelier laissent les contraintes au compositeur. L’archive de travail conserve aussi les états d’activation et les sorties de solveur dans les blocs ci-dessous. Les versions indiquent à partir de quel format le bloc est représentable. [Écriture et validation de l’apparence](../../../../bio-yeux-01/appearance.mjs) · [Archive H/F](../../../../bio-yeux-01/workshop-archive.mjs)

| Donnée de travail | Chemin d’apparence | Version et état |
| --- | --- | --- |
| Catalogue, choix d’aplat, ouverture et morphologie | `character.style`, `character.arrangement`, `historicalSelection`, `palette`, `eyes`, `character.morphology` | v1+. Ouverture demandée et effective, forme et provenance si présente. Le brut garde les options capillaires et les clés de compatibilité. |
| Iris, détails, sourcils, bouche, nez | `iris`, `details`, `brows`, `mouth`, `nose` | v2/3/4/5/6+. Demandes et effectifs si actifs. En mode historique, les demandes latentes et, lorsqu’elle est fournie, la provenance de tirage restent disponibles. |
| Pilosité, marques, cicatrices, maquillage | `facialHair`, `marks`, `scars`, `makeup` | v7/8/9/10+. Les demandes et effectifs gardent la géométrie ou la composition pertinente. La catégorie de barbe et les listes masquées appartiennent à l’atelier. |
| Corps, ossature, corpulence, poitrine et pectoraux | `character.body/structure/corpulence/chest/pectorals` | v11/12/13/14/17+. La poitrine peut garder une provenance `chestOrigin`. L’enveloppe v1 ou v2 garde la seconde mémoire. |
| Aréoles actuelles, abdominaux, bassin, peau | `character.thoraxDetails/abdominals/pubicHairLength`, `skin` | Thorax v18+, aréoles actuelles v21+, abdominaux v19+, bassin v22+, peau v23. Les commandes corporelles anciennes retirées peuvent figurer dans la source historique de l’enveloppe. |

## Lecture, calcul, références et frontières

| Besoin | Entrée réelle | Limites et données à conserver |
| --- | --- | --- |
| Lire et écrire une fiche | `parseResident(text, {migrateSkin})`, `serializeResident(data)`, `migrateResidentSkin(data)` | Laisser les métadonnées et les valeurs présentes intactes. En cas d’erreur, le dernier état valide demeure affiché. Les v1 restent lisibles et migrent au besoin. Une seule base par fiche. |
| Relire une apparence ou un atelier | `parseAppearance(text, {migrateSkin})`, `appearanceDocument`, `parseWorkshop(text, {migrateSkin})`, `workshopDocument` | Atelier v1/v2, apparence v1–23. Apparence v23 avec bloc peau v1, une fois dans `active.skin`. `inactiveBodies` porte les mémoires propres au document de travail. `historicalSource` peut reprendre les v18–20 et `character.chestOrigin` les valeurs de poitrine anciennes. |
| Calculer la représentation | `renderResident(data, {representation, instance, renderVersion})`, `renderView(characterInput(selection), options)` | Portrait, pion et miniature viennent des mêmes demandes. Profil `bio-epure-03-l04-svg@1` avec peinture globale. Gérer des instances distinctes au montage conjoint. SVG, masques, emprises et encres calculées sont dérivés. |
| Récupérer des demandes ou un domaine utile | `normalizeEyes/Iris/Details/Brows/Nose/Mouth/Beard/Marks/Scars/Makeup`, `eyeDomains`, `eyeProposal`, `eyesFor`, `irisFor`, `detailsFor`, `browsFor`, `noseFor`, `mouthFor`, `beardFor`, `marksFor`, `scarsFor` | Conserver la demande et recalculer les réserves. Presets, aplats, surfaces, teintes, états masqués et géométrie ont des rôles distincts. Les champs exacts sont définis par les modules ci-dessus. |
| Identifier les deux formats partiels | `restoreSelection` / `exportSelection` du catalogue et `parseMakeup` / `makeupDocument` | Le brut historique ne porte que la sélection et ses options. Le JSON maquillage transporte une composition. L’atelier conserve sa peau dans les deux cas. Aucun des deux ne restaure les mémoires corporelles ou n’attribue une identité. |
| Rejouer une expérience ciblée | `drawEyes`, `drawIris`, `drawDetails`, `drawBrows`, `drawNose`, `drawMouth`, `drawBeard`, graine de groupe dans `normalizeMarks` et `marksFor`, `drawScar`, `drawMakeup` | Conserver graine, version, contexte et résultats lorsque le format atelier porte la provenance. Pour les marques et cicatrices la graine d’élément est une entrée de projection. Le résident ne stocke pas de bloc de tirage d’atelier. `generation` décrit sa provenance générale. |
| Outils d’atelier sans champ résident | Espace, panneau, fond, guides, vue comparative, sélection éditée, catégorie de barbe H/F/T, bibliothèque locale, profil de secours historique, quatre teintes d’étude et six gabarits non adultes | Les commandes et profils restent référencés par les 1 282 ID. Les témoins sont des cas de vérification et les planches des références. |
| Caractéristiques encore indisponibles | Nature et longueur réelle des cheveux, prédisposition pileuse, origine d’une teinte d’iris séparée, paramètres d’évolution et événement structuré de cicatrice | Le catalogue actuel porte les données de projection qui leur sont liées. Les libellés de commandes graphiques ne suffisent pas à définir d’autres données canoniques. |

[Formats et étapes de migration](RAPPORT_R01.md#versions-et-continuité) · [Matrice des arbitrages](MATRICE_CONFORMITE.md) · [Contrat technique du socle](../../bio-socle-02-r01/CONTRAT-TECHNIQUE.md)
