# BIO-EPURE-03-L05-R01 · Convergence et stabilisation de l’atelier adulte

L’atelier du lot 05 reprend le moteur et la feuille de style du lot 04 à l’octet près. La livraison établit la conformité des **1 282 identifiants** d’inventaire par jointure, rejoue les **301 cas** du socle et vérifie les modules combinés sur huit témoins H/F. La recette physique et les mesures Safari sur iPad restent à valider par le porteur. [PR nº 86](https://github.com/Thsethse/Microcosme/pull/86) · [Preview](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l05-r01/) · [Recette iPad](RECETTE_IPAD.md)

## Base et sources

La PR nº 85 a pour tête `729acc6f2b5025ebcbad7749dbde5af164fbabe9`. Git confirme que `docs/bio-epure-03-l05` descend de cette tête par `63521c8` (contrat) puis `af0d27aeeaae73994912c8eee4eae4b6040f6568` (mission). La branche `codex/bio-epure-03-l05-r01` part de cette seconde révision et la PR vise la branche documentaire. Les quatre lots précédemment validés figurent dans l’ascendance.

- Autorisation et arbitrages · [Contrat maître](../CONTRAT_MAITRE.md) · [Contrat lot 05](../CONTRAT_LOT_05.md) · [Mission R01](../MISSION_LOT_05_R01.md)
- Inventaire, formats et garanties du socle · [Inventaire BIO-EPURE-01](../../bio-epure-01-r01/INVENTAIRE.md) · [Dépendances](../../bio-epure-01-r01/DEPENDANCES.md) · [BIO-SOCLE-01](../../bio-socle-01/CONTRAT.md) · [Contrat technique BIO-SOCLE-02](../../bio-socle-02-r01/CONTRAT-TECHNIQUE.md) · [Rapport de robustesse](../../bio-socle-02-r02/RAPPORT.md)
- Résultats normatifs précédents · [Lot 01](../l01/RAPPORT.md) · [Lot 02](../l02/RAPPORT.md) · [Lot 03, étude](../l03/RAPPORT_R01.md) · [Lot 03, intégration](../l03/RAPPORT_R02.md) · [Lot 04, étude](../l04/RAPPORT_R01.md) · [Arbitrages chromatiques](../l04/ARBITRAGES_R01.md) · [Lot 04, intégration](../l04/RAPPORT_R02.md)

## Modifications et correction

| Modification | Éléments, justification et vérification |
| --- | --- |
| Matrice de convergence | Une ligne par famille relie les identifiants originaux, les destinations individuelles et les conditions. Chaque arbitrage E01–E10, E-TRANS-01 et les décisions ultérieures ont un emplacement et une preuve. Les contrôles tactiles physiques ont leur propre statut. |
| Catalogue | Chemins de la fiche v2, types, domaines, références, clés, contraintes, dépendances et points d’entrée existants. Les commandes d’atelier, la provenance, les valeurs effectives, les champs absents du canon et les projections dérivées sont documentés. |
| Tests de convergence | Huit témoins combinés, trois représentations, conservation des archives et du canon, latence simultanée de neuf calques et vérification de la couverture documentaire. Recette tactile simulée pour marque, cicatrice et peinture, sur le même personnage. |
| Correction de recette | Le contrôle historique du socle attendait le texte « archive historique » à l’import isolé de l’apparence active. Le lot 04 affiche « Apparence complète restaurée. Le document d’apparence contient uniquement les réglages de la base active. ». L’assertion utilise cette formulation et vérifie toujours que la seconde mémoire est absente. L’échec précédent jusqu’à ce point apparaît dans les journaux Actions de la PR nº 85. |
| Distribution | Build dédié et liens de recette. Le moteur, les données, les styles, les solveurs et les formats servis correspondent au lot 04. Le HTML diffère par l’identifiant de mission et le pied de page. La publication Pages est un commit statique de quatre fichiers sous le chemin demandé. |

[Matrice de conformité](MATRICE_CONFORMITE.md) · [Catalogue](CATALOGUE_CARACTERISTIQUES.md) · [Tests combinés](../../../../bio-yeux-01/tests/convergence.test.mjs) · [Recette navigateur](../../../../bio-yeux-01/tests/editor-lot02-browser.cjs) · [Échec du contrôle hérité](https://github.com/Thsethse/Microcosme/actions/runs/46159054576/job/141022035322) · [Exécution de convergence sur la PR](https://github.com/Thsethse/Microcosme/actions/runs/46187010409/job/141109060226)

## Résultats des tests

| Vérification | Résultat et couverture |
| --- | --- |
| Baseline Node 24.22.3 | **245 réussis, 0 échec**. Exécutés sur la base documentaire avant les modifications. Les suites couvrent le jeu, le catalogue, l’atelier, les planches de recalibrage et de pigmentation. |
| Robustesse BIO-SOCLE-02-R02 | **301 cas rejoués** dans 7 tests de cette suite, soit 108 croisements, 48 configurations à graine fixe, 64 fiches, 22 archives historiques, 32 ateliers invalides, 24 données résidentes invalides et 3 sources invalides. Les cas valides d’atelier vérifient 1 404 comparaisons SVG et les résidents 192. |
| Convergence Node | **10 réussis, 0 échec**. Chaque base est testée à quatre niveaux, incluant min./max., intermédiaire fractionnaire et repère 04/50. Les ouvertures effectives satisfont le solveur, l’extrême haut provoque un ajustement conjoint et le rendu atelier et fiche coïncident aux trois échelles sur le même état. Les SVG sont finis et leurs liens de découpe sont valides. Les demandes anatomiques et la deuxième mémoire corporelle restent exactes après lecture. |
| Latences et continuité | Les demandes de neuf calques restent disponibles lors d’une suspension simultanée et se reprojettent à l’identique lorsqu’elles sont réactivées. Identité, peau, marques naturelles/acquises, historique et provenance d’une version de génération étrangère préservés dans les témoins. Le lecteur restitue les résultats enregistrés. |
| Recette complète locale | Chromium 151.0.7922.34 et WebKit 26.5. Par moteur, 22 versions historiques, trois espaces, 18 planches, 646 SVG sur ouverture, 10 tirages ciblés, 12 références de peau, 4 positions de hauteur éditées, 2 témoins à froid et 2 restaurations colorées. Les contrôles des dispositions 390/768/1 024 px et des commandes de peau à au moins 44 px passent. |
| Recette combinée tactile locale | Sur les deux moteurs, trois placements dans le même personnage. Les trois vues et demandes hors de ces calques restent cohérentes. Les fonds ivoire et ardoise donnent les mêmes SVG, incluant les contours. Après fermeture et réimport, mêmes trois vues et même archive. |
| Recette du socle après correction | Chromium et WebKit réussis sur la preview du socle reconstruite. Chacun couvre deux restaurations H/F, sept archives de pilosité, deux résidents, six imports atelier invalides et quatre imports résident invalides. |
| Distribution Pages | GitHub Pages indique `built`. Les quatre ressources récupérées en HTTPS avec vérification du certificat correspondent au build local. Chromium et WebKit passent la recette complète, y compris les gestes combinés, sur ces fichiers servis en boucle locale. Le runner contrôle les trois empreintes du manifeste et le commit source. |
| Chaîne complète GitHub Actions | Le contrôle jeu `tests` a réussi. Sur le premier commit de la PR nº 86, `yeux` a franchi la recette du socle qui échouait au lot 04. La chaîne GitHub complète est en cours lors de la rédaction. Les résultats ci-dessus sont ceux des exécutions locales et des fichiers publics. |
| Recette et performance sur iPad physique | **À effectuer par le porteur**. La recette fournit les gestes, relevés et résultats attendus dans les deux orientations. |

Un premier essai des tests combinés supposait que toutes les demandes minimales d’ouverture nécessitaient un ajustement. Les deux témoins minimaux sont déjà admissibles. L’assertion d’ajustement vise les deux témoins aux maxima et l’admissibilité reste vérifiée pour chaque témoin. Les tests définitifs réussissent. Les captures sur appareil physique sont à joindre à la recette si un écart est observé.

### Reprise C01 à C10 et hauteur

| Critère | Vérification de convergence |
| --- | --- |
| C01 | 12 ancres de peau exactes, noms et hex du contrat, positions inchangées à la sauvegarde et relecture. |
| C02–C04 | Grille L04 R01 de 101 101 couples, mêmes coefficients OKLab. Progression continue à clarté de tonalité constante dans le modèle. À l’encodage 8 bits, 402 inversions locales au plus 0,202 point de `100×L`, et écart maximal de 0,338 point en tonalité. |
| C05 | Même peau calculée pour les trois projections, les modules du visage et les surfaces du corps de chaque cas H/F. |
| C06 | Les SVG aux deux fonds coïncident. La vigilance validée pour la teinte 09 dorée sur ardoise reste pertinente. Le trait garde la même couleur. |
| C07 | Les détails et réserves sont recalculés dans le porteur combiné. Certains détails deviennent discrets à 70 px, selon les règles existantes. |
| C08 | Encre indépendante, paramètres locaux et géométrie préservés. Les tests vérifient les groupes SVG indépendants et les imports partiels sur peau personnalisée. |
| C09 | Trois représentations issues du même modèle, comparées à froid, avec instances SVG indépendantes au montage. |
| C10 | 60 comparaisons historiques strictes de la suite peau. Les témoins de convergence à 04/50 vérifient aussi l’égalité des trois SVG avec et sans bloc de peau, sur H et F. |
| Sourcils | Valeur de demande historique 6 exacte à la position 50. Les tests R01/R02 vérifient les bornes et la progression contextuelles, les deux plateaux possibles, les valeurs hors plage conservées et la reproductibilité des demandes anciennes. |

## Versions et continuité

| Support | Lecture et restitution vérifiées | Écriture et limites |
| --- | --- | --- |
| Apparence v1–22 | Lectures par version. Les v14–16 conservent les anciens axes de poitrine dans `chestOrigin`. Les v18–20 peuvent conserver la source des réglages retirés. Un v22 autonome signale le profil pelvien indéterminable. Migration au neutre au lot 04. | `microcosme.appearance` v23 dans `active`, y compris le bloc `skin.version:1` et les valeurs numériques précises. |
| Apparence v23 | Même dessin, demandes et valeurs effectives au réimport et v23 inchangée après réexport. Valeurs invalides, profils incompatibles et structures incomplètes rejetés. | L’apparence autonome couvre la base qu’elle contient. |
| Atelier H/F v1–2 | v1 migré au neutre, profil des yeux et mémoires conservés. v2 restauré à froid sur les deux bases avec la peau commune et les latences. | v2 avec `active.skin` unique. `inactiveBodies` et `historicalSource` suivent l’enveloppe et son profil de rendu. |
| Résident v1–2 | Les deux témoins v1 migrent vers v2 au neutre. Huit fiches v2 combinées et une fiche colorée restaurée en navigateur conservent les données et les projections. | v2 avec `biology.skin`. L’identité, l’origine des marques, les modifications volontaires et l’histoire restent dans leurs champs. Les versions de provenance de génération restent indépendantes. |
| Formats partiels et échecs | Sélection brute et JSON maquillage conservent la pigmentation. Les archives invalides laissent la dernière archive valide utilisable. Importer une fiche ne remplace pas la Création. | Les lecteurs historiques publiés avant le lot 04 restent limités à leurs formats. Les formats et profils décrits par le lot 04 sont reconduits. |

Les deux profils peau de l’atelier sont `bio-epure-03-l04-svg@1` et `bio-epure-03-l04-svg@1/historical-eyes`. La fiche v2 utilise le profil de peinture actuel. Fond, encres dérivées, caches et SVG restent hors des données d’autorité. Les dix expériences du Laboratoire reprennent leurs graines, leurs versions et les mêmes contextes de rejeu. La sauvegarde garde les demandes indépendamment de ces graines. [Spécification des migrations du lot 04](../l04/RAPPORT_R02.md#versions-de-données-et-de-rendu)

## Mesures comparatives

Banc Linux x64, AMD EPYC 9V74 avec quota de deux cœurs, Node 24.22.3, Chromium 151.0.7922.34 et WebKit 26.5, profil tactile Playwright iPad Mini. Les quatre réponses du lot 04 viennent de l’URL HTTPS publiée. Les deux distributions statiques sont servies en boucle locale, sans cache HTTP, en alternant l’ordre par paire. Chaque ouverture utilise un contexte navigateur frais. Les mesures de démarrage partent de la navigation et s’arrêtent au marqueur « prêt ». Pour éviter le coût d’un contexte neuf par geste, six de ces contextes exécutent chacun 24 entrées de curseur, 24 changements de fond et 24 changements d’espace. Le lot de changements de fond mesure le travail synchrone de mise à jour, trois vues principales et autres gros plans compris. Le curseur est mesuré jusqu’au remplacement DOM des trois vues. Le changement d’espace est mesuré jusqu’à la trame suivante. Le premier dépliage **Corps** est mesuré jusqu’à l’insertion DOM de la planche. Le banc ne mesure ni le transport Internet pendant l’essai ni la présentation effective des pixels par le GPU.

Les chiffres en millisecondes donnent **médiane [P10–P90]**. À 6 et 9 observations, les extrémités de la plage sont les mesures extrêmes avec le calcul de quantile retenu.

| Mesure, observations par lot et moteur | Chromium lot 04 | Chromium lot 05 | WebKit lot 04 | WebKit lot 05 |
| --- | ---: | ---: | ---: | ---: |
| Démarrage, 9 | 276,70 [241,80–352,30] | 259,60 [230,40–354,90] | 546 [318–763] | 547 [489–696] |
| Trois vues et gros plans, mise à jour synchrone, 144 | 38,45 [34,20–57,00] | 38,20 [34,90–46,80] | 49 [44–57] | 49,50 [44–56] |
| Entrée pigmentation → mise à jour DOM, 144 | 59,50 [53,80–71,30] | 60,50 [55,50–67,40] | 69 [63–87] | 68 [63–80] |
| Ouverture d’un espace → trame suivante, 144 | 16,70 [13,70–18,50] | 16,70 [12,20–20,40] | 37,50 [29–76] | 36 [30–95] |
| Premier dépliage Corps → mise à jour DOM, 6 | 121,45 [103–129] | 102,05 [88,20–126,80] | 135,50 [123–154] | 135,50 [129–146] |

Dans un processus Node séparé avec 5 échauffements puis 30 paires, le calcul des **trois SVG de la fiche H combinée** via `renderResident`, validation du canon et sérialisation SVG comprises, mesure **39,04 [34,79–43,69] ms** au lot 04 et **39,07 [34,54–45,66] ms** au lot 05. Chaque paire renvoie exactement les mêmes 136 825, 132 034 et 115 401 octets pour les trois SVG. Le temps de peinture navigateur et le transfert du document sont en dehors de cette mesure.

| Ressources observées dans les deux distributions et les deux moteurs | Nœuds DOM | SVG totaux | SVG dans la planche Corps | Ressources réseau de la page après le HTML |
| --- | ---: | ---: | ---: | ---: |
| Au démarrage | 4 794 | 18 | 0 | 2 |
| Après première ouverture Corps | 7 014 | 44 | 26 | 2 |
| Après 12 cycles supplémentaires puis repli | 7 014 | 44 | 26 | 2 |

La planche déjà calculée reste dans le DOM selon le fonctionnement validé du lot 01. Les cycles ne font pas croître les comptes ni les requêtes observées. Ces mesures portent sur le DOM et la liste des ressources, sans profil de tas JavaScript ou de mémoire graphique. Les ressources d’amorçage communes sont le bundle de **702 966 octets** et le CSS de **21 551 octets**. Les plages se recouvrent pour les mesures interactives. Avec un moteur identique, elles ne révèlent pas d’écart reproductible imputable à un changement applicatif. [Banc reproductible](../../../../preview/bio-epure-03-l05-r01/measure.cjs) · [Recette et relevés physiques](RECETTE_IPAD.md#9--mesures-comparatives-physiques)

## Reproduction et publication

```sh
npm ci
npx playwright install chromium webkit
node --test tests/*.test.js bio-col-01/tests/*.test.mjs bio-yeux-01/tests/*.test.mjs preview/bio-epure-03-l03-r01/study.test.mjs preview/bio-epure-03-l04-r01/study.test.mjs
node preview/bio-epure-03-l02-r01/build.mjs /tmp/microcosme-l02
node preview/bio-epure-03-l05-r01/build.mjs /tmp/microcosme-l05
PREVIEW_MISSION=BIO-EPURE-03-L05-R01 PREVIEW_DIR=/tmp/microcosme-l05 REFERENCE_DIR=/tmp/microcosme-l02 \
  node bio-yeux-01/tests/editor-lot02-browser.cjs
baseline=https://thsethse.github.io/Microcosme/preview/bio-epure-03-l04-r02
mkdir -p /tmp/microcosme-l04
for file in index.html style.css version.json atelier-17a8b64656ce40a4.js; do
  curl -fsS "$baseline/$file" -o "/tmp/microcosme-l04/$file" || exit
done
BASELINE_DIR=/tmp/microcosme-l04 PREVIEW_DIR=/tmp/microcosme-l05 node preview/bio-epure-03-l05-r01/measure.cjs
git worktree add --detach /tmp/microcosme-l04-source cc0b076af83c060c48479da05380d475720e3d9e
BASELINE_SOURCE_DIR=/tmp/microcosme-l04-source node preview/bio-epure-03-l05-r01/measure.cjs --render-only
```

GitHub Pages publie les quatre fichiers statiques depuis `58afb9da84061616cb18e7543a90a08abf883427` sous le chemin demandé. Le manifeste identifie la source `5057e244da869865adc7c74cffaa2450a5119eab` et la référence artistique `c18aa4d54873f19186d6c1af7e17aa22e566dda1`. Le JavaScript `17a8b64656ce40a4dfef1542a89ef007424003ecd9c7f815f989b9678e9302a0` et le CSS `f01caa37375225a4bbac42153f0cb58ff72a7d22330e5dc73187985fafd17054` correspondent au lot 04 publié. [Preview](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l05-r01/) · [Manifeste public](https://thsethse.github.io/Microcosme/preview/bio-epure-03-l05-r01/version.json) · [Commit de publication](https://github.com/Thsethse/Microcosme/commit/58afb9da84061616cb18e7543a90a08abf883427)

## Limites et recommandation

Les paliers de hauteur sous la contrainte anatomique, le contraste de 09 dorée sur ardoise, les détails discrets à 70 px et l’ambiguïté de profil des v22 autonomes sont les limites acceptées des lots antérieurs. Le catalogue expose les champs indisponibles et les distinctions que le format actuel ne représente pas. L’exhaustivité de l’inventaire et la couverture des versions s’accompagnent de scénarios représentatifs sur les domaines continus.

**Clôture recommandée après validation physique par le porteur.** Les formats, dessins, contrôles d’intégrité et mesures comparatives vérifiés permettent de passer à cette recette. Le point de décision porte sur la lisibilité, le geste tactile, la fluidité et les restaurations à froid sur Safari iPad. Le verdict de ce rapport reste « livré pour validation ». [Recette finale](RECETTE_IPAD.md)
