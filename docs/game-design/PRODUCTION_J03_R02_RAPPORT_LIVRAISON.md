# J03-R02 — Stabilisation du cœur de jeu

PR #113, branche `production/j03-guider-les-habitants`. Base technique `2714b52ed1df1fb6756380b9ddc21eb4aedf39d0`. Base documentaire `9b32be7b9375edb89aa5d7811895dca7343a936f` sur `docs/j03`. La PR donne le SHA de livraison, les exécutions de non-régression et de publication PPLE-02 et le manifeste public correspondant.

## Corrections

| Correction | Réalisation |
|---|---|
| C01 · Fiches des éléments | Sur R01, après trois jours simulés, un rafraîchissement entre la pression et le relâchement sur le bouton d’inspection de la carte détache le bouton et empêche l’ouverture. R02 garde les commandes attachées pendant l’actualisation des données. Le test ouvre un élément sur la carte après trois jours avec le temps en marche et vérifie aussi l’ouverture tactile depuis la liste, y compris les lieux de repos apparus. |
| C02 · Prières | Le journal R01 tente de lire une ressource de stock pour une difficulté liée au sol de repos. Une fixture passe par le registre des prières J02 et reproduit l’exception à l’ouverture. R02 résout ce libellé et conserve l’accès aux autres épisodes du journal. Les règles J02 de déclenchement, clôture, délai et foi sont inchangées. |
| C03 · Production naturelle | Chaque source et chaque arbuste renouvelle une portion par tranche de 1 440 minutes depuis le premier souffle, dans la limite de la capacité effective. Les échéances avancent aussi à stock plein. Réserves initiales, capacités, effets, restitutions et rations déjà produites suivent les règles existantes. Les arbres portent des propriétés sans stock. |
| C04 · Production améliorée | Chaque niveau de régénération actif ajoute une portion par jour au site concerné. Le niveau suivant devient disponible à l’acquisition du précédent, sans exiger son activation. Chaque activation ou retrait agit indépendamment, sans plafond de niveaux. Le registre J02 crédite au cycle le travail alloué, 60 par niveau. L’activation manuelle réserve 25 de maintien. Le retrait libère ce maintien une seule fois et conserve le travail acquis pour la réactivation. Le gain de foi et de puissance exige la consommation effective d’une ration supplémentaire attribuable à l’amélioration. |

Le filtre de génération R01 rejetait tout territoire dont le renouvellement ne couvrait pas la dépense maximale théorique des six fondateurs. Par jour, ce seuil était de 1 008 points d’hydratation et 432 points alimentaires. En R02, deux sources produisent au plus 80 points d’hydratation et deux arbustes 40 points alimentaires par jour, avant améliorations. L’application du seuil R01 rendrait toutes les générations impossibles. Le retrait de ce calcul est circonscrit au profil J03. La distribution déterministe, les 24 essais maximum, la connectivité, le rayon de 16 pas, la réserve de départ et les contrôles d’accès sont conservés. Le filtre vérifie l’ouverture de la partie. Les trajectoires mesurent ensuite la survie.

## Tests correctifs

| Famille | Preuve |
|---|---|
| T01 · Fiches au début | Les six éléments initiaux s’ouvrent au toucher. Les fiches montrent les propriétés des arbres, les effets des sources et des arbustes, le taux naturel et le taux effectif. |
| T02 · Fiches après plusieurs jours | Import d’une partie de trois jours, ouverture d’un lieu émergent en portrait et paysage, ouverture depuis la carte pendant une actualisation puis nouvel appui tactile. |
| T03 · Prières | Journal vide au début, épisodes actifs et clôturés après trois jours, rendu d’une difficulté liée au sol de repos et non-régression des règles J02. |
| T04 · Production et plafonds | Les quatre sites produisent une portion à l’échéance et aucune avant. La fixture vérifie les plafonds, les effets initiaux, le saut de plusieurs échéances après remplissage et l’absence de stock des arbres. |
| T05 · Niveaux 2, 3 et 4 | Rendements de 2, 3 et 4 portions par jour sur une source et un arbuste. La fixture isole une puissance suffisante. La partie ordinaire démarre à 100. Le test exerce le retrait d’un niveau inférieur, la réactivation et l’acquisition d’un quatrième niveau. |
| T06 · Registre et causalité | Réallocation à mi-cycle, crédit exact au cycle, maintien libéré une seule fois, allocation excédentaire rejetée sans projet résiduel, preuve de consommation supplémentaire et rejet du doublon. Les trajectoires apportent aussi des preuves d’usage réel en partie. |
| T07 · Trajectoires | Douze graines communes, deux parcours par graine, bilans à 48 h et J+7, progression arrêtée à l’extinction comme dans l’interface. Les mesures détaillées incluent les minima, les interventions, les décès, les productions et les preuves. |
| T08 · Sauvegarde et suites | Reprise exacte du temps, des projets de production, du sommeil, des interventions et du registre. Rejet d’un niveau falsifié, d’un ordre d’acquisition invalide et des schémas R01/J02. Les trois slots manuels, l’écrasement, l’import et l’export sont exercés sous le préfixe PPLE dans Chromium et WebKit. |

Commandes de recette : `npm test`, `python3 -m unittest discover -s scripts/pple -p 'test_*.py'` et `npm run test:browser`. Les preuves complètes figurent dans les journaux liés depuis la PR. Le relevé se régénère avec `node tests/j03-viability.mjs`.

