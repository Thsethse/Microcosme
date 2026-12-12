# CL-01.02.01 — Clôture définitive du Signe

**Clôturé le 12 décembre 2026.** Le porteur a validé sur iPad Safari les douze critères R01 à R12. Il a autorisé la fusion et la clôture directe sans correctif R02 du Signe. Les réserves historiques sont maintenues. O16 et O17 sont reportées sans développement immédiat.

## Version validée et fusion

| Référence | Résultat vérifié |
|---|---|
| Base de la [PR #115](https://github.com/Thsethse/Microcosme/pull/115) | `main` à `5e161ca2d744ba913a783938fe34fae1f7964a25`, issu de #114 |
| Référentiel initial | `docs/cl-01` à `3d6364849854bf45b55b2ba7d1f5ad8fc041da92` |
| [Livraison](https://github.com/Thsethse/Microcosme/blob/5549dae2ba77bc567fcfa014b32317410ece42af/docs/game-design/PRODUCTION_CL-01.02.01_RAPPORT_LIVRAISON.md) | `5549dae2ba77bc567fcfa014b32317410ece42af` sur `feat/cl-01.02.01-experience-signe` |
| Avant fusion | [CI #412](https://github.com/Thsethse/Microcosme/actions/runs/48908320719) et [PPLE-02 #35](https://github.com/Thsethse/Microcosme/actions/runs/48909535457) réussies |
| [Recette physique du porteur](https://github.com/Thsethse/Microcosme/blob/3b27c2d92bb3fb612a79983e849c48ea5a6c943e/docs/game-design/PRODUCTION_CL-01.02.01_RECETTE_PHYSIQUE.md) | 12 OK sur 12, consignés dans `3b27c2d92bb3fb612a79983e849c48ea5a6c943e` |
| [Fusion dans main](https://github.com/Thsethse/Microcosme/commit/27f315a776642045fb7d41501879452f34c01810) | `27f315a776642045fb7d41501879452f34c01810` par commit de fusion. Parents vérifiés, contenu identique au SHA livré. |
| Après fusion | [CI #413](https://github.com/Thsethse/Microcosme/actions/runs/48959285604) et [PPLE-02 #36](https://github.com/Thsethse/Microcosme/actions/runs/48960108802) terminées avec succès sur le SHA de fusion |

La CI post-fusion a vérifié le SHA, les tests PPLE, Node et les parcours navigateur. PPLE-02 a reconstruit, déployé et vérifié le site public. Le [statut Pages](https://thsethse.github.io/Microcosme/pple-02-status.json) indiquait le commit de fusion lors du contrôle. La [preview iPad de la PR](https://thsethse.github.io/Microcosme/preview/pple/cl-01-02-01-signe-pr115-5549dae2ba77bc567fcfa014b32317410ece42af/preview/cl-01-signe/) conserve le SHA livré. Son [manifeste](https://thsethse.github.io/Microcosme/preview/pple/cl-01-02-01-signe-pr115-5549dae2ba77bc567fcfa014b32317410ece42af/version.json) est identique avant et après fusion, avec l’empreinte SHA-256 `82e88737e275dd495b554d150e1d8dc136fa5d810d06de7f70af18c5d8699ab9`.

## Portée de la validation

Le porteur valide le bandeau droit, les accès par Partie, les quatre compétences et les prières. La composition sur le territoire, la pause, les sélections et leur remplacement, l’aperçu et le gel à confirmation sont validés. Il valide également les jauges, les parcours simultanés, l’inspection, le retrait et l’utilisation à ×10. Voir les [décisions D01–D17 et A04](PRODUCTION_CL-01.02.01_DECISIONS.md) et le [contrat L01–L06](PRODUCTION_CL-01.02.01_CONTRAT_REALISATION.md).

Le rapport technique de livraison consigne 137 tests Node et 18 tests PPLE réussis. Les parcours Chromium et WebKit ont réussi. Les 42 comparaisons jusqu’à J+2 ont donné des états identiques, avec trois reprises où les quatre pouvoirs étaient actifs. La recette physique est celle du porteur, consignée après ces contrôles.

## Réserves et suite

Les réserves de la [clôture CL-01.01](PRODUCTION_CL-01.01_CLOTURE.md) et les réserves antérieures restent ouvertes dans leur périmètre. Cela inclut O10 et O12, O13 différée, O15 rare et de cause physique non démontrée, la faible observabilité des effets de la Vision, la réserve historique MP06, la viabilité au-delà de J+7 et le transfert physique des anciennes sauvegardes. R10 du Signe concerne les parcours simultanés et a réussi. Le R10 historique de CL-01.01 conserve son statut propre.

Le report de O16 et O17 ne vaut ni résolution ni affectation au chantier suivant. Aucun contenu supplémentaire ne leur est attribué. Les références GD04/GD05 et J04–J06 restent inchangées.

La réalisation séquentielle permet de préparer **CL-01.02.02 — La Vision** dans un nouveau chat. L’ouverture est réservée à l’exposé libre du porteur. Aucun arbitrage de la Vision, développement, lancement Codex ou nouvel audit exhaustif n’est engagé.
