# MP02.02-R01 — Contrat minimal du monde
Statut : 6/6 validés, option A, sans réserve. Sources : [QT04/C04](PRODUCTION_MP01-R01_RAPPORT.md), [D02 option A](PRODUCTION_MP01-R01_VALIDATION_R02.md), [FD02](GD-05.02-R01_FONDATIONS.md), [PS06](GD-05.03-R01_PROFONDEUR.md), [identité](PRODUCTION_MP02.01-R01_IDENTITE.md), [ED01/10](GAME-DESIGN-05_REGISTRE_ENGAGEMENTS.md). Aucun nouvel audit.
## Acquis
Village grille 12×9, indices, Manhattan, ressources et mutations sauvegardées ; V3 positions space/x/y, terrain déterministe, atlas 41, passabilité et BFS, caméra/interpolation ; V4 fenêtre 48×30 depuis (24,12), décor distinct des objets atlas, Canvas couches, état recréé au chargement. Atlas non stock consommable. D02 territoire préparé Forêt des Sources, non réouvert.
## Arbitrages
| ID | Option A recommandée | Alternative B | Justification |
|---|---|---|---|
| A01 | Une autorité logique monde : terrain préparé + état mutable cohérent, lecture commune par simulation/navigation/rendu/persistance ; adaptateurs ciblés | Deux mondes synchronisés village et V4 | Éviter divergences, préserver actifs |
| A02 | Positions logiques space/x/y héritées V3, indépendantes pixels/caméra ; conversions explicites indices village, position autoritaire monde par ID habitant | Coordonnées écran ou indices village comme canon | Compatibilité espaces et vues, identité A03 ; pas de précision numérique imposée |
| A03 | Distinguer terrain/passabilité, objets fonctionnels référencés stables, ressources avec disponibilité/quantité si consommable, décor sans effet ; source réelle et mutation contrôlée | Déduire ressources et obstacles du rendu | Une image ne prouve pas une ressource ; pas de catalogue ni renouvellement imposé |
| A04 | Navigation valide sur monde réel, décision limitée aux observations/connaissances de l'agent ; vérifier accès et résultat au moment d'agir, obstacle nouveau entraîne échec/replanification sans omniscience | Planification omnisciente sur carte complète | Préserver autonomie et perception ; algorithme et portée ouverts |
| A05 | Mutation autorisée modifie état réel une fois, invalide projections/navigation concernées, observation agent seulement via perception ; conserver changement à reprise | Mutation visuelle ou synchronisation différée de vérités indépendantes | Causalité, cohérence ; transactions détaillées MP02.03 |
| A06 | Territoire préparé interchangeable via contrat minimal indépendant de son procédé de fabrication ; clairière, abords, eau, gué candidats, au moins deux lieux de naissance utilisables à prouver ; limites exactes et intérieur selon besoin | Coder règles de jeu spécifiquement pour carte Forêt ou développer générateur maintenant | ED01 obligatoire futur, ED10 suspendu ; pas de générateur ni extension anticipée |
## Interfaces logiques
Fournir terrain/lieux/positions et état initial ; lire état réel pour exécution, observation filtrée pour agents, projection pour joueur ; vérifier passage et accès ; appliquer mutation autorisée avec résultat ; capturer/restaurer état et références. Aucun nom API ni stockage imposé. Ressource épuisée indisponible ; décor seul non exploitable. Pas de règle de renouvellement, quantité, portée, surface finale, collision interagents ou ordre d'actions fixés. D01 repli conditionnel seulement.
## Preuves futures
P01 deux lieux de naissance utilisables, six fondateurs identifiés, positions cohérentes entre vues ; P02 ressource réelle accessible, prélèvement/épuisement cohérents, décor non exploitable ; P03 obstacle et chemin bloqué, replanification sans fuite de connaissance ; P04 mutation visible et persistante, agent apprend uniquement via information accessible, invalidation ciblée ; P05 reprise terrain/ressources/positions sans recréation implicite ; P06 compatibilité du contrat avec données préparées indépendantes de leur provenance, non-régression V3/V4/village et recette iPad distincte Linux. Aucun test exécuté. Codex futur élevé, actuel aucun.

## Retour original du porteur
> Retour MP02.02-R01 :
> A01 — Validé — option A
> A02 — Validé — option A
> A03 — Validé — option A
> A04 — Validé — option A
> A05 — Validé — option A
> A06 — Validé — option A
> Remarques : Aucune
> Formalise mes arbitrages dans GitHub conformément au protocole documentaire permanent, actualise le document directeur MP02 et vérifie leur concordance. Si tous les arbitrages sont validés, passe à MP02.03 — Temps et actions. Aucun développement, aucune fusion ni mission Codex.

Six options A acquises ; P01–P06 restent à produire.

## Index des capacités logiques (repères documentaires)
CM01 terrain/lieux ; CM02 positions ; CM03 lecture état réel ; CM04 observation filtrée ; CM05 projection joueur ; CM06 passage/accès ; CM07 mutation et résultat ; CM08 capture/restauration. Index de synthèse, sans nouvelle API ni nouvel arbitrage.
