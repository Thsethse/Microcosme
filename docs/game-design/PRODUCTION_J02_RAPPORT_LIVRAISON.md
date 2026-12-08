# J02 — Devenir un dieu

Base technique `664d39f0923b34d59a1f68d5555998135e98db36`. Références adoptées sur `docs/j02` à `6d433eaa11810e85cbf16fcd6d1aba0983b0319f`. Consulter la PR de livraison pour le SHA livré, les liens vers la CI et le reçu PPLE-02.

## Conformité au contrat maître

| Exigence | Réalisation | Vérification |
|---|---|---|
| E01 · L01 | Génération vectorielle J01 paramétrée pour six fondateurs, deux sources et deux arbustes sur quatre approches. 24 tentatives au maximum. Connectivité complète des cases praticables, visibilité initiale d’au moins un site de chaque type par fondateur et accès à la réserve de départ. Le contrôle alimentaire J02 combine la réserve d’ouverture et le débit après une régénération, puis s’appuie sur les trajectoires mesurées. | T01–T02 |
| E02 · L03 | Foi individuelle initiale 80, +2 par reconnaissance, plafond 100. Prières émises au seuil de 45 ou après un obstacle réel constaté. Un épisode ouvert au plus par besoin. Clôture quand le besoin est satisfait à 70 ou au décès. Le délai de 360 minutes part de la clôture. L’autonomie ne lit ni les prières ni la foi. | T03–T04 |
| E03 · L03 | Les rations sont prélevées dans l’ordre d’entrée en stock. L’origine marque uniquement les rations qui excèdent la quantité ou la place naturelles à leur échéance. Chaque preuve conserve la consommation, le prélèvement du fruit le cas échéant, l’échéance et le site d’origine, les branches en cause, l’effet reçu et l’écart au bénéfice naturel plafonné. La reconnaissance exige un gain réel positif sur ration supplémentaire ou un écart d’effet d’au moins cinq points. | T04, T07 |
| E04 · L02 | Pool initial de 100. Le travail est compté en puissance-minutes entières. 1 440 puissance-minutes représentent un point de travail crédité. La frontière tombe toutes les 1 440 minutes depuis le premier souffle, à 08 h dans ce territoire. Les allocations sont restituées à l’acquisition et le maintien à la désactivation. L’activation est manuelle. Seules les reconnaissances ajoutent des unités au total. | T05 |
| E05 · L02–L03 | Les quatre sites ont chacun trois évolutions cumulables à un niveau. Eau 6→10, 1→2/h, 40→60. Fruit 12→20, 2→4/6 h, 20→30. Coûts travail/maintien 40/15, 60/25 et 50/20. | T05–T06 |
| E06 · L03 | L’augmentation de capacité prend effet sans remplissage. Un excédent reste en stock après désactivation et empêche le renouvellement jusqu’à ce qu’il se résorbe. Les réservations restent attachées aux actions. La quantité change à la prochaine échéance de la ressource. L’effet du fruit et sa provenance suivent la récolte et les transferts existants. L’eau prend son effet à la consommation. | T04, T06–T07 |
| E07 · L04 | Bandeau de puissance et d’échéance, inspection des valeurs naturelles et effectives, états et commandes d’évolution, signal d’évolution active sur carte, prières avec portraits et faits, reconnaissance causale et foi dans la fiche. Caméra, suivi, portraits, pause de la fiche et x10 expérimental repris. | T08 automatisé, R01–R09 à réaliser |
| E08 · L05 | Une seule horloge et une seule chaîne MP08 → MP07 → MP05 avec le runtime MP06. Le schéma `microcosme.j02` conserve le jeu J01 et le registre J02. La restauration rejoue les écritures du registre de ressources et de puissance pour contrôler la provenance, les excédents et les fractions. Les slots IndexedDB J02, avec confirmation, export et import, sont distincts des slots J01. | T07–T08 |

| Invariants J01 | Vérification |
|---|---|
| I01, I02, I09 · autorité, temps et rendu | Journal et corps en simulation, commandes branchées sur les mêmes minutes, rendu distinct. T05, T07–T08. |
| I03, I07 · identités, relations et histoire | Genèse et chaîne sociale J01 reprises, identités conservées dans la comparaison de sauvegardes. T01, T07–T08. |
| I04, I05, I06, I08 · connaissance, ressources, autonomie et causalité | L’inspection conserve l’état réel et le point de vue individuel. Consommations, prières et reconnaissance vérifiables. T02–T04 et T06. |
| I10, I11, I12 · persistance, continuité et périmètre | Schéma versionné et snapshots historiques préservés via PPLE-02. Aucun ajout de mécanismes J03 à J06. T07–T08. |

