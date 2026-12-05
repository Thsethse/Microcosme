# MP06-R03 — Diagnostic des repos courts et répétitifs

## Parcours observés

Dix journées simulées par départ, six fondateurs, PR #106 au SHA `5c1f12c6ce7ab2647e0f536cea832ac7d474eacc`, profil jouable 5 min/case. Chaque repos compté correspond à une phase de repos effective associée à un résultat. Le seuil de diagnostic « court » est fixé à cinq minutes simulées pour rapprocher l’observation de la cadence de réévaluation. Les repos en cours à la fin de la fenêtre ne sont pas inclus.

| Graine et lieu | Repos terminés | Durée min / médiane / max (min) | ≤5 min | Intention ensuite liée au résultat, explorer / boire / manger |
|---|---:|---:|---:|---:|
| 1984, lisière | 298 | 70 / 100 / 185 | 0 | 229 / 19 / 50 |
| 710, gué | 298 | 65 / 100 / 170 | 0 | 223 / 26 / 49 |
| 19, dernière case candidate de la lisière | 299 | 65 / 95 / 175 | 0 | 224 / 29 / 46 |

Les 895 repos observés se terminent par une interruption lors d’une réévaluation. Le résultat et la décision suivante sont reliés par leur identifiant causal. Dans la graine 1984, Alix commence un repos, récupère 14 points sur 70 minutes, puis le moteur réévalue l’intention et sélectionne l’exploration. Une journée de repos peut ainsi montrer plusieurs phases distinctes de récupération sans qu’un nouvel apprentissage soit nécessaire à chaque repos.

## Reproduction ciblée d’un repos court

Le test R02 fixe l’énergie à 22, laisse le moteur choisir le repos, puis prépare une réserve d’eau de 10,02 juste avant le pas suivant. La régulation du pas fait franchir le seuil critique de 10 pour l’eau. La règle de priorité vitale interrompt alors le repos après une minute, avec 0,2 point d’énergie effectivement récupéré. Le résultat porte la cause « Priorité vitale ». Le moteur peut donc produire un repos court lorsqu’un besoin vital change de bande. Le contrat établit aussi une réévaluation nominale toutes les cinq minutes et une fin de repos lorsque l’énergie rejoint le seuil de récupération prévu.

La fréquence de tels repos dans la partie physique signalée reste inconnue. Les trois parcours libres n’ont pas reproduit cette répétition courte. Les résultats disponibles justifient d’expliciter la durée et les interruptions dans l’interface et de conserver les comportements R02. L’apparition de repos courts répétitifs lors de la recette devra être documentée avec la sauvegarde, l’heure, l’identité et la raison affichée. OBS09 reste une réserve.

```sh
node tests/mp06-r02-diagnostic.mjs ../mp06-r02
node --test tests/mp06-r02.test.mjs
```
