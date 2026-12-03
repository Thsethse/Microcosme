# MP05.07 — Contrat maître R01 — validé
Base main fb6225869d8aaba7d9d682ec712977b3e7cddbe8 ; sources documentaires au commit 5ddf84e692d0f697dd486fb52bc48c3c6188fd79.
## Sources normatives incorporées par référence
- docs/game-design/PRODUCTION_MP05.00-R01_CADRAGE.md (blob 4b444ba02bf02797fe9e3e1bfa13f371a2bf2b51)
- docs/game-design/PRODUCTION_MP05.01-R01_BESOINS_MORTALITE.md (blob cd33624b9af49b5871d5f94b5ba9209350d6882c)
- docs/game-design/PRODUCTION_MP05.02-R01_RESSOURCES_ENVIRONNEMENT_TEMPS.md (blob 270247b8ab921deba02d5da36c72ed453e066bb5)
- docs/game-design/PRODUCTION_MP05.03-R01_PERCEPTION_COMPREHENSION.md (blob 6b1d4f6eab11a822e6d164412e1200ea0ba082ca)
- docs/game-design/PRODUCTION_MP05.04-R01_DECISION_ACTION.md (blob 27f1b3d8ba83b30a7ac477a83e0cc9629199c3f9)
- docs/game-design/PRODUCTION_MP05.05-R01_MEMOIRE_APPRENTISSAGE.md (blob 8c872c90734a0fce35e3ce1dbe0405eec942f135)
- docs/game-design/PRODUCTION_MP05.06-R01_CONVERGENCE.md (blob 84a7fc49bda29cd33052ba20ab55cdcfc8b99440)
Les 97 arbitrages de ces sept documents sont normatifs ; aucune synthèse ne les remplace. MP02 contrat et E01, MP04 clôture et réserves acceptées, GD04/GD05 et protocole permanent restent applicables.
## Périmètre
Six fondateurs après premier souffle MP04, autonomie biologique et écologique, M1–M6, apprentissage causal, persistance. Réutiliser identité adult-resident v2, navigation, horloge, mutation unique, RNG et sauvegarde existants. Pas de refonte sans arbitrage. Pas de personnalité avancée, société, saisons, agriculture, inventaire complexe, fiche détaillée ni brouillard MP06. Préserver acquis et extensibilité.
## Obligations
M1 besoins distincts santé, privation progressive, décès causal irréversible et extinction sans remplacement automatique. M2 perception locale individuelle sans omniscience. M3 distinguer objectif/perçu/connu/supposé et pertinence. M4 intentions stables interruptibles, priorité vitale, causes attestées. M5 déplacement réel, interactions accessibles, durée, effets réels, stock et concurrence reproductibles. M6 connaissances individuelles sélectives, provenance, révision, influence causale démontrable. Temps commun, pause/reprise, sauvegarde cohérente sans double effet. Ressources indépendantes des découvreurs, flux/stock/condition, renouvellement simulé. Profil P01 séparé des règles.
## Compléments validés MP05.07
C01 cueillette 5 min simulées distincte des 10 min de consommation ; réserver sans débiter avant prélèvement effectif ; portion prélevée associée à action/habitant, consommée une seule fois ; interruption conserve portion non consommée ou la rend disponible selon règle explicite, sans duplication ni disparition silencieuse. Conserver une portion transitoire persistante jusqu'à consommation, décès la rend disponible si possible ; pas d'inventaire général.
C02 propriétés par type/instance de ressource : durée, effets par réserve, stock, renouvellement, conditions ; P01 valeurs par défaut ; fruit restaure alimentation, repos énergie ; saisons reportées.
C03 préciser perception périodique cible 1 minute simulée + événements pertinents, observation passive sans durée bloquante ; déplacement selon vitesse et distance ; aucune durée arbitraire pour autres actions non nécessaires.
C04 renouvellement stock initial 8 et plafond 8, +1 fruit toutes 6h simulées, sans accumulation au-delà du plafond ; adaptation à ressources équivalentes documentée.
## Livraison
Matrice, recette iPad, rapport SHA/environnement/résultat/liens/limites, preview isolée avec manifeste et autorisation distincte de publication ; CI et Pages vérifiées. T02 final et CR02–04/REC02 MP06. Aucun lancement ni fusion autorisé par ce document. Incompatibilités majeures bloquantes à arbitrer ; ajustements mineurs documentés et validés avant clôture. QT06 §8 et réserves MP04 conservés ; Linux non preuve iPad.

## Validation du porteur
MP05.07-R01 : C01–C04 et D01–D05 validés sans remarque. Voir PRODUCTION_MP05.07-R01_VALIDATION.md. Les paramètres expérimentaux restent à éprouver ; aucune autorisation de lancement, développement, publication ou fusion.
