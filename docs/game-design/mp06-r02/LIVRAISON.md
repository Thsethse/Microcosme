# Livraison MP06-R02

La fiche de livraison est attachée à la PR fonctionnelle. Le numéro de PR, le SHA complet testé, le run GitHub Actions et le résultat du paquet PPLE-01 sont consignés dans la description de la PR. La recette physique et l’autorisation de publication relèvent du porteur.

## Références et branche

La référence documentaire est [`533183c67c95e2629c888a6e3f33f66cfa9ee052`](https://github.com/Thsethse/Microcosme/tree/533183c67c95e2629c888a6e3f33f66cfa9ee052/docs/game-design). La PR #103 était ouverte et sa branche `codex/mp06-r01` pointait sur le SHA attendu `1c2af2254519a50f89fce576ef2a2a79514c7eaf`. Le développement et les traces initiales sont partis de ce commit exact. [PR #103](https://github.com/Thsethse/Microcosme/pull/103)

PPLE-01 exige une PR vers `main` et un test sur son SHA de tête. `main` (`43ae29d262d593fccecd38b55656f41506075165` au démarrage) avait avancé pour installer PPLE-01 et publier la preview R01. La branche de livraison reprend sur ce `main` tous les fichiers fonctionnels du point de départ R01, puis applique la correction R02. Le premier commit de la PR a été comparé aux fichiers sources R01. Le workflow de non-régression de `main` est utilisé tel quel. La branche et la preview R01 gardent leurs références d’origine. [Protocole PPLE-01](https://github.com/Thsethse/Microcosme/blob/43ae29d262d593fccecd38b55656f41506075165/docs/game-design/PRODUCTION_PPLE_EXPLOITATION.md)

## Implémentation

| Lot | Livraison |
| --- | --- |
| L01 | Trois rejeux R01 de dix jours simulés et une fixture d’interruption critique. Mesure des durées et rapprochement des résultats, apprentissages et décisions par leurs références causales. [Diagnostic](DIAGNOSTIC.md) |
| L02 | Carte au format du viewport sans défilement de page, commandes superposées, menu, portraits rétractables et défilants, panneaux contextuels et commande de contemplation. |
| L03 | Suivi tactile, pincement, panoramique et recentrage. Le peintre atténue les pixels du décor dans une ellipse autour du seul habitant suivi et uniquement pour les éléments dessinés devant lui. Le territoire et les relevés sensoriels restent soumis aux mécanismes P01. |
| L04 | Intention, exécution et résultat par forme, pictogramme et libellé. Jauge sur la cueillette, la boisson et la consommation lorsqu’un temps effectif est disponible. Un résultat visible expire selon l’horloge simulée. Les alertes critiques restent visibles en observation libre. |
| L05 | Fiche avec apparence persistante en pied, État, Aptitudes, Savoir et Vécu. Jauges de réserve, facteurs de décision en approfondissement, pause de la scène et restitution du contexte. La chronique conserve jusqu’à 12 jalons attestés par personne. Les sauvegardes R01 restent importables et la chronique commence avec les expériences R02. |
| L06 | Recherche de chemin à huit directions sur la grille existante. Coûts de 5 minutes à pleine capacité pour une cellule cardinale et de `5 × √2` pour une diagonale. Les deux cases latérales doivent être connues praticables pour planifier une diagonale. La simulation vérifie aussi la destination et les deux cases latérales sur le terrain réel. Les fractions d’effort sont conservées et les durées, distances et interpolations sont cohérentes. |
| L07 | Aube et crépuscule progressifs selon l’horloge commune. La pénombre est composée dans le canevas principal avec un plancher de lisibilité. Le tampon du canevas s’adapte à la surface disponible avec un plafond de 960 000 pixels, tandis que le HUD conserve la résolution du navigateur. Horaires, biologie, perception et rythme de décision sont indépendants du rendu. |
| L08 | Première expérience directe, acquis véritable, confirmation et réutilisation sont distingués. Une confirmation conserve la référence de l’acquis quand l’estimation est inchangée. Le repos conserve ses taux et possibilités d’interruption P01. [Diagnostic](DIAGNOSTIC.md) |
| L09 | Sélecteur ×1, ×2, ×4 et ×10 expérimental. À durée simulée égale, les quatre cadences donnent les mêmes traces ordonnées et le même instantané. Le rattrapage des callbacks tardifs traite chaque minute due et la pause conserve la phase d’horloge. |
| L10 | Tests Node et navigateur, contrôles MP05, sauvegardes et reprises, paquet statique PPLE-01 sur chemin imbriqué, matrice des 61 arbitrages et consignes de recette. [Matrice](MATRICE.md) · [Recette](RECETTE_IPAD.md) |

## Vérification et réserves

Les tests Node historiques couvrent notamment identité, privation, extinction, perception, partage de ressource, priorité critique, déterminisme et reprise. Les nouveaux tests ciblent la provenance cognitive, le repos interrompu, les diagonales, la lumière et la non-mutation de la simulation aux quatre vitesses. Le parcours navigateur couvre les acquis E01–E05, le viewport et les gestes simulés, les alertes, l’occultation, le brouillard, la scène de fiche, la sauvegarde et la reprise.

L’aperçu officiel attend l’autorisation PPLE-01 portant sur la PR et son SHA complet. La mise en ligne, la vérification HTTPS et le déploiement Pages font partie de cette étape distincte. La recette physique Safari iPad, QT06, REC02 et CR02–CR04 restent à effectuer. Les réserves historiques MP05 R05 et R08, l’absence historique de QT06 physique quantitatif, la portée qualitative de R09 et T02 ouvert sont maintenus. OBS07 reste ouverte pour la direction artistique et OBS10 pour le rythme biologique. [Recette R02 de référence](https://github.com/Thsethse/Microcosme/blob/533183c67c95e2629c888a6e3f33f66cfa9ee052/docs/game-design/PRODUCTION_MP06_R02_RECETTE_IPAD.md)