Le schéma R02 est `microcosme.j03.r02`. Le schéma R01 `microcosme.j03` reste lisible sur sa preview historique. R02 exige son propre schéma et rejoue strictement le registre pour vérifier notamment les stocks, les échéances et les preuves. Aucune conversion automatique n’est appliquée aux parties R01. Les publications historiques et la preuve de livraison R01 restent référencées dans [le rapport J03.05](PRODUCTION_J03_RAPPORT_LIVRAISON.md).

## Trajectoires comparatives

Le témoin est autonome. L’essai reprend le rêve vers l’arbre et la balise de R01, avec 60 investis au premier souffle dans la régénération d’une source. À J+1, il active la balise et ce niveau, lance un signe vers la source et alloue 40 à la récupération du premier lieu émergent. Il active cette récupération à J+2. Les deux parcours partent des mêmes habitants et du même territoire pour chaque graine. Le moteur gère tous les besoins, déplacements et décès, sans apport extérieur. Les commandes ci-dessus respectent le pool ordinaire.

Les nombres de survivants sont des effectifs sur six. La dernière colonne donne les preuves d’utilisation d’une ration supplémentaire dans l’essai. À J+7, une trajectoire éteinte compte zéro survivant et garde son heure d’extinction. [Relevé NDJSON des 24 trajectoires](j03/TRAJECTOIRES_R02.ndjson)

| Graine | Témoin 48 h | Essai 48 h | Témoin J+7 | Essai J+7 | Rations supplémentaires consommées |
|---:|---:|---:|---:|---:|---:|
| 1 | 6 | 6 | 0 | 0 | 1 |
| 2 | 6 | 6 | 1 | 1 | 4 |
| 3 | 6 | 6 | 0 | 0 | 1 |
| 4 | 6 | 6 | 0 | 0 | 0 |
| 5 | 5 | 5 | 0 | 0 | 1 |
| 6 | 6 | 6 | 0 | 0 | 1 |
| 7 | 6 | 6 | 0 | 1 | 5 |
| 8 | 6 | 6 | 0 | 0 | 4 |
| 9 | 6 | 6 | 0 | 0 | 1 |
| 10 | 6 | 6 | 1 | 1 | 5 |
| 11 | 6 | 6 | 0 | 1 | 4 |
| 12 | 6 | 6 | 0 | 0 | 3 |
| **Total** | **71** | **71** | **2** | **4** | **30** |

- **Décès.** 70 dans les témoins et 68 dans les essais. Sur l’ensemble des deux groupes, 104 décès cumulent déshydratation et faim, 33 correspondent à la déshydratation seule et 1 à la faim seule. Le relevé conserve pour chacun l’habitant, la minute, la case et les dommages associés. Les minima eau, nourriture, énergie et santé descendent tous à zéro dans les deux groupes dès 48 h. Dix-huit trajectoires s’éteignent avant J+7. Les 24 états se rechargent à l’identique.
- **Production.** Les témoins renouvellent 68 portions d’eau et 34 fruits dans leur durée de jeu effective. Les essais renouvellent 123 portions d’eau et 52 fruits, dont 37 portions d’eau ajoutées au-delà de la portion quotidienne naturelle. 30 de ces portions supplémentaires sont consommées avec un bénéfice reconnu. Les horizons effectivement joués diffèrent après extinction et les totaux de production tiennent compte de ces durées.
- **Interventions.** Dans les essais, 20 réceptions, 18 échecs de réception, 12 refus et 17 reports. Les 30 reconnaissances constatées portent sur les rations supplémentaires. La transmission spontanée est nulle dans ces trajectoires. La preuve en fixture d’une propriété confirmée après guidage et celle d’une transmission effective restent couvertes.
- **Viabilité.** L’usage de la production améliorée est démontré. Chaque groupe compte un décès à 48 h. À J+7, l’essai groupé compte deux survivants de plus que le témoin, sans isoler l’effet sur la survie de chaque intervention. La survie autonome durable reste non démontrée avec ce profil. Les décès et la sous-production restent des constats de recette.

## Réserves et recette physique

Le retour R01 du porteur est repris intégralement dans [la recette physique](PRODUCTION_J03_RECETTE_PHYSIQUE.md). Pour CL-01, conserver la difficulté à mesurer l’effet des balises, rêves et signes (O02), la motivation des couchages (O05), les propositions ludiques à exposer (O06), l’histoire personnelle appréciée (O08), la compréhension des décisions et la progression divine. Le cycle jour/nuit est un acquis de recette physique (O07). CL-01 n’a pas été lancé.

Les réserves MP05 R05/R08, QT06 et T02/WebKit, MP06 ergonomie, compréhension et décès près d’une ressource connue, MP07 R06 et émergence, MP08 RC03/06/08, CR03–06, plaisir, fluidité, x10 expérimental, rétention et remobilisation restent ouvertes. Les acquis et réserves des recettes simplifiées J01 et J02 demeurent, dont l’export/import physique, la tension de survie J02 et la personnalisation et direction artistique différées. GD04 et GD05 gardent leur statut.

La nouvelle recette Safari sur iPad physique et l’autorisation explicite du porteur restent requises avant toute fusion.
