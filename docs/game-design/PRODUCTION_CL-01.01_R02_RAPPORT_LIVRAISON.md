# CL-01.01-R02 — Correctif du chantier des prières

La livraison prolonge la PR #114 à partir de `c8baaa881944949e08021d8f8de38454a88021c8`. Elle applique le contrat correctif clarifié à `1d268db10d0671e70283f91e3c69f44a0e69a7db` et la mission à `0265bb4eb13aa7023d3148ef806a4a6c1d643669`. Le contrat initial amendé reste référencé à `4cdb2e4b5814fae02cf6955a7ad509a08a6a7359`. La CI et la publication de la tête de la PR fournissent le SHA et la provenance de la preview.

## Correspondance entre corrections et preuves

| Exigence | Correction | Preuve |
|---|---|---|
| C01 | Suppression de `standing.mjs`. La scène utilise le dessin historique `pawn` en cache, avec le résident de la partie et son terrain. La vue `tile` contient la silhouette historique et sa base continue. | Comparaison des tracés et du cadre de trois résidents distincts dans Chromium et WebKit. [Alix](cl-01/r02/resident-0.png), [Basile](cl-01/r02/resident-2.png), [Dorian](cl-01/r02/resident-4.png). |
| C02 | Le flux dispose d’une rangée entre commandes et pied de jeu, dimensionnée par leur hauteur réelle. Le conteneur reçoit les gestes verticaux et la fenêtre modale rend le flux temporairement invisible. Le journal reste accessible sur demande. | 18 prières simultanées, ordre, hauteur et défilement, toucher d’une bulle, pause et reprise. Portrait et paysage à ×1 et ×10. [Flux de 18 demandes](cl-01/r02/flux-18.png). |
| C03 | La caméra maintient le cadrage dans les bornes que permettent les dimensions visibles. Si un axe du territoire est plus petit que l’écran au dézoom maximal, cet axe reste centré. La page conserve sa surface et les commandes se disposent autour du flux. | Sur WebKit, poussée vers le bord gauche à 0,52. La scène R01 laisse apparaître le fond vide et la scène R02 conserve le terrain visible. Rotation, fenêtre, pause et reprise vérifiées. [R01](cl-01/r02/r01-bord-de-carte.png), [R02](cl-01/r02/r02-bord-de-carte.png). |
| C03.1 | Borne haute portée de 2,55 à **6,4** pour R02. Borne basse **0,52** et projection de dézoom conservées. Le SVG affiché sur la carte reçoit sa taille de mise en page effective pour rester net en WebKit. | Pincement, limites, ancrage par le geste, déplacement, suivi et cadrage rapproché hors fiche. La boîte du dessin atteint 256 px de haut à 6,4. [Cadrage WebKit](cl-01/r02/zoom-rapproche.png). |
| C04 | Les options compatibles avec un besoin pressant et réellement accessibles passent avant l’exploration générique. Les routes connues et les actions déjà engagées restent exploitables, avec priorité aux urgences concurrentes. La mémoire des stocks évolue par observation. | Chaîne causale reproduite à terrain constant, test de connaissance périmée, obstacle, alternative et fruit détenu. Voir le relevé ci-dessous. |
| C05 | Un signe ou une vision peut servir le besoin de la prière qui l’a motivé. Les urgences et les solutions autonomes limitent les choix. Une suspension légitime est tracée et retranchée du délai d’inactivité, avec reprise possible sous l’échéance absolue. | Deux soifs urgentes ciblées, suspension et reprise avec restauration, bilan des suivis, bénéfices, refus et abandons sur les graines naturelles. |
| C06 | Profil versionné propre à R02, 8 sources, 8 arbustes, 2 arbres et 6 fondateurs. Schéma `microcosme.cl-01.prieres.r02` et base locale `microcosme-cl-01-r02`. | 120 graines, mêmes données pour une même graine, emplacements uniques et praticables, contrôle de connectivité et d’accès au départ, incompatibilité de schémas R01/R02 vérifiée. |
| C07 | Un besoin à 45 ou moins déclenche d’abord recherche ou action réalisable. Demande si recherche attestée sans solution, échec sans alternative, incapacité attestée ou urgence. Une solution autonome engagée peut clore une demande en conservant l’épisode dans le journal. | Cas de seuil isolé, repos, soif et faim, 18 urgences simultanées, alternative face à l’échec et fréquence détaillée par groupe. |
| C08 | Préservation du registre de puissance, des délais, coûts et gels des pouvoirs, de la croissance des connaissances et des profils historiques. | Tests T01–T10 existants, régressions J01–J03, tests correctifs, restauration du don et de l’exaltation actifs, contrôles PPLE et contrôles navigateur. |

