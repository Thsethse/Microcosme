# Diagnostic ciblé MP06-R02 · L01 et L08

## Traces reproductibles

Le banc lance six fondateurs libres pendant 14 400 minutes simulées par variante. Il enregistre les causes et les résultats effectivement émis. Exécuter depuis la branche R02, en fournissant un chemin libre au `worktree`.

```sh
git worktree add --detach ../microcosme-r01 1c2af2254519a50f89fce576ef2a2a79514c7eaf
node tests/mp06-r02-diagnostic.mjs ../microcosme-r01 r01
node tests/mp06-r02-diagnostic.mjs .
node --test tests/mp06-r02.test.mjs
```

| Graine et lieu | R01 apprentissages | R02 apprentissages | R02 confirmations | Repos R01 | Repos R02 |
| --- | ---: | ---: | ---: | --- | --- |
| 1984, lisière | 571 | 18 | 558 | 295 · 65/95/185 min | 298 · 70/100/185 min |
| 710, gué | 573 | 18 | 557 | 296 · 15/95/240 min | 298 · 65/100/170 min |
| 19, lisière au bord | 569 | 18 | 558 | 292 · 70/95/175 min | 299 · 65/95/175 min |

Les durées sont présentées dans l’ordre minimum, médiane, maximum. Les parcours libres divergent dès que les déplacements et les références d’expérience diffèrent. Les comparaisons entre vitesses portent sur la même édition et les mêmes entrées.

## Apprentissage

Dans R01, `learn()` émet `learning` à chaque effet positif. Il réécrit aussi la référence de l’expérience utilisée par une prochaine décision. La détente du corps, une seconde boisson identique et un nouveau repos sur un sol équivalent deviennent donc tous de nouveaux apprentissages affichés. Dans la graine 1984, le résultat de repos nº 193 à la minute 782 dure 70 minutes, rend 14 points d’énergie et produit le signal nº 194, soit une estimation de 12 points par heure. Les repos suivants ont régulièrement le même effet à la précision flottante près.

R02 conserve l’événement de résultat et retient l’acquis lorsqu’une nouvelle mesure le confirme. La première expérience directe et l’acquisition sont attestées séparément. La réutilisation vient d’une décision qui référence explicitement une expérience retenue. Un effet borné par la réserve maximale peut confirmer une valeur déjà observée ou étayer une borne supérieure au minimum connu. Un sol ordinaire confirme le taux de récupération de sa catégorie. La chronique garde les jalons significatifs et l’explication de décision garde les références disponibles.

## Récupération

En R01, les 883 repos des trois variantes s’interrompent lors d’une nouvelle décision. Dans la graine 1984, 207 cèdent à l’exploration, 37 à la boisson et 51 à l’alimentation. La décision nº 195 reprend l’exploration à la même minute que le résultat nº 193 et le référence. Les durées proches d’une heure correspondent à un véritable épisode `rest`, dont l’effet est de +12 points d’énergie par heure. Soixante minutes simulées s’affichent en 30 secondes à ×1, 7,5 à ×4 et 3 à ×10. La répétition du libellé d’apprentissage renforçait l’impression de recommencement.

Aucun repos de cinq minutes ou moins n’apparaît dans ces trois parcours libres. La fixture fait franchir à un habitant en récupération le seuil existant de soif critique après une minute. Elle reproduit une interruption légitime par priorité vitale et un seul effet de +0,2 point. R02 conserve cette priorité et rend l’effet acquis lisible. Le mot « repos » désigne la phase récupératrice dont la durée reste indéterminée. Le sommeil biologique et le réveil restent dans OBS10.
