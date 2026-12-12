# CL-01.02.01 — Recette physique du Signe

Le 12 décembre 2026, le porteur a validé sur iPad Safari les douze critères de la [grille initiale](https://github.com/Thsethse/Microcosme/blob/3d6364849854bf45b55b2ba7d1f5ad8fc041da92/docs/game-design/PRODUCTION_CL-01.02.01_RECETTE_PHYSIQUE.md). **12 OK, 0 KO, 0 non testé.** Les résultats ci-dessous reprennent sa validation.

## Version testée

- [PR #115](https://github.com/Thsethse/Microcosme/pull/115) de `feat/cl-01.02.01-experience-signe` vers `main`. Livraison `5549dae2ba77bc567fcfa014b32317410ece42af`, base `5e161ca2d744ba913a783938fe34fae1f7964a25`.
- [CI #412](https://github.com/Thsethse/Microcosme/actions/runs/48908320719) et [PPLE-02 #35](https://github.com/Thsethse/Microcosme/actions/runs/48909535457) réussies. Les quatre étapes de publication ont abouti. Le [manifeste public](https://thsethse.github.io/Microcosme/preview/pple/cl-01-02-01-signe-pr115-5549dae2ba77bc567fcfa014b32317410ece42af/version.json) identifie le SHA livré et la première tentative de cette CI.
- [Preview iPad](https://thsethse.github.io/Microcosme/preview/pple/cl-01-02-01-signe-pr115-5549dae2ba77bc567fcfa014b32317410ece42af/preview/cl-01-signe/) · [Rapport technique](https://github.com/Thsethse/Microcosme/blob/5549dae2ba77bc567fcfa014b32317410ece42af/docs/game-design/PRODUCTION_CL-01.02.01_RAPPORT_LIVRAISON.md) · [Décisions](PRODUCTION_CL-01.02.01_DECISIONS.md) · [Contrat](PRODUCTION_CL-01.02.01_CONTRAT_REALISATION.md).

## Résultats du porteur

| Critère | Vérification | Verdict |
|---|---|---|
| R01 | Bandeau droit lisible, territoire observable. | OK |
| R02 | Journal, Reconnaissances et Interventions dans Partie. Anciens boutons permanents retirés, territoire utilisable. | OK |
| R03 | Quatre compétences accessibles et accès depuis les prières conservé. | OK |
| R04 | Mise en pause à l’activation du Signe. | OK |
| R05 | Sélection sur la carte ou par portrait, centrage, zoom et validation contextuelle. | OK |
| R06 | Remplacement des choix non validés et navigation sans sélection involontaire. | OK |
| R07 | Aperçu du parcours, coût et durée avant confirmation. Recalcul après changement de destination. | OK |
| R08 | Restauration de l’état temporel, aucun gel avant confirmation, annulation sans engagement. | OK |
| R09 | Visibilité des lueurs actives et des jauges, évolution de la durée et disparition conforme. | OK |
| R10 | Observation simultanée de plusieurs parcours. | OK |
| R11 | Consultation et retrait du parcours complet au toucher d’une lueur. | OK |
| R12 | Utilisation à ×10 avec prières, portraits, fiches et navigation. | OK |

## Décision de sortie

Le porteur valide la clôture directe du Signe sans correctif R02. Il accepte le maintien des réserves historiques et reporte O16 et O17 sans développement immédiat. Ces observations restent ouvertes et ne bloquent pas la clôture. Leurs libellés ne sont pas précisés dans la validation.

Le porteur autorise la fusion après vérification de la PR, du SHA, de la CI et de la publication. La clôture définitive dépend de la vérification des contrôles post-fusion. La préparation du prochain chat se limite à la migration documentaire vers CL-01.02.02 — La Vision.