## Causes reproduites et limites des conclusions

**O02.** Avec six habitants et 18 demandes en WebKit, la zone R01 mesurait 508 px de haut et son contenu 910 px. Elle se terminait à y=700 alors que la fiche commençait à y=634. Le conteneur portait `pointer-events: none`. Le nouveau flux est un voisin des panneaux et reçoit ses propres gestes. Le balayage est émis par Chromium. En WebKit mobile automatisé, le défilement est déclenché dans le conteneur et les bulles sont ouvertes par toucher. Le pincement WebKit passe par les deux événements pointeur du véritable gestionnaire de carte.

**O03.** Déplacement gauche et dézoom à 0,52 reproduisent le fond vide avec une page de 1180 × 820 px sans débordement du document. La caméra R01 autorisait le bord du monde au centre de l’image, ce qui explique cette reproduction. La cause exacte du déplacement observé sur l’iPad du porteur reste à confirmer. O10 à O12 restent des réserves de recette.

**O04.** Graine 2, habitant finissant par `85`, minute 1941 en R01. Satiété 41,71, hydratation 74,04, énergie 83,85, `arbuste-2` connu à cinq pas et douze fruits disponibles. Il sélectionne une recherche d’eau. La recherche d’un besoin sans solution connue pouvait l’emporter sur un besoin plus pressant avec solution réalisable. À territoire R01 et fondateurs identiques, le moteur corrigé sélectionne `arbuste-2` à 1876, réserve une portion à 1986, récolte à 1991 et consomme à 2001 avec +20 de satiété. Les événements 1251, 1282, 1285 et 1293 sont liés. Cette reproduction démontre un mécanisme de non-consommation. L’origine exacte de l’épisode observé sur iPad reste incertaine.

**O05.** En R01, l’étape de guidage est un candidat de curiosité, absent dès qu’un besoin est vital. Même lorsque la boucle saute les minutes de sommeil ou de priorité vitale, la comparaison finale soustrait toujours l’heure du dernier progrès à l’heure absolue. En R02, les essais ciblés sur les graines 1 et 2 sélectionnent réellement un pas de signe pour la soif critique. Une suspension pour besoin concurrent conserve les minutes de marche et le temps d’inactivité utile. Deux essais naturels ciblés sur la graine 1 reconnaissent une source avec le signe (découverte 119, reconnaissance 120), puis un arbuste avec la vision (découverte 324, reconnaissance 325). Les deux états se rechargent à l’identique. Les résultats des 12 trajectoires guidées ci-dessous distinguent arrivées, découvertes et reconnaissance. L’issue rapportée sur iPad reste propre à ce parcours.

## Paramètres et distribution

- Sources à 6 portions initiales et effet de 40 en hydratation, arbustes à 12 fruits et effet de 20 en satiété. Renouvellement naturel de 1 par 1 440 minutes et améliorations J03 reprises. Jusqu’à 24 candidats par génération, avec le contrôle J03 de l’ouverture dans un rayon de 16 pas.
- Sur 120 graines, les 960 sources et 960 arbustes couvrent des distances de Manhattan allant de 1 à 47 et de 1 à 46 cases depuis le sanctuaire. La médiane vaut 18 dans les deux catégories, avec 526 sources et 551 arbustes au-delà de 16 cases. Dans chaque monde, au moins une ressource est à 22 cases ou davantage. Ces mesures décrivent la dispersion, en complément du contrôle de connectivité.
- Seuil d’entrée 45, urgences vitales existantes, satisfaction 70, délai 360 minutes et fenêtre figée `max(2 h, foi / 10)`. L’évolution du stock caché attend la prochaine observation du résident. La protection des tentatives et des croyances de route s’appuie sur la durée de reprise historique.
- Le signe garde son premier marqueur au bord visible et l’espacement initial rayon + 3 avec les paliers existants. La vision compte la marche depuis son repère et garde l’échéance de 24 h. Les gel, coût, foi et maîtrise reprennent le contrat initial. Les ouvertures d’un secours et les découvertes prouvées restent distinctes.

## Viabilité et fréquence des prières