Les paramètres numériques adoptés sont conservés. Une correction ciblée à J02 stabilise un trajet vital encore praticable quand la réévaluation ne propose qu’un autre lieu connu pour le même besoin. L’habitant peut encore changer de but si l’accès échoue, si la ressource devient indisponible ou si un autre besoin vital prend la priorité. Avant correction, la graine 10 reproduisait le décès signalé en MP06. À J+7, Éloïse avait 0,46 de santé, 0 d’alimentation et deux buissons connus avec 12 fruits chacun. L’alternance de destination entre deux cases du trajet s’est poursuivie jusqu’au décès par privation alimentaire, 19 minutes après J+7 (fait 6434). Le test ciblé suit la même graine six heures au-delà de J+7.

## Recette automatisée

- T01–T07 et non-régression avec `npm test`. T08 avec `npm run test:browser` sur Chromium et WebKit, sous préfixe PPLE-02, en modes portrait et paysage pour J02. Tests du paquet PPLE avec `python3 -m unittest discover -s scripts/pple -p 'test_*.py'`.
- T03 couvre le seuil exact, la difficulté constatée, la fermeture naturelle et par décès, le nouvel épisode après 360 minutes, le plafond de la foi et l’absence de récompense naturelle. T04 couvre les bénéfices additionnels de 4 et 5 points, le plafonnement, la ration supplémentaire avec bénéfice nul, le cumul qui donne un seul crédit et le fruit mangé après désactivation. L’identifiant de consommation et les preuves restent vérifiables quand la fenêtre de 120 événements a tourné.
- T05 vérifie entre autres 60 × 1 440 = 86 400 puissance-minutes et une demi-journée à 60 = 43 200. Une réallocation à la première minute conserve les fractions 1 439/1 440 et 1/1 440. Le test compare les sauvegardes à x1 et x10 aux mêmes minutes, avec pause et intervention identiques. Maintien refusé si le disponible est insuffisant.
- T06 vérifie indépendance, cumul, échéances, excédent au-delà de la capacité effective et une consommation d’eau en cours qui garde sa réservation lorsque l’effet change. T07 compare des sauvegardes identiques octet pour octet après restauration lors d’un cycle partiel, puis après 1 440 minutes supplémentaires. L’état testé contient une prière ouverte, une portion récoltée, un stock excédentaire, une évolution active et des preuves déjà compactées. Les imports altérant pool, fraction, stock, échéance, règle, portion ou reconnaissance sont refusés, de même que le schéma J01.
- Rejouer les 24 trajectoires et obtenir les relevés horaires, jauges par habitant, stocks, réservations, cibles et faits causaux avec `node tests/j02-viability.mjs --detailed > j02-recette.ndjson`. Les graines 1 à 12 ont été fixées avant les essais. L’intervention investit 60 dès le départ sur le premier buisson visible d’au moins un fondateur et active la régénération à la minute 1 440. Aucun ajustement d’état ou secours pendant les trajectoires.

### Résultats par graine

Toutes les trajectoires finissent avec six survivants et zéro décès. Chaque fondateur a découvert et visité chacun des quatre sites sur ces graines. Les consommations, prières et minima d’eau, de nourriture et de santé sont identiques au sein de chaque paire. Les stocks du buisson diffèrent en cours de trajectoire pour les 12 paires. Le stock du buisson témoin et les stocks d’eau suivent les mêmes trajectoires dans chaque paire.

| Graine | Vivants 48 h sans / J+7 sans / J+7 avec | Fruits mangés / portions d’eau bues | Min. eau / nourriture | Prières (première minute) | Échecs eau/nourriture | Stock min. du buisson sans→avec | Stock J+7 sans→avec | +1 avec (premier à la minute) |
|---:|:---:|:---:|:---:|:---:|---:|:---:|:---:|:---:|
| 1 | 6 / 6 / 6 | 93 / 112 | 23,43 / 23,22 | 48 (513) | 4 | 5→8 | 12→12 | 8 (3668) |
| 2 | 6 / 6 / 6 | 92 / 106 | 14,45 / 21,92 | 42 (518) | 5 | 6→6 | 12→12 | 8 (4355) |
| 3 | 6 / 6 / 6 | 91 / 108 | 19,17 / 2,65 | 37 (517) | 5 | 2→7 | 12→12 | 8 (3557) |
| 4 | 6 / 6 / 6 | 93 / 113 | 20,20 / 16,29 | 25 (524) | 1 | 2→8 | 8→12 | 12 (3031) |
| 5 | 6 / 6 / 6 | 92 / 108 | 16,42 / 21,93 | 38 (520) | 2 | 6→6 | 12→12 | 6 (4617) |
| 6 | 6 / 6 / 6 | 91 / 111 | 22,35 / 24,14 | 35 (513) | 2 | 6→6 | 12→12 | 8 (4943) |
| 7 | 6 / 6 / 6 | 93 / 111 | 18,15 / 23,98 | 39 (517) | 2 | 3→7 | 6→12 | 12 (3359) |
| 8 | 6 / 6 / 6 | 94 / 109 | 3,30 / 12,78 | 42 (526) | 4 | 4→5 | 11→12 | 9 (3449) |
| 9 | 6 / 6 / 6 | 93 / 112 | 20,67 / 25,10 | 30 (517) | 6 | 6→7 | 11→12 | 9 (3678) |
| 10 | 6 / 6 / 6 | 91 / 111 | 6,77 / 6,16 | 27 (517) | 1 | 6→7 | 12→12 | 8 (3390) |
| 11 | 6 / 6 / 6 | 91 / 111 | 10,08 / 25,32 | 34 (517) | 2 | 5→7 | 12→12 | 8 (3711) |
| 12 | 6 / 6 / 6 | 94 / 109 | 22,73 / 27,68 | 25 (517) | 2 | 5→7 | 10→12 | 8 (3832) |

