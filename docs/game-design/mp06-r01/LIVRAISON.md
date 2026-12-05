# MP06-R01 · Rapport de réalisation

Base confirmée `60520b308892b2fcdd1082a4153526606fb1c32b`, dossier normatif `69b4ac376af171a6f94a6704a0a939eea0201d7f`. Implémentation `4f7bfe12e66b2bf06c32297fe5251ebbc7a07478`. La description de la PR indique le SHA de livraison complet, les mesures et l’état Actions pour cette tête. [Contrat maître](https://github.com/Thsethse/Microcosme/blob/69b4ac376af171a6f94a6704a0a939eea0201d7f/docs/game-design/PRODUCTION_MP06_CONTRAT_MAITRE_R01.md)

| Lot | Réalisation | Vérifications |
| --- | --- | --- |
| 1 · Socle | O01 projette les données de MP05. Le dernier relevé sensoriel est capturé pendant la perception existante sur demande, en mémoire éphémère, séparément de la décision et du fichier sauvegardé. | T2, T4, comparaison des empreintes E01 |
| 2 · Signaux et compréhension | Intention, action, motivation datée, facteurs et expériences référencés. Résultats et transitions récentes bornés. Jauge sur les actions à durée calculable, temps écoulé pour le repos. Les détails d’une trace purgée sont indiqués comme indisponibles. | T1, R/V, I |
| 3 · Inspection | Une seule surface d’inspection. La fiche suspend la simulation et présente le modèle adulte canonique, les réserves, la capacité effective et les données de perception et de mémoire. Les ressources indiquent stocks, disponibilité, échéance et effets, séparés du savoir de l’habitant. | T1/T2, I |
| 4 · Brouillard | Projection semi-opaque des cases mémorisées, union en observation libre et individu seul en suivi, avec repère du dernier relevé actuel lorsqu’il existe. La couche peut être désactivée. | T2/T4, I |
| 5 · Temps et suivi | Portraits réductibles, accès tactile direct, suivi stable après panoramique, recentrage et sortie. Capture et restauration du cadrage et de l’état temporel lors de la fiche. Interpolation du pion existante et amortissement de la caméra en mouvement. | T3/T4, I |
| 6 · Convergence | Réutilisation du sanctuaire, de la carte, des archives, des dessins et du stockage MP05. Modale tactile avec accès alternatif par libellés, contrôle du débordement en trois dimensions Linux. Mesures exploratoires à ×1 et ×4. | I, N, QT, IP |

## Vérifications et reproductibilité

```sh
npm ci
npm test
npx playwright install chromium webkit
npm run test:browser
node tests/mp05-replay.mjs
git diff --name-status 60520b308892b2fcdd1082a4153526606fb1c32b...HEAD
```

- **T1–T4 et R/V** · 65 tests Node réussis localement au total. Les lectures causales, spatiales et cognitives donnent des instantanés et suites d’événements identiques à un témoin sans consultation. R à la graine 1984 couvre 1 440 pas et 738 événements. V couvre 480 pas par condition, graines 91 au Gué, 305 à la Lisière et 7 945 au Gué, avec respectivement 336, 326 et 318 événements identiques. Les cadences logiques examinées sont ×1, ×2, ×4 et ×10. [Tests T/R/V](../../../tests/mp06.test.mjs)
- **I et QT** · Le scénario Playwright vérifie import MP05, suivi au portrait et au pion, inspection de l’arbuste, voile, panoramique/zoom, fiche depuis pause et ×4, sauvegarde et reprise, et largeur en paysage et portrait. Il relève les distributions d’images et des pas pendant des gestes, les comptes de ressources, les durées de stockage et la reprise. Fenêtres brèves, geste automatisé et absence de mesure physique. Les mesures exactes du candidat figurent dans les logs Actions et dans la description de la PR. [Parcours](../../../tests/mp06-browser.cjs)
- **N** · Le rejeu MP05 nominal 7 jours et les cinq variations de 3 jours retrouvent les mêmes six empreintes d’état final que la livraison MP05. Les profils et règles P01, le format de sauvegarde et les fonctions biologiques, cognitives et écologiques conservent leurs données. Les 960 fichiers publiés MP04/MP05 sont intacts. Le workflow général de tests vérifie le SHA de tête MP06. [Rejeu MP05](../../../tests/mp05-replay.mjs)

## Décisions et réserves

- Le relevé instantané est indisponible après import ou restauration jusqu’au premier relevé simulé. La connaissance spatiale persiste déjà dans les mémoires. Le suivi valide est rétabli à partir d’une préférence locale liée à l’identité de partie. L’export conserve le format MP05 et les réglages de caméra restent côté présentation.
- Les signaux transitoires durent douze minutes simulées et la liste conserve cinq transitions significatives à l’écran. Le journal de simulation n’est pas étendu. Les zones de la figure réutilisent le buste canonique et les libellés alternatifs mènent aux mêmes données.
- ×10 a une équivalence logique attestée pour les conditions testées. La cadence ne jette pas les pas en retard. Elle maintient la dette en lots bornés de quatre pas. ×10 est accessible seulement dans le diagnostic QT06 et reste conditionné à la performance physique.
- REC02, CR02, CR03, CR04 et QT06 physique sont non attestés. Les réserves MP05 sur R05/R08, les métadonnées physiques manquantes, l’absence de QT06 physique et la limite WebKit Linux sont conservées. T02 reste ouvert. [Clôture MP05](https://github.com/Thsethse/Microcosme/blob/69b4ac376af171a6f94a6704a0a939eea0201d7f/docs/game-design/PRODUCTION_MP05_CLOTURE_DEFINITIVE.md)

## Fichiers

`preview/mp06-dev/` (entrée, styles, contrôleur, O01, horloge, observation, projections), `preview/mp03-dev/map.mjs`, `preview/mp04-r02-dev/controller.mjs`, `preview/mp05-dev/{play,presentation,world}.mjs`, `tests/{browser.cjs,mp06-browser.cjs,mp06.test.mjs}`, `.github/workflows/tests.yml` et les trois documents sous `docs/game-design/mp06-r01/`. [Matrice des 113 arbitrages](MATRICE.md) · [Recette Safari iPad](RECETTE_IPAD.md)