Douze graines communes. Pour chacune, quatre trajectoires démarrent avec les mêmes identifiants de fondateurs et le même hasard initial. Le témoin R01 reproduit l’ancien profil. Le témoin « densité seule » utilise exactement le territoire R02 et la logique R01. R02 autonome applique aussi la correction comportementale. R02 guidée ajoute les interventions selon le protocole J03, puis compose les réponses applicables quand une prière est disponible. Les 24 trajectoires R02 sont complétées par 24 témoins. Les parcours vont jusqu’à J+7 ou à l’extinction.

[Relevé NDJSON des 48 trajectoires](cl-01/r02/TRAJECTOIRES.ndjson)

| Mesure | R01 autonome | Densité seule | R02 autonome | R02 guidée |
|---|---:|---:|---:|---:|
| Survivants à 48 h | 71 | 72 | 72 | 72 |
| Survivants à J+7 | 2 | 53 | 64 | 70 |
| Décès | 70 | 19 | 8 | 2 |
| Décès avec déshydratation seule | 17 | 8 | 7 | 2 |
| Décès avec faim et déshydratation | 53 | 11 | 1 | 0 |
| Prières émises | 834 | 1195 | 275 | 270 |
| Prières par jour-habitant vivant | 4,32 | 2,71 | 0,56 | 0,54 |
| Prières closes sur solution autonome engagée | 0 | 0 | 111 | 142 |
| Portions d’eau renouvelées | 68 | 518 | 568 | 643 |
| Fruits renouvelés | 34 | 384 | 466 | 459 |
| Reprises identiques | 12 | 12 | 12 | 12 |

Le témoin densité et les deux groupes R02 partagent le même relief et les mêmes sites pour chacune des 12 graines. Le R01 et la densité seule partagent le même relief sur quatre graines, car le filtre de génération peut accepter un autre candidat avec 16 sites. Leur écart mêle l’effet de la densité à cet effet de sélection. À terrain identique, la correction comportementale est associée à 11 survivants de plus et à 920 demandes de moins entre la densité seule et R02 autonome. Les minima finaux des quatre jauges descendent à zéro dans les quatre groupes. Ces résultats portent sur sept jours simulés et les graines choisies.

En R02 autonome, les 275 prières comprennent 245 urgences, 17 recherches sans solution, 11 échecs et 2 incapacités. En R02 guidée, les 270 prières comprennent 240 urgences, 15 recherches, 10 échecs et 5 incapacités. La même durée d’observation en R02 permet de distinguer réduction des demandes et extinction précoce.

Les 12 signes de l’essai donnent 8 arrivées du priant, 4 expirations et 7 reconnaissances sur découverte. Les témoins comprennent 23 réceptions acceptées, 20 manifestations non comprises et 2 suivis abandonnés. Les 12 visions donnent 7 marches accomplies, 2 non-réceptions, 2 abandons et 1 expiration. Neuf visions présentent une sortie de suspension, huit comportent des pas effectifs et une donne une reconnaissance sur découverte, dans la graine 12. Les reconnaissances des signes concernent les graines 3, 5, 7, 8, 9, 10 et 11. Une fin par arrivée ou marche accomplie peut donc coexister avec l’absence de bénéfice attesté.

## Recette Safari sur iPad physique

1. Ouvrir la preview dont le manifeste porte le SHA de la PR. Dans une rencontre, comparer la silhouette et le visage avec deux autres habitants du même monde. Observer l’identité, le décor réel, l’arrêt du temps et l’ouverture du journal.
2. En portrait puis en paysage, faire défiler le flux au doigt. Ouvrir une demande vers le bas de la liste à ×1 puis à ×10, composer puis revenir. Vérifier la lisibilité et la stabilité avec une fiche déjà ouverte et après plusieurs jours simulés.
3. Dézoomer, tirer la carte vers chacun de ses bords, tourner l’iPad, pincer pour cadrer un habitant et ses alentours sans ouvrir sa fiche. Tester le suivi, puis déplacer le cadrage. Noter toute zone vide imprévue ou toute difficulté à atteindre les commandes.
4. Suivre un habitant qui connaît de l’eau ou des fruits. Observer sa décision, son déplacement et la consommation, puis la différence entre une solution engagée et une demande urgente. Essayer un signe et une vision, suivre le repère, une reprise éventuelle et la cause de fin affichée.
5. Sauvegarder avec un pouvoir actif, reprendre et vérifier l’heure, l’identité et le gel. Consigner ce qui devient compréhensible dans la boucle et ce qui reste difficile à suivre. La recette physique et la clôture appartiennent au porteur.

Les réserves historiques de REV-01 et de J01–J03 demeurent ouvertes, dont O10–O12 et l’appréciation de la viabilité durable.
