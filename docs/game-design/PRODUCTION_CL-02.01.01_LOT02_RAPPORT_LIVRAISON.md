# CL-02.01.01 · Lot 02 — Compositions environnementales

**T03 seul, point de contrôle intermédiaire.** La PR cumulative de `codex/cl-02-01-01-lot02-compositions` vers `main` complète ce rapport avec le SHA qui l’inclut, les résultats CI et PPLE-02 liés à ce SHA, le manifeste et le lien Safari iPad. La recette physique et la décision d’acceptation appartiennent au porteur.

## Références et périmètre du diff

- [Mission lot 02](https://github.com/Thsethse/Microcosme/blob/74c864774efd811fd101e3bc219c1638f984390e/docs/game-design/PRODUCTION_CL-02.01.01_LOT02_MISSION_CODEX.md) sur `docs/cl-01`, blob vérifié `aabdfcfdb7da2b71db77512acf77988c6ae89e19`. [Validation et migration du lot 01](https://github.com/Thsethse/Microcosme/blob/3ebfa9ef86344e39a2479f8c4de96328169a0d5a/docs/game-design/PRODUCTION_CL-02.01.01_LOT01_MISSION_CODEX.md), blob `4c88311d3731423c8813f94499302a68c9ee0364`.
- Au SHA `345cead25202438cbe8a22b5a7123e8a527293c5`, [contrat](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_CONTRAT.md), [recette](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_RECETTE.md), [migration de réalisation](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_REALISATION_MIGRATION.md) et [migration de cadrage](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_MIGRATION.md). Continuité par le périmètre, le cadrage CL-02.01, la migration CL-02, le réexamen, la feuille opérationnelle actualisée, la clôture, le bilan et la migration CL-01, le [contrat directeur](https://github.com/Thsethse/Microcosme/blob/78d7d4fda95b14c3d35e54899105b988c89a6eb7/docs/game-design/PRODUCTION_REV-01_CONTRAT_DIRECTEUR.md) et la [continuité REV-01](https://github.com/Thsethse/Microcosme/blob/78d7d4fda95b14c3d35e54899105b988c89a6eb7/docs/game-design/PRODUCTION_REV-01_CONTINUITE.md) sur `docs/j03`. Les réserves se cumulent par référence.
- Option B. L’ancêtre commun de `main` et du lot 01 est `425908da5f5a8807815c34c0b8d70d5fe03a94d0`. La [PR 119](https://github.com/Thsethse/Microcosme/pull/119) reste ouverte, non fusionnée, à `da57c4e1092ba6e62596d79d7ea3414cb038ec22` ([rapport L01](PRODUCTION_CL-02.01.01_LOT01_RAPPORT_LIVRAISON.md)). Les branches locale et distante du lot 02 ont démarré à ce commit. [Diff technique du seul lot 02](https://github.com/Thsethse/Microcosme/compare/da57c4e1092ba6e62596d79d7ea3414cb038ec22...12640551a50e0fb1258afa5c13fd5a9b11b9c8f4). La livraison ajoute ce rapport au code `12640551a50e0fb1258afa5c13fd5a9b11b9c8f4`. Pour inclure le rapport, comparer le SHA L01 au SHA de tête de la nouvelle PR.
- Vérification préalable de `tests.yml`, `pple-02.yml`, des règles d’admission et du basculement Pages. CI et PPLE-02 actives, PPLE-01 désactivée manuellement, Pages en mode workflow. CI identique dans les deux parents, contrôle de la tête de PR, même dépôt, base main, une seule PR associée au nouveau SHA. Publication native depuis main avec archive identifiée par PR et SHA. Les workflows et les scripts de publication restent intacts.

## Réalisation et fichiers

Dans [preview/cl-02-compositions](../../preview/cl-02-compositions/), les modules suivants constituent la totalité du code applicatif ajouté.

1. **Contrat.** `contract.mjs` définit les lieux, les groupes versionnés, la fenêtre et les réglages. Le code C1 sérialise lieu, graine, largeur, hauteur, densité relative, poids des conifères, écart en dixièmes de case, répartition, groupe, largeur de passage et présence du rocher. C1 fixe les versions et dépendances de cette édition. La référence et les paramètres sont vérifiés avant génération. Les échelles sont l’élément L01, le groupe réutilisable et le lieu local. Le territoire reste conceptuel.
2. **Génération.** `generator.mjs` utilise les profils, `generate`, `realize` et donc `validate` de L01. Les flux étiquetés de `contract.stream` passent par le tirage BIO. Les individus interprétés sont réutilisés comme dessins, avec ancrage, décalage, réflexion et état par occurrence. Les règles produisent une source si nécessaire, le rocher demandé, les membres du groupe puis les quotas arborés et le sous-bois. Tirage systématique pondéré des arbres à départ aléatoire. Répartition par tirage pondéré entre cases admissibles, avec foyers, axe sinueux, bord ou dispersion, combinables. L’écart entre cases d’arbres prime sur ces préférences. Les écarts resserrés et les compléments facultatifs sans place sont comptés ou nommés.
3. **Contraintes.** `spatial.mjs` utilise le pas de ligne 48, les dimensions 48 × 30 de J01 et les voisins orthogonaux MP05. Une occurrence par ancrage. Les disques d’emprise L01 tiennent dans la fenêtre et ne se chevauchent pas. Les obstacles tiennent dans leur case. Les ressources d’accès sur place restent traversables. Les distances de groupe portent sur les cases. La bande sinueuse réservée inclut les coudes. Un contrôle incrémental écarte les obstacles qui isoleraient une poche ou un accès. Un parcours final indépendant vérifie la continuité ouest-est, toutes les cases praticables et chaque accès sur place ou adjacent. Aucun tracé de route dans le terrain. Les garanties mondiales restent à la charge de J01.
4. **Identités.** La forêt vise 17,3 arbres pour 100 cases, sur deux rives. La clairière en vise 5,2 avec une zone centrale dégagée et une source. Les groupes « Baies et fleurs » et « Rocaille et baies » sont communs. La transition interpole les deux définitions sur cinq bandes d’un seul terrain connecté, avec une seule trouée et une seule source côté clairière. Le poids choisi à l’ouest rejoint 25 % de conifères à l’est. La couverture découle des formes obtenues.
5. **État.** `properties.mjs` initialise les ressources via `makeResource` puis lie l’état fourni par `bindState`. Les lectures filtrent les présences, relisent les stocks, recalculent le terrain et les propriétés, sans imposer l’identité initiale. La densité rapporte les occurrences à la surface de la fenêtre. L’étendue mesure la boîte des ancrages. Le couvert arboré et la couverture globale estiment l’union des disques de diamètre `coverage.span` de L01 sur 8 × 8 points par case. Cette approximation en plan se distingue de la surface des pixels, des emprises et d’une protection effective. Les faits de singularité et le repos naturel utilisent `catalog` et `natural` J03. Aucun habitant, apprentissage, jugement, usage ou rythme de simulation ajouté.
6. **Présentation.** `canvas.mjs` prépare et peint les contours exclusivement avec L01. Les motifs de sol servent de fond. Comme sur la carte J01, le dessin projette les positions et réutilise des précalculs. Le cadrage englobe les silhouettes initiales et demeure stable après retrait. `index.html`, `lab.css` et `lab.mjs` reprennent les conventions du laboratoire et de stage (commandes tactiles, fiche et dialogues) sans démarrer le jeu. Une vue épinglée et un état courant en mémoire. Aucun accès aux parties. [Déclaration PPLE](../../pple-preview.json) sous `isolated-v1`.

## Contrôles techniques

Les [tests Node](../../tests/cl-02-compositions.test.mjs), le [parcours navigateur](../../tests/cl-02-compositions-browser.cjs) intégré à [browser.cjs](../../tests/browser.cjs) et les [séries de mesure](../../tests/cl-02-compositions-measures.mjs) complètent les suites historiques. Les numéros ci-dessous sont locaux au lot 02. La PR porte les résultats distants obtenus après constitution du commit.

| Contrôle | Résultat et preuve |
|---|---|
| T01 | OK. Rejeu des références du groupe, d’un arbre et d’une source par L01, coût égal au nombre de formes, profils inchangés. Aucun fichier morphologique modifié. |
| T02 | OK. Même groupe de trois membres dans les deux lieux. Ramener un stock à zéro laisse l’autre à 12. Instances indépendantes. |
| T03 | OK. Plan complet et propriétés identiques après décodage. Rejet de versions, contextes, membres, paramètres, graines ou dépendances discordants. Comparaison entre navigateurs décrite plus bas. |
| T04 | OK. 14 dispositions distinctes par cases et profils pour deux lieux et sept graines, dont 0 et 2³²−1. |
| T05 | OK. Cinq répartitions distinctes, poids extrêmes 0 et 100 %, densités 75 et 140 %, resserrements signalés à 3 cases. Comparaison des effectifs et des cibles. |
| T06 | OK. Emprises contrôlées par paires, couronnes recouvrantes autorisées, rejet hors fenêtre, collision physique et groupe incomplet. Distances de la rocaille vérifiées. |
| T07 | OK. Connectivité recalculée par le test, contrôle du passage et de la source, cas à une case, rejet d’une poche accessible uniquement en diagonale. Viabilité J01 rejouée. |
| T08 | OK. Rejets de surface, densité, passage, cycle, groupe manquant et distances contradictoires. Sur 10 × 14, graine 3, forêt à 160 %, passage de 10, rocher et rocaille, refus au terme des six essais. |
| T09 | OK. Centre ouvert, source imposée, dominante arborée, rocher optionnel. Retirer la source invalide l’initialisation. Le même retrait est conservé dans l’état évolué. |
| T10 | OK. Cinq bandes mesurées sur 16 graines dans le test et 25 dans chaque série. Variation locale admise, accès et emprises contrôlés sur l’ensemble. |
| T11 | OK. Deux disques unitaires superposés occupent 52/64 de case au total. Source seule, étendue 1 × 1, densité 1/198, 198 cases praticables. Après retrait complet, couverture nulle. |
| T12 | OK. Forêt 310, premier retrait de 34 à 33 arbres, 164 à 165 cases praticables et couvert de 60,95 à 59,56 %. Relecture sans régénération, définition inchangée. |
| T13 | OK. Stock nul à la minute 1 439, une portion à 1 440 avec `renew` historique dans le test. Aucune réapparition d’arbre, horloge locale ou acquisition automatique. |
| T14 | OK pour la suite Node L01. Génération, dérivations, identité et état. La sélection multiple, les déclinaisons, le rejeu et les excentricités sont également couverts par le parcours navigateur L01 conservé dans la CI. Voir les résultats par moteur dans la PR. |
| T15 | OK pour les suites Node et PPLE, le rejeu et la viabilité historique. J01 et CL-01 R02 sur 120 graines, J02, J03, autonomie, connaissances, prières, reconnaissance, quatre pouvoirs, sauvegardes et isolation. Résultat des parcours historiques navigateur dans la PR. |
| T16 | OK pour la mesure bornée des quatre postes, avec pointes sous WebKit à surveiller. Aucune conclusion de fluidité sur iPad. |
| T17 | OK sur le paquet local sous Chromium et WebKit, démarrage puis opérations avec toucher simulé, comparaison, variantes, réglages, largeur impossible, retrait, relecture et reproduction après rechargement. Zéro ouverture IndexedDB, témoin d’une autre édition intact. |
| T18 | Ascendance et diff vérifiés, PR 119 inchangée. Le résultat de publication et le contrôle final de la PR cumulative sont consignés dans le corps de la PR après exécution sur son SHA, seul identifiant à utiliser pour la recette. |

### Preuves de non-régression et reproduction

- `npm test` a donné 179 réussites dont six tests groupés T03. `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'` a donné 18 réussites. `npm run test:browser` inclut les deux lots et les éditions historiques. Le paquet PPLE-02 construit sur le commit technique comprend 324 fichiers inventoriés, 3 138 929 octets, stockage isolé. Contrôle du démarrage par `scripts/pple/smoke.cjs` en complément du parcours T17.
- `node tests/cl-01-r03-replay.mjs <répertoire-de-425908d>` donne 42 instantanés identiques jusqu’à J+2 avec reprise, dont trois avec les quatre pouvoirs actifs. Le banc porte sur le socle historique R02/R03. Les suites des éditions suivantes restent distinctes.
- `node tests/j03-viability.mjs` reproduit octet pour octet les [24 trajectoires R02](j03/TRAJECTOIRES_R02.ndjson) du profil historique J03. SHA-256 `fed3b4751d778c6365ba038e9684d5f0201c89ac7c750409f89f89a8ddce3128`. Reprises identiques 24/24. À 48 h, 71 survivants sur 72 dans chaque groupe. À J+7, 2 témoins et 4 avec interventions, 138 décès cumulés. La survie durable reste non démontrée. Aucune extrapolation à la démonstration isolée.
- `node tests/cl-02-compositions-measures.mjs` couvre les graines 0 à 24 sur chacun des trois lieux et cinq configurations. Ce croisement confronte les petites et grandes surfaces, les extrêmes de proportion et les contraintes de groupe sans prétendre couvrir les 2³² graines. 375 réussites au premier essai après correction des poches isolées par contrôle incrémental. Sur les réglages initiaux, couvert arboré de 48,69 à 76,83 % en forêt et 12,30 à 31,10 % en clairière.

### Transition sur 25 graines par défaut

| Colonnes d’ouest en est | Éléments pour 100 cases | Conifères parmi les arbres | Couvert arboré estimé |
|---|---:|---:|---:|
| 1–4 | 31,2 | 65,0 % | 58,9 % |
| 5–7 | 25,9 | 55,2 % | 54,6 % |
| 8–11 | 24,4 | 44,8 % | 44,7 % |
| 12–14 | 22,5 | 37,3 % | 34,2 % |
| 15–18 | 19,5 | 40,0 % | 17,9 % |

La dernière bande ne compte que deux arbres par tirage. Sa part de conifères peut remonter localement. La cible de 25 % reste pondérée. Les éléments du groupe et la source sont compris dans les densités. La superposition des couronnes tient compte des bandes voisines.

### Coûts et bornes

Sur Linux, Node 24.22.3 et Playwright 1.62.1, charger le paquet en HTTP puis exécuter `node tests/cl-02-compositions-measures.mjs <URL-de-preview/cl-02-compositions/>`. Les bibliothèques WebKit manquantes ont été extraites localement avec désactivation de la seule vérification des dépendances hôte de Playwright. La CI conserve son installation habituelle. Mesures ponctuelles, avec d’autres suites en cours et résolution de l’horloge parfois limitée à la milliseconde. Un zéro est une durée sous la résolution observable.

Chacune des trois charges couvre vingt graines de 0 à 19 sur chaque moteur, permettant de relever l’avant-dernière et la pire observation. Réduite, clairière 10 × 8 à 75 %, 13 éléments. Représentative, forêt 18 × 11 à 100 %, 58 éléments. Limite, forêt 24 × 14 à 86 % avec rocher, 84 éléments. Égalité stricte sur les 60 paires entre moteurs des références individuelles, cases, décalages, orientations et propriétés, sans exiger d’égalité des pixels.

**Millisecondes par lieu, médiane au rang 10 / p95 au rang 19 / maximum.** La génération inclut sélection, géométrie, contrôle incrémental des candidats et initialisation. La validation spatiale chronomètre le contrôle indépendant du plan complet et est retranchée de la génération. Les propriétés utilisent les accès vérifiés. Canvas comprend préparation à froid des tracés, fond, dessin et lecture d’un pixel hors interface, sans les attentes entre images de la démonstration.

| Moteur et charge | Génération | Validation | Propriétés | Canvas |
|---|---:|---:|---:|---:|
| Chromium 151.0.7922.34 · réduite | 26,2 / 55,8 / 56,2 | 0,2 / 0,4 / 0,4 | 0,4 / 1,2 / 11,3 | 110,3 / 163,2 / 197,4 |
| Chromium · représentative | 88,2 / 136 / 143 | 0,4 / 0,7 / 0,8 | 0,7 / 1,6 / 1,8 | 145 / 209,3 / 217,9 |
| Chromium · limite | 113,2 / 213,5 / 232,4 | 0,6 / 1 / 1,3 | 0,9 / 2,3 / 4,3 | 139,9 / 226,2 / 242,2 |
| WebKit 26.5 · réduite | 31 / 93 / 127 | 0 / 1 / 1 | 1 / 2 / 5 | 226 / 508 / 579 |
| WebKit · représentative | 97 / 179 / 206 | 0 / 1 / 1 | 1 / 2 / 3 | 309 / 435 / 479 |
| WebKit · limite | 165 / 268 / 430 | 1 / 2 / 23 | 1 / 3 / 4 | 266 / 453 / 506 |

Le coût dépend de la géométrie et du cadrage. Maximum observé de 2 025, 5 069 et 5 113 formes distinctes préparées par lieu respectivement. Une petite fenêtre agrandit chaque dessin. Le plafond de 10 240 formes préparées ménage environ deux fois le maximum observé. Quatre spécimens par profil d’arbre, trois par autre profil et une seule source suffisent pour varier et réemployer les tracés. Les occurrences peuvent donc partager une silhouette. Les plafonds de 336 cases et 84 ancrages limitent les comparaisons par paires et les parcours du graphe. Le maximum de 8 membres par groupe et de 3 niveaux couvre les groupes témoins de 3 membres et 2 niveaux avec une marge finie. Six essais au plus, chacun parcourt une liste finie de cases. Les incompatibilités sont explicites.

Le dessin est limité à 1 200 × 760 pixels. Préparation échelonnée en interface par groupes de 720 formes au plus, un spécimen dépassant ce budget intermédiaire étant traité seul et intégralement. Le cache faible conserve les projections réutilisables. Le rendu peut encore marquer une pause, surtout sous WebKit. Aucune simplification de géométrie, promesse à grande échelle ou limite temporelle de recette.

## Parcours Safari iPad du porteur · 15 à 25 minutes

Utiliser le lien de la PR correspondant au manifeste vérifié. Aucun outil développeur ni accès aux sauvegardes requis. Relever **OK / réserve / KO / non testé** et observations libres pour chaque ligne. Les douze résultats du lot 02 restent à renseigner par le porteur.

| Repère | Manipulation et observation |
|---|---|
| R01 | Ouvrir la forêt 310, toucher **Épingler pour comparer**, puis **Clairière**. Repérer arbres, arbustes, source et sols issus de L01. |
| R02 | Comparer organisation, proportions, centre dégagé et passage. À 310, la forêt compte 34 arbres et la clairière 10 sur 198 cases. |
| R03 | Juger la crédibilité, la répétition éventuelle des silhouettes et l’impression d’ensemble. Détacher la vue pour agrandir. |
| R04 | Dans chaque lieu, saisir 310 puis **Générer**. Utiliser **Variante +1** deux fois pour observer 310, 311 et 312. Vérifier la permanence des traits identitaires. |
| R05 | Dans **Référence de départ**, copier le code, changer de variante, puis **Retrouver un lieu**, coller et reproduire. Exemple `C1.forest.310.18.11.100.65.14.mixed.berries.2.0`. |
| R06 | Activer **Groupe**. Observer « Baies et fleurs » dans les deux lieux. Choisir « Rocaille et baies », générer et passer d’un lieu à l’autre. |
| R07 | À graine conservée, faire varier un réglage à la fois, puis **Générer**. Comparer les densités, la part de conifères, l’écart, les distributions et le rocher facultatif. Lire les écarts aux objectifs. |
| R08 | Toucher **Passage**, suivre les points verts d’ouest en est et le sol relié jusqu’à la source. Varier la largeur et générer. **Tester un passage impossible** doit signaler le refus et conserver la vue. |
| R09 | Revenir aux réglages de R05, ouvrir **Transition**, désactiver la surimpression et comparer les cinq mesures locales sous la vue. |
| R10 | Consulter les chiffres immédiats puis **Propriétés et objectifs**. Vérifier ressources, ouvertures, singularités et différence entre couvert et cases bloquées. |
| R11 | Épingler la forêt initiale, **Retirer un arbre**, puis **Relire l’état**. Basculer les repères sans régénérer. Vérifier la case libérée, les valeurs actualisées et le code initial inchangé. Générer ou reproduire crée explicitement un nouvel état. |
| R12 | Enchaîner ces opérations, changer d’orientation et évaluer toucher, stabilité, lisibilité, réactivité et confort. |

## Réserves et arrêt

Les 71 arbitrages, quatre lots, 43 critères et douze conditions restent applicables dans leurs périmètres respectifs. Maintien de P1–P5, M1–M6, des quinze arbitrages parents, des clôtures J01–J03 et CL-01, de l’autorité unique, des prières, du Signe, de la Vision, du Don et de l’Exaltation. Révision du Signe R01 suspendue. Aucune migration implicite. Les réserves historiques demeurent, dont IndexedDB/Safari, isolation, reprises et contrôles physiques non attestés, viabilité, lisibilité de proximité, O10/O12, O13, O15 à O19 et intermittences WebKit.

Les douze résultats physiques positifs du lot 01 restent acquis dans leur périmètre. A01 option B maintenue, O01 reportée au lot 03 sans recalibrage ni résolution présumée. Maintien des réserves du rapport L01, dont signatures peu perceptibles, pointe WebKit 962 ms hors interface, sélections en mémoire sur trois lots, comparaison sans échelle commune, estimations graphiques, libellés J03, évidements elliptiques et limites de 1 536 formes, 32 composants, 32 liens par groupe, 32 copies par lien, 7 niveaux et 12 déclinaisons.

Les limites de ce lot sont soumises à l’examen du porteur. Aucun verdict artistique ou physique anticipé. Aucun atelier, bibliothèque persistante, éclairage horaire, scène témoin finale ou raccordement territorial jouable. Les exigences futures de course solaire est-ouest et de travail chromatique sont conservées. Arrêt à la livraison, sans fusion, clôture définitive ni ouverture du lot suivant.