Sur la graine 1, la preuve 2013 référence la consommation 2012 et la récolte 2004. La ration supplémentaire d’`arbuste-1` est apparue à la minute 1800. Son effet naturel de 20 points a été reçu intégralement à la minute 3668. La reconnaissance est attribuable à la ration disponible grâce à la régénération. Sans intervention, les 12 graines totalisent zéro reconnaissance. Avec intervention, elles totalisent 104 reconnaissances.

## Recette Safari sur iPad physique

Ouvrir la preview PPLE-02 depuis la PR. Noter le SHA indiqué dans son manifeste, le modèle d’iPad, la version d’iPadOS, l’orientation et la vitesse. Pour chaque ligne, relever le statut **OK**, **Partiel**, **Échec** ou **Non observé**, avec une capture ou l’heure du fait. Cette recette reste à effectuer sur l’appareil.

| Étape | Manipulation et fait à vérifier |
|---|---|
| R01 | Créer une partie, consulter le groupe et donner le premier souffle. Compter les six fondateurs. Dans **Ressources**, compter deux sources et deux arbustes. Glisser, pincer, suivre un portrait puis revenir à la vue collective. |
| R02 | Laisser les besoins évoluer, ouvrir **Prières** et relever le nom, le portrait, le besoin et le fait qui motive une prière. Suivre ensuite l’habitant et consulter sa fiche. Constater une clôture naturelle si elle se produit. |
| R03 | Au départ d’une partie fraîche, ouvrir **Ressources**, choisir le premier arbuste, ouvrir **Évolutions** et allouer 60 à **Régénération**. Vérifier 40 disponibles et 60 investis. Vérifier que la pause fige l’échéance, reprendre, passer à x10. Pour éprouver la réallocation, modifier temporairement l’allocation d’une autre évolution ou faire un second essai à part. |
| R04 | Franchir le premier crédit du jour divin. Vérifier que la régénération devient **Acquise** et que l’allocation se libère. Activer. Vérifier que 25 sont gelés et repérer le signal sur la carte. |
| R05 | Relever l’heure du prochain renouvellement, le stock et le débit naturel/effectif. Attendre une consommation reconnue, ouvrir **Reconnaissances**, relever l’habitant, le site, le motif et le +1. Comparer à une consommation naturelle. |
| R06 | Désactiver et relever le stock, la capacité, l’échéance et le maintien libéré. Réactiver sans attendre de nouveau crédit. Si un stock excédentaire ou une réservation est visible, noter sa continuité. |
| R07 | Sauvegarder entre deux crédits. Fermer puis rouvrir dans Safari. Reprendre et comparer heure, allocation, progression, évolution active, prières et reconnaissance. Enregistrer de nouveau sur le même emplacement, vérifier la confirmation d’écrasement, exporter puis réimporter la copie et comparer les mêmes faits. |
| R08 | Alterner portrait et paysage. Vérifier le confort tactile, la lisibilité et la fluidité de la carte, du zoom, de l’inspection et de la fiche. Vérifier qu’aucun geste de carte ne fait défiler la page et relever la fluidité à x1 et x10. |
| R09 | Observer les six fondateurs pendant la séquence de jeu. Pour toute privation ou décès, noter l’heure, les jauges, les stocks, les connaissances, la cible et la raison de l’action. Une issue non observée reste **Non observé**. |

Noter de 0 à 3 la compréhension des besoins, l’intention, la stratégie, la perceptibilité des conséquences, la tension, la satisfaction et la fluidité. Aucun seuil global n’a été adopté.

## Réserves et suite

Les réserves antérieures demeurent applicables. MP05 R05/R08, QT06 physique non quantifié, T02 et WebKit. MP06 compréhension, ergonomie et cas de décès près de nourriture connue (le défaut reproduit et traité ci-dessus est couvert dans J02). MP07 R06 et limites de l’émergence. MP08 RC03/06 partiels, RC08 non observé, CR03–06, plaisir 1/3, fluidité 2/3, x10 expérimental, rétention et remobilisation. J01 recette physique partielle, export/import physique à confirmer, personnalisation et direction artistique différées.

Le stockage applique la limite de taille J01 de 12 Mio à l’import. Le registre de provenance croît avec les consommations. La recette couvre les horizons indiqués et ne vaut pas validation d’équilibrage général. Guidage (J03), fragments, contreparties, pression et épreuves (J04), incarnation et fin de partie (J05), équilibrage général (J06), temples, offrandes, reproduction, planète, panthéon et éditeurs complets restent différés.
