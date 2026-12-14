# CL-02.01.01 · Lot 01 — Générateur morphologique

Point de contrôle intermédiaire. [Base technique 425908d](https://github.com/Thsethse/Microcosme/commit/425908da5f5a8807815c34c0b8d70d5fe03a94d0) · [Code et contrôles 7f8bee20a9b68dd85369582553db6f6d1048134d](https://github.com/Thsethse/Microcosme/commit/7f8bee20a9b68dd85369582553db6f6d1048134d) · [Mission et douze observations physiques](https://github.com/Thsethse/Microcosme/blob/1e28dbb28f2cf45e5c13cc4eb2d73a6970bcdc37/docs/game-design/PRODUCTION_CL-02.01.01_LOT01_MISSION_CODEX.md) · [Contrat](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_CONTRAT.md) · [Recette consolidée](https://github.com/Thsethse/Microcosme/blob/345cead25202438cbe8a22b5a7123e8a527293c5/docs/game-design/PRODUCTION_CL-02.01.01_RECETTE.md). La PR porte le SHA incluant ce rapport et les résultats liés à ce SHA, CI, PPLE-02, manifeste et accès iPad.

## Parcours de contrôle

La [page isolée](../../preview/cl-02-morphologie/index.html) ouvre six arbres à partir de la graine 310. **Générer** reprend la valeur saisie. Le dé choisit une nouvelle graine. Les six graines se suivent modulo 2³². Les profils alternent dans chaque famille pour rendre les comparaisons accessibles immédiatement. Les sols comprennent graviers, herbes et fleurs.

Toucher une forme l’active. La cocher la conserve et l’ajoute à la sélection. **Comparer la sélection** rassemble les formes retenues avec cadrage individuel, sans échelle commune. **Décliner** agit sur les coches ou la forme active. Les parents restent dans le bandeau. Recocher plusieurs enfants pour poursuivre ensemble. **Varier les individus** répartit six tirages entre les parents. Une amplitude nulle neutralise les variations individuelles. Les directions incluent densité, proportions, excentricité et changement de palette.

**Agrandir et consulter** donne accès aux propriétés, à la structure et à la référence à recopier dans **Retrouver une forme**. Par exemple, `1.fleche.310wc/12/0.65/1` désigne la version 1 du profil flèche, graine 310, étalement puis palette suivante, individu 12, amplitude 65 %, échelle 1. Le code compact rejoue les productions de cette version sur la même édition. Les sélections sont en mémoire et disparaissent au rechargement. Aucune sauvegarde de partie n’est ouverte.

## Mise en œuvre et contrôles du lot

Les modules sont dans [preview/cl-02-morphologie](../../preview/cl-02-morphologie/).

- **R02, P01–P04, R03, R-G01.** `profiles.mjs` décrit les productions, tirages, alternatives, liens facultatifs, répétitions et groupes. `generator.mjs` résout le graphe accessible. Un même algorithme distribue les rameaux sur un axe étagé ou sur des fourches successives. La fourche sert aussi à l’arbuste, la pierre aux rochers, aux graviers et à la source. Les sous-catégories réutilisent les opérations existantes. Les six règles naturelles sont pondérées de 0 à 1. Le support limite le détachement, l’effilement dépend de la section porteuse, les répétitions modulent échelle et symétrie, la direction redresse les attaches et l’enveloppe resserre les étages.
- **P05, R-G07 partiel.** `validate.mjs` contrôle les références, cycles, dimensions, règles, compatibilité et le coût multiplié des répétitions avant expansion. `geometry.mjs` contrôle aire et étendue après projection. Les six primitives partagent un axe local de 0 à 1 et deux bords échantillonnés. Le même axe place les enfants, avant la transformation globale. Les liens racines sont indépendants. Les points sont calculés, sans édition libre.
- **R04, R-V01–03, R-G03.** Modèle JSON autonome après résolution de la structure. Il conserve version, dépendances, groupes, règles, variables et traits fixes. Une variation suit les mêmes liens. Elle utilise `seededIndex` de BIO, des flux étiquetés, des lois uniforme, centrée par moyenne et orientée par carré. Largeur et hauteur partagent un tirage. Inclinaison, couleurs et détails ont des flux séparés. Les dimensions sont dérivées. Les coordonnées sont arrondies au millionième, sans exigence d’égalité des pixels entre navigateurs.
- **R-V03.** `canvas.mjs` convertit les contours en Path2D, ordonnés et réutilisables. L’union visuelle utilise la superposition opaque. La soustraction paire-impaire limite les évidements aux ellipses simples et laisse intact le fond. Les découpes incompatibles sont refusées. Aplats, dégradés, fibres, grain et facettes mobilisent des rôles HSL. La projection lumineuse facultative accepte le format de `forestLighting` de MP06. Aucun réglage horaire.
- **R06, R-V04–07.** `contract.mjs` distingue les dimensions du dessin, l’échelle en cases, une emprise paramétrée et la largeur de l’union des intervalles horizontaux des parties couvrantes. Ces estimations graphiques ne garantissent ni le passage ni une protection. Tuile, accès, repère, comestibilité, potabilité, capacité et protection sont déclarés. Les ressources reprennent P01 et la production J03. Les essais appellent réellement `makeResource`, `catalog` et `natural` sur des données isolées. Les caractéristiques typées distinguent observation possible et expérience requise. Aucune perception, connaissance ou utilisation attribuée. Le catalogue J03 conserve ses libellés historiques, dont la couleur générique des arbres. Il n’interprète pas encore les nuances de la palette. `bindState` associe l’état fourni par référence, sans le remplacer, y compris à stock nul. Les couvertures sont groupées.
- **R-I06 partiel, R11 et R12.** `index.html`, `lab.css` et `lab.mjs` présentent le même interpréteur, par cartes tactiles et fiches. [Déclaration PPLE](../../pple-preview.json) isolée par PR et SHA. Aucun changement de la chaîne de simulation, de la grille, des éditions jouables, des sauvegardes ni des workflows. Les tests de navigateur sont ajoutés au [parcours de CI](../../tests/browser.cjs).

## Mesures locales et bornes

[Script reproductible](../../tests/cl-02-measures.mjs), Node 24.22.3 sous Linux. Sur 100 graines de 0 à 99 par profil, la signature retient uniquement l’ordre des nœuds, l’index du parent et la primitive. Elle ignore noms, couleurs, graines, coordonnées et proportions. Elle mesure la diversité des structures ordonnées et peut compter des différences peu perceptibles.

| Profil | Signatures sur 100 | Formes min–max |
|---|---:|---:|
| Conifère | 93 | 111–1 197 |
| Feuillu | 99 | 40–367 |
| Arbuste | 78 | 35–126 |
| Source | 94 | 13–26 |
| Rocher | 26 | 3–7 |
| Sol couvert | 14 | 11–24 |
| Graviers | 25 | 13–28 |
| Herbes | 56 | 41–225 |
| Fleurs | 84 | 41–196 |

Les 900 modèles occupent de 1 661 à 2 797 octets JSON chacun avant géométrie. Médiane de 63 formes et 1 450 points, maximum de 18 856 points. Génération, validation et projection Node en 0,70 ms médianes, 11,33 ms au 95e centile. Mesures ponctuelles avec d’autres contrôles en cours.

Vingt lots de six arbres, graines de départ 0 à 114 par pas de 6. Canvas 480 × 360, préparation des tracés, dessin et lecture d’un pixel par arbre, hors interface. Temps en ms par lot.

| Navigateur automatisé | Génération médiane / p95 | Canvas médiane / p95 / max |
|---|---:|---:|
| Chromium 151.0.7922.34 | 28,2 / 72,8 | 123,6 / 212 / 281,4 |
| WebKit 26.5 | 26 / 65 | 267 / 461 / 962 |

Les pointes WebKit motivent le dessin d’une carte par image, un cache faible des tracés, six résultats simultanés et au plus trois lots retenus en mémoire. Les brins fins utilisent des aplats et cinq subdivisions par bord, réduisant le maximum observé de 27 032 à 18 856 points. Les plafonds de précaution sont de 1 536 formes dépliées, 32 composants, 32 liens par groupe, 32 copies par lien, 7 niveaux et 12 déclinaisons en chaîne. Ils ménagent de la marge au-dessus des productions courantes, sans autoriser une expansion libre. Un seul essai de structure, conversion du tirage BIO bornée à 32 essais. Le premier dépassement est signalé, sans troncature ni nouveau tirage. Ces limites techniques provisoires ne fixent aucun seuil de recette physique.

## Reproduction et réserves

- `node --test tests/cl-02-morphologie.test.mjs` couvre [huit contrôles ciblés](../../tests/cl-02-morphologie.test.mjs) réussis. `npm test` inclut les suites historiques.
- `npm run test:browser` inclut le [parcours tactile simulé](../../tests/cl-02-morphologie-browser.cjs) réussi sur Chromium et WebKit, y compris rejeu après rechargement. Les bibliothèques WebKit locales sont chargées depuis le répertoire de travail. Le contrôle automatique des bibliothèques système de Playwright a été désactivé localement après vérification du lancement réel. La CI conserve son installation standard.
- `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'` donne 18 réussites. Construction locale PPLE-02 et ouverture du paquet sur les deux moteurs réussies. `node tests/cl-01-r03-replay.mjs <checkout-de-425908d>` donne 42 comparaisons identiques jusqu’à J+2, dont trois reprises avec les quatre pouvoirs actifs sur le socle historique R02/R03.
- Servir la racine en HTTP puis exécuter `node tests/cl-02-measures.mjs http://127.0.0.1:8765/preview/cl-02-morphologie/` pour reproduire les séries.

Le point de contrôle artistique, la crédibilité, la fluidité et la recette physique Safari iPad sont réservés au porteur. Aucun verdict anticipé. Les 71 arbitrages, quatre lots, 43 critères et douze conditions conservent leur portée selon les références cumulatives. Maintien de P1–P5, M1–M6, des quinze arbitrages parents, des clôtures J01–J03 et CL-01, prières, Signe, Vision, Don, Exaltation, suspension du Signe R01 et autorité unique. Toutes les réserves demeurent, notamment IndexedDB/Safari, isolation, viabilité, lisibilité de proximité, O10/O12, O13, O15 à O19, contrôles historiques non attestés et intermittences WebKit. Aucune migration implicite. Aucun résultat revendiqué pour les compositions, l’atelier, la bibliothèque, l’éclairage horaire, la scène témoin ou l’intégration territoriale. Arrêt avant le lot 02, sans fusion ni clôture.
