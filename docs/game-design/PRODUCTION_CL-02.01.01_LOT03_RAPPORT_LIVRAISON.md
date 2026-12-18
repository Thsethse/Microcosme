# CL-02.01.01 · Lot 03 — Atelier et bibliothèque

**T04 + T05 uniquement · contrôle intermédiaire.** Le porteur décide de l’admission après examen et recette. Utiliser uniquement le lien de la [PR cumulative de l’atelier](https://github.com/Thsethse/Microcosme/pulls?q=is%3Apr+head%3Acodex%2Fcl-02-01-01-lot03-atelier) après vérification de sa tête. Le corps de cette PR fait partie de la livraison. Il porte le SHA incluant ce rapport, les résultats distants T27–T30, les liens des exécutions [CI](https://github.com/Thsethse/Microcosme/actions/workflows/tests.yml) et [PPLE-02](https://github.com/Thsethse/Microcosme/actions/workflows/pple-02.yml), le manifeste et l’entrée iPad. Aucune preuve distante antérieure ne vaut pour cette tête.

## Continuité

Lecture intégrale et contrôle Git des neuf blobs de la mission et de ses références directes sous `docs/game-design`. Préfixe commun `PRODUCTION_CL-02.01.01_`, suffixe `.md`.

| Pièce | Commit | Blob |
|---|---|---|
| [LOT03_MISSION_CODEX](https://github.com/Thsethse/Microcosme/blob/de0010fb026e08046cce7b763e56647ada3650fb/docs/game-design/PRODUCTION_CL-02.01.01_LOT03_MISSION_CODEX.md) | de0010fb026e08046cce7b763e56647ada3650fb | 1a97b704342369a5d51c3d2c5be73a01be480144 |
| LOT02_MISSION_CODEX | 3d8099eac5dd57aae6373849d5b8cc7f855bfd07 | c8ad59701b323b2ee28031681a2922af8f1a3d0a |
| LOT01_MISSION_CODEX | 3ebfa9ef86344e39a2479f8c4de96328169a0d5a | 4c88311d3731423c8813f94499302a68c9ee0364 |
| CONTRAT | 345cead25202438cbe8a22b5a7123e8a527293c5 | 8e3e2b6f089b628bfbf7ade58e96b0a94b71ba1b |
| RECETTE | même commit normatif | a82d2c5a7eacb54726c1efcf1ac959e4b49db09c |
| REALISATION_MIGRATION | même commit normatif | 74e963ffdc58b6c8a08ed651d2962903a6033fb7 |
| MIGRATION | même commit normatif | 841196152e6a5c864d186e1d2c8a0d6659287a11 |
| [LOT01_RAPPORT_LIVRAISON](PRODUCTION_CL-02.01.01_LOT01_RAPPORT_LIVRAISON.md) | da57c4e1092ba6e62596d79d7ea3414cb038ec22 | 0203f62a970f4199e08e184bba212a17f9bc6585 |
| [LOT02_RAPPORT_LIVRAISON](PRODUCTION_CL-02.01.01_LOT02_RAPPORT_LIVRAISON.md) | 44c36153362d7cba3de6c4d90edaccabb2ead33b | 0c4cea00253935b6d08e5ca5edf05218627378c4 |

Continuité par périmètre et cadrage CL-02.01, migration CL-02, réexamen, feuille actualisée, clôture, migration et bilan CL-01, contrat directeur et continuité REV-01 de docs/j03. Les 71 arbitrages, 43 critères et 12 conditions générales gardent leur portée sur les quatre lots du même chantier. Ici R01, R07–09, R-I01–13, préservation R11–12. La part physique reste à établir. Aucune anticipation de R10/G08.

Vérifications préalables sur Git et GitHub. `main` à 425908da5f5a8807815c34c0b8d70d5fe03a94d0 ancêtre de [#119](https://github.com/Thsethse/Microcosme/pull/119), elle-même ancêtre de [#120](https://github.com/Thsethse/Microcosme/pull/120), toutes deux ouvertes. Branche locale et distante `codex/cl-02-01-01-lot03-atelier` créée au SHA exact de #120. CI identique aux parents avec contrôle du SHA de tête, PPLE-02 active depuis main, Pages en mode workflow, PPLE-01 désactivée manuellement. Aucun changement de ces mécanismes. [Diff technique propre à L03](https://github.com/Thsethse/Microcosme/compare/44c36153362d7cba3de6c4d90edaccabb2ead33b...6d6a766290f48520f6205aa5b66ddb2cc073df70) · [diff avec rapport](https://github.com/Thsethse/Microcosme/compare/44c36153362d7cba3de6c4d90edaccabb2ead33b...codex/cl-02-01-01-lot03-atelier).

## Mise en œuvre

Dans [preview/cl-02-atelier](../../preview/cl-02-atelier/) et les deux socles conservés, accessibles par les liens L01/L02. [Déclaration isolée](../../pple-preview.json).

- **E01 et E02.** index.html, atelier.css, ui.mjs et atelier.mjs maintiennent la planche, les panneaux rétractables, l’heure, les sélections et les travaux en mémoire. Modèle et Variations partagent la forme active. Trois lots récents, six coches d’exploration, six vignettes par page. Conserver avant de quitter ou de faire tourner les lots. model.mjs s’appuie sur les profils, les flux BIO, les tirages, la validation et la réalisation L01. Ramifier ajoute une attache terminale à la structure. Les dérivations conservent les parents et restent bornées ensemble à douze étapes. Une amplitude nulle peut neutraliser les différences individuelles.
- **E03.** inspector.mjs relie les contours triés aux attaches avant répétition. Une forme peut être partagée, une duplication copie son sous-graphe. Grouper rattache le lien suivant comme enfant. L’extraction conserve le sous-graphe et ses pigments, l’insertion le copie dans la nouvelle définition. Les retouches s’effectuent sur copie vérifiée. Les changements de méta-informations de séance et les écritures durables sont séparés des 24 pas locaux de retouche ou de composition. Extensions L01 limitées à la projection facultative des axes locaux des attaches dans geometry.mjs et à la préservation des pigments greffés lors d’un changement de palette dans generator.mjs.
- **Composition.** composition.mjs et place.mjs résolvent le groupe et les profils choisis en versions précises. Une implantation de groupe est prévisualisée dans une fenêtre d’essai, seuls ses membres sont montrés. Le lieu recalcule les positions et contrôle les contraintes. C1 reste la base historique, A1 associe explicitement code C1, ouverture, remplacements par profil, version du groupe et membres résolus. Règles, paramètres et contexte C1 sont aussi dans le fichier. Les substitutions de strate dépendent des quotas réalisés, les membres du groupe sont indispensables. Les distances concernent le premier ancrage. generator.mjs et spatial.mjs de L02 étendent la résolution et la vérification des versions. Même interprétation des emprises et accès, même état initial distinct via properties.mjs, grille J01, voisins MP05, faits et repos J03. Les occurrences partagent le dessin en lecture et ont chacune leur état. Le territoire reste conceptuel.
- **E04.** drawing.mjs, light.mjs et extension facultative de canvas.mjs L02. Même dessin L01, principales conventions tactiles de stage, précalculs comme sur la carte. Le quadrillage de la vue Monde donne une case par carreau. Aucun habitant autonome. L’aperçu en contexte insère le spécimen dans un petit lieu interne. MP06 fournit phase, clarté, teinte et opacité. Sur le plan nord en haut, le vecteur vers le soleil suit un demi-tour est–sud–ouest entre 6 h et 21 h, méridien à midi. La projection des silhouettes au pied prend le vecteur opposé divisé par 0,38 plus le sinus d’élévation. La longueur reste finie près de l’horizon. Aucune ombre solaire nocturne. La correction de saturation autour de la luminance, du contraste et des gains par canal s’applique à la planche, jamais aux pigments. La composition montre les ombres, la galerie et l’isolation permettent de lire les pigments sous la même ambiance. Aucune horloge de partie.
- **E05 et E06.** library.mjs conserve définitions et contexte, sans géométrie calculée. L’identifiant L01 affiché décrit l’origine. Pour reproduire les retouches, garder la définition et sa clé UUID@version. Conserver crée une copie indépendante. L’action Brouillon vN conserve la filiation. Validation explicite après validation des dépendances, disponibilité séparée. Pas de suppression ni de réécriture de version validée. IndexedDB propre à l’atelier et base d’essai distincte, révision commune et transaction stricte inspirée de MP04. Sous WebKit Linux, une première expérience perdait la façade PPLE entre les scripts. Sa référence est maintenant retenue dès le début du document. En paquet, l’ouverture est refusée en son absence. Aucun accès aux bases des parties. Export JSON microcosme-atelier/1 avec fermeture des dépendances et SHA-256 de la liste de définitions. Cette empreinte détecte une altération, sans authentifier un auteur. La disponibilité locale est à resélectionner. L’import autonome rejette le lot entier si une clé existe déjà, même identique. Pour transférer plusieurs lieux ayant des dépendances communes, les exporter ensemble.

## Contrôles locaux

Preuves [Node](../../tests/cl-02-atelier.test.mjs), [parcours tactile simulé](../../tests/cl-02-atelier-browser.cjs) intégré à [browser.cjs](../../tests/browser.cjs), [mesures](../../tests/cl-02-atelier-measures.mjs). OK désigne la portée indiquée. Les valeurs distantes de la PR priment pour le SHA livré.

| Contrôle | Constat |
|---|---|
| T01 | OK · quatre espaces utilisés pour créer, ouvrir, regrouper et conserver sur Chromium et WebKit. |
| T02 | OK · deux coches conservées au retour de Modèle, travail de groupe repris en lieu. |
| T03 | OK · appuis tactiles simulés, événements de déplacement de 26 px, zoom ×1,23, ajustement, annulation et rétablissement distincts. |
| T04 | OK automatisé · 1 024 × 768 et 768 × 1 024, panneau fermé puis réouvert et absence de débordement horizontal sur les étapes contrôlées. Confort réel réservé. |
| T05 | OK · plusieurs signatures de parenté et composants par famille sur les lots de six à partir de 310. |
| T06 | OK · sélection de 310 et 311, deux cartes comparées avec le même coefficient pixels/case calculé sur leurs dimensions, isolation puis enregistrement commun. |
| T07 | OK · largeur, pigment, attache supplémentaire et compte de formes vérifiés, parents identiques, six individus dont deux à paramètres distincts sur la même définition. |
| T08 | OK · rejeu des cinq lots et d’une variation sérialisée, identité complète retrouvée après import. |
| T09 | OK · sélection de Racines par l’arbre, renommage, duplication, ordre, groupe, suppression, extraction et réinsertion. Les occurrences d’un lien sont repérées ensemble. |
| T10 | OK · extension du tronc et déplacement du sommet, copie de pigment conservée au changement de palette, rejet de largeur nulle, cycle, ancrage 2 et répétition 33. Source intacte. |
| T11 | OK · retour et rétablissement par interface, 24 pas après 32 changements, nouvelle branche effaçant le rétablissement. |
| T12 | OK · groupe et conifère référencés, retrait logique indépendant entre deux occurrences. Contrôle complémentaire par égalité profonde avec un checkout L02 sur forêt, clairière, lisière aux graines 0, 310 et 4 294 967 295, neuf plans C1 identiques. |
| T13 | OK · contrôle spatial du plan, propriétés recomptées, emprise excessive et distances contradictoires refusées, passage de 12 refusé avec vue antérieure conservée. |
| T14 | OK · isolé, grille et contexte cerclé. Dimensions dérivées par L01 et unité du modèle appliquée dans les trois vues. Pas de silhouette facultative. |
| T15 | OK · deux pigments tests, évolution du rapport rouge/vert et du contraste, quatre lectures Canvas distinctes dans le même lieu. |
| T16 | OK · abscisse décroissante à 6, 7, 9, 12, 15, 18, 19,5 et 20,75 h, colinéarité et produit scalaire négatif, longueur décroissante de 7 à 12 h, nuit sans soleil. |
| T17 | OK · mêmes propriétés aux quatre heures, correction sur pixels uniquement, aucune simulation lancée. |
| T18 | OK · deux modèles en une transaction, composant, groupe et lieu individuellement. Les individus conservent graine, amplitude et échelle. |
| T19 | OK · recherche Conifère puis Forêt, fiches, agrandissement disponible, version réouverte pour modification. Définitions complètes accessibles par Ouvrir. |
| T20 | OK · validation humaine simulée, sélection de disponibilité par lot, brouillon v2 et v1 distincts. |
| T21 | OK · lieu v1 et groupe v1 liés aux modèles v1 malgré la nouvelle version. Absence, mauvais type et statut insuffisant refusés. |
| T22 | OK automatisé · fermeture de page puis nouvelle page dans le même contexte, six fiches retrouvées. Ni fermeture physique de Safari ni éviction testées. |
| T23 | OK · fichier effectivement téléchargé puis chargé dans la base d’essai vide. Quatre versions v1 validées, références et propriétés reproduites. |
| T24 | OK · JSON, format et empreinte invalides, clé déjà présente, interruption après premier ajout, révision périmée et stockage indisponible. Révision et nombre de fiches inchangés après interruption. |
| T25 | OK · refus explicites, avertissement d’atypie séparé du statut, dérivation excentrique acceptée techniquement. |
| T26 | OK pour la mesure bornée. Mesures et limites ci-dessous. Pointes à examiner, aucun seuil d’admission extrapolé. |
| T27 | OK local sur les générateurs. 900 modèles L01 et 375 compositions L02, quinze séries de 25 au premier essai. Parcours des deux démonstrations maintenus en CI. |
| T28 | OK local Node et PPLE, reprises et viabilité ci-dessous. Les suites navigateur historiques font aussi partie de la CI. |
| T29 | OK · interception de l’ouverture au niveau IDBFactory avec préfixe PR/SHA, témoin local d’autre édition intact, graphe de fichiers sans édition jouable modifiée. |
| T30 | Ascendance et diff vérifiés. Paquet local construit sur 6d6a766, 341 fichiers inventoriés, 3 266 540 octets, démarrage Chromium et WebKit par smoke.cjs. Contrôle final distant sur le SHA incluant le rapport consigné dans la PR. |

### Reproduction et réserves techniques

Sous Linux, Node 24.22.3, Playwright 1.62.1. `npm test` a réussi sur les 24 fichiers locaux. Les cinq groupes L03 ont également été exécutés directement. `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'` a réussi 18/18. `npm run test:browser` inclut les parcours historiques et les trois lots. Bibliothèques Debian extraites localement pour WebKit, contrôle des bibliothèques hôte ignoré après vérification du lancement réel. CI standard inchangée.

`node tests/cl-01-r03-replay.mjs <checkout-de-425908d>` donne 42/42 instantanés identiques jusqu’à J+2, dont trois avec les quatre pouvoirs actifs sur le socle historique R02/R03. `node tests/j03-viability.mjs` reproduit les 24 trajectoires R02 octet pour octet, SHA-256 fed3b4751d778c6365ba038e9684d5f0201c89ac7c750409f89f89a8ddce3128. Les 138 décès historiques et l’absence de preuve de survie durable demeurent. Les scripts cl-02-measures.mjs et cl-02-compositions-measures.mjs de tests, sans URL, reproduisent les séries génératives.

### Coûts observés · T26

Servir la racine en HTTP et lancer `node tests/cl-02-atelier-measures.mjs http://127.0.0.1:8765/preview/cl-02-atelier/`. Linux, quota de deux CPU, moteurs sans interface, 1 024 × 768, d’autres suites actives. Six lots de six par charge, graines 310 à 345 et lieux de 0 à 5. R pour rochers (7 formes au plus), clairière 10 × 8 à 75 %, 13 éléments. M pour arbres (990 au plus), forêt 18 × 11 à 100 %, 58 éléments. L pour construction synthétique au plafond de 1 536 formes par modèle par répétition 2 × 24 × (1 + 31), forêt 24 × 14 à 86 % avec rocher, 84 ancrages. Ces deux plafonds sont sollicités séparément. Le test ne remplit pas nécessairement les 10 240 formes distinctes d’un lieu.

Millisecondes, médiane / maximum. Zéro indique une durée sous la résolution observable. Génération des définitions puis préparation des géométries, galerie à échelle commune et miniatures de 420 × 320 séquentielles, retouche et dessin 1 000 × 740, lieu avec validation et propriétés, rendu initial puis changement d’heure à chaud. Les dessins sont chronométrés jusqu’au retour des appels Canvas, attentes d’images comprises, sans mesurer la présentation physique. Écriture et validation cèdent la main par définition. Relecture de la base entière, sélection de six clés en mémoire, miniatures sur données relues, export et contrôle du JSON avec empreinte, hors sélecteur de fichiers.

| Poste | Chromium 151.0.7922.34 R | M | L | WebKit 26.5 R | M | L |
|---|---:|---:|---:|---:|---:|---:|
| generation | 0,5 / 0,7 | 0,8 / 1,2 | 0,6 / 0,9 | 1,5 / 3 | 2,5 / 6 | 1 / 3 |
| preparation | 1 / 1,8 | 38,5 / 361,7 | 136,7 / 199,5 | 1 / 3 | 40,5 / 72 | 191 / 277 |
| galerie | 104,8 / 118,5 | 148,3 / 218,7 | 418 / 475,8 | 110,5 / 234 | 256 / 571 | 1530 / 3044 |
| retouche | 4,4 / 21,5 | 24,7 / 33,9 | 91,3 / 277,3 | 1,5 / 4 | 31 / 67 | 360 / 885 |
| lieu | 53,4 / 74,7 | 107,9 / 194 | 218,8 / 260,8 | 43 / 163 | 137 / 259 | 286,5 / 371 |
| rendu | 118,5 / 164,1 | 275,7 / 517,9 | 374,5 / 458,6 | 210,5 / 372 | 583 / 1196 | 689,5 / 821 |
| heure | 10,8 / 15,3 | 16,3 / 42,8 | 17,3 / 87,2 | 11,5 / 144 | 16 / 58 | 19,5 / 27 |
| écriture | 86,3 / 170,2 | 127,7 / 211,3 | 176,3 / 203,4 | 172 / 184 | 234 / 435 | 304,5 / 412 |
| lecture | 1,4 / 139,9 | 4,6 / 21,4 | 6,4 / 9,7 | 2 / 6 | 4,5 / 13 | 8 / 21 |
| consultation | 0 / 0,2 | 0 / 0,1 | 0 / 0,6 | 0 / 1 | 0 / 0 | 0 / 1 |
| miniatures | 100,6 / 183,9 | 199,1 / 423,9 | 729,3 / 812,6 | 97,5 / 110 | 320 / 685 | 1876,5 / 2078 |
| export | 0,3 / 2 | 0,4 / 0,6 | 0,3 / 0,4 | 2 / 9 | 9 / 19 | 12 / 17 |
| validation | 95,4 / 98,9 | 85,5 / 104,4 | 131,6 / 206 | 89 / 90 | 94,5 / 113 | 133 / 188 |

Le catalogue d’essai atteint 36, 72 puis 108 fiches sans limite artistique imposée. Transferts de six définitions jusqu’à 17 612 caractères. Quarante cycles supplémentaires génération, sélection et déclinaison en 24,4 s sous Chromium et 42,317 s sous WebKit. Aux cycles 10, 20, 30, 40, un Canvas et 101 éléments DOM après déclinaison sur les deux moteurs, estimation arrondie du tas JS Chromium 116 Mo aux quatre lectures, indisponible sur WebKit. Pas de preuve d’absence de fuite à long terme. Les index et définitions sont lus en mémoire, la taille et le coût de transfert croissent avec les données et le quota de l’appareil s’applique.

Le premier essai chargé avait atteint 1 759 ms pour une retouche synthétique sous WebKit. La passe chromatique neutre est désormais évitée et le dessin L01 dans l’atelier peut céder la main après chaque tranche de 96 formes si 12 ms sont déjà consommées. Ce choix d’ordonnancement ne fixe aucun seuil de recette. Cache de douze géométries avec tracés à la demande, six miniatures, un plan détaillé réutilisé. Un changement de sélection réemploie les vignettes compatibles. Aucune réduction de géométrie. Les pauses restent possibles, en particulier la galerie synthétique WebKit à 3 044 ms pour six et le premier rendu du lieu représentatif à 1 196 ms. Ces mesures en charge variable ne sont pas directement comparables aux pointes L01 de 962 ms ou L02 de 579/479/506 ms. À soumettre au porteur.

## R01 à R12 · Safari iPad, à effectuer par le porteur

Prévoir à titre indicatif 30 à 45 min, au toucher, dans le même onglet et la même édition sauf réouverture ou essai indiqué. Utiliser le lien de la PR dont le manifeste porte son numéro, son SHA complet et isolated-v1. Choix de familles libre. Relever **OK / réserve / KO / non testé** et observations pour chaque ligne. Aucun résultat de cette recette n’est acquis.

| Repère | Parcours et point à observer |
|---|---|
| R01 | Parcourir les quatre espaces, replier Réglages, tourner l’iPad et revenir. Vérifier choix, lisibilité, accès aux commandes et confort. |
| R02 | Dans Variations, essayer Nouveau lot et plusieurs familles. Toucher des cercles puis Comparer. Observer échelles, diversité et rapidité du tri. |
| R03 | Choisir un ou plusieurs parents, Étaler, cocher des descendants, Changer de palette ou Ramifier. Revenir au lot précédent. Varier les individus, isoler un favori et lire sa référence. Conserver avant de quitter. |
| R04 | Modèle, toucher une forme puis chercher une attache occultée dans Hiérarchie. Ajuster et glisser, modifier un paramètre avancé, Annuler et Rétablir. Essayer Vue et +. Conserver le composant puis, depuis sa fiche, le greffer sur une autre forme. |
| R05 | Conserver ensemble deux modèles, par exemple conifère 310 et feuillu 311. Dans Bibliothèque les cocher, Valider explicitement après examen, les recocher et Créer un groupe. Régler la proximité, appliquer, conserver. Ouvrir la fiche du groupe, le valider puis Employer dans le lieu. Modifier la densité, les conifères, la distribution et le passage, Appliquer au lieu. Comparer les repères Passage et Groupe puis la Lisière. |
| R06 | Modèle, basculer Isolé, Monde et Contexte sur une même production. Comparer proportions et lecture en situation. Si l’emprise est incompatible, lire le refus et choisir une autre production. |
| R07 | Composition, même lieu à l’aube, vers 9 h, midi, 16 h, soir et nuit. Nord haut, sud bas, est à droite et ouest à gauche. Observer le déplacement du disque vers la gauche, les ombres opposées et raccourcies à midi, les pigments, tons, contrastes et saturation. Juger l’intérêt des ambiances. |
| R08 | Nommer et conserver le lieu, un individu et d’autres modèles. Chercher par nom, filtrer par type ou famille, agrandir puis ouvrir. Sélectionner des validés et Rendre disponible. |
| R09 | Valider le lieu v1 après ses dépendances. Ouvrir un modèle v1 du groupe, changer sa largeur puis toucher Brouillon v2. Relire le lieu v1 et les Versions et dépendances jusqu’au modèle. Vérifier que la v2 n’a rien remplacé. |
| R10 | Attendre confirmation d’écriture, fermer la preview puis rouvrir le lien exact. Fermer complètement Safari si possible. Retrouver productions, groupe, lieu et versions. Ne pas effacer de données. |
| R11 | Sans autre coche, exporter le lieu v1 avec dépendances dans Fichiers. Ouvrir la bibliothèque d’essai séparée, importer le fichier, ouvrir et comparer. Réimporter le même fichier pour provoquer le conflit, puis contrôler le contenu. Aucun essai destructif sur la collection principale. |
| R12 | Environ dix minutes libres pour créer quelque chose que l’on aimerait voir dans Microcosme. Relever temps de création face au temps de manipulation, plaisir, fluidité et envie de continuer. |

**Retour attendu.** Efficacité créative, maîtrise artistique et continuité du travail. Le critère décisif est de constituer rapidement et agréablement une collection sur iPad. Distinguer **L01-O01**, crédibilité de certaines excentricités (R02–04 et R12), et **L02-O01**, appréciation artistique encore incertaine (R05–07 et R12, à réexaminer impérativement au lot 04). Les deux A01 B et les 24 résultats physiques positifs précédents sont conservés dans leurs périmètres. Excentricité maintenue en avancé, aucune préférence imposée ni recalibrage. Aucune des deux observations n’est résolue.

## Réserves et arrêt

Toutes réserves des références cumulatives maintenues, notamment IndexedDB/Safari, quotas, reprises, isolation, TLS du poste de test, intermittences WebKit, lisibilité de proximité, O10/O12, O13, O15–O19, viabilité, contrôles physiques non attestés. Les limites des rapports précédents subsistent, y compris les signatures peu perceptibles, la répétition de silhouettes, les libellés J03, les évidements elliptiques, l’estimation graphique sans garantie de passage ou de protection, les transformations de séance et l’absence de preuve à grande échelle. Bornes L01 conservées (32 composants, liens par groupe et copies par lien, 7 niveaux, 12 déclinaisons, 1 536 formes), L02 (336 cases, 84 ancrages, 10 240 formes, 8 membres, 3 niveaux, 6 essais, 1 200 × 760, groupes de préparation de 720 sauf spécimen entier). Les aides L03 ne lèvent aucune réserve.

Maintien P1–P5, M1–M6, quinze arbitrages parents, clôtures J01–J03 et CL-01, prières, Signe, Vision, Don, Exaltation, suspension du Signe R01, autorité unique et états et références des parties sans migration. Aucune validation artistique ou physique, aucune acceptation de réserve au nom du porteur. Arrêt pour examen et décision du porteur, sans fusion, ouverture de T06, de CL-02.01.02 ou clôture du Laboratoire.
