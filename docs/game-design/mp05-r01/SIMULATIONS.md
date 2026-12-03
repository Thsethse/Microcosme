# MP05-R01 · Preuves E01

Révision d’implémentation éprouvée `d71d31e8523d26058eb089f01701b5e8c62faef7`. Profil P01. Node.js 24.22.3 sous Linux x86-64 pour les vérifications locales. GitHub Actions relance les suites à la tête de la PR et attache les relevés bruts de R et V. [PR 102][pr] · [Protocole E01][e01]

```sh
npm test
npm run test:browser
node tests/mp05-replay.mjs
```

## T · Tests contrôlés

Les fixtures peuvent placer un habitant, diminuer une réserve ou limiter un stock pour isoler un mécanisme. Les tests de concurrence, d’interruption, de mortalité et d’extinction appartiennent à cette famille.

- Avec un dernier fruit et deux habitants sur la case, une seule réservation aboutit. Le stock reste à 1 pendant 4 minutes, passe à 0 à la cinquième, puis l’alimentation ne remonte qu’après les 10 minutes de consommation. Le perdant reçoit un échec matériel. La reprise produit le même état, y compris le hasard, la mémoire et le registre d’événements.
- Un besoin d’eau critique interrompt une consommation en cours. La portion reste associée à son prélèvement et à cet habitant, y compris après restauration. Elle ne produit qu’un seul effet à la consommation ultérieure. Le test de décès porteur vérifie le dépôt local si le stock d’origine est plein.
- Le test causal fait boire le même habitant à une source effective, puis compare deux copies de sa décision avec les mêmes besoins, position, sources connues et départage. La copie avec connaissance directe du gain observé à cette source la préfère. En son absence, le départage sélectionne l’autre source. Un contrôle distinct vérifie l’usage supposé de la catégorie.
- La privation d’eau et de nourriture se cumule. L’extinction contrôlée conserve les identités, les causes et le jalon historique. Le monde continue de progresser et reste restaurable.
- La suite navigateur exerce le premier souffle, les cadences, la pause, la restauration, les copies, le quota d’écriture et le verrou entre onglets. [Tests T][tests] · [Parcours navigateur][browser]

## R · Sept jours simulés

Graine 1984, Lisière (34, 32), départ à J1 08 h 00. Les six fondateurs sont issus du parcours d’incarnation. Après le premier souffle, la fixture n’apporte aucune intervention. Le second rejeu retrouve exactement l’état final et la suite des événements du premier. Les points J1, J3 et J7 désignent des durées écoulées depuis le premier souffle.

| Jours écoulés | Heure du monde | Vivants | Intentions au relevé | Stock minimal au relevé | Instantané |
| --- | --- | ---: | --- | ---: | ---: |
| 1 | J2 08 h | 6 | 3 explorations, 3 repos | 8 | 294 981 octets |
| 3 | J4 08 h | 6 | 4 explorations, 2 repos | 1 | 512 149 octets |
| 7 | J8 08 h | 6 | 3 explorations, 2 repos, 1 recherche ou consommation de fruit | 1 | 611 793 octets |

Le rejeu totalise 102 boissons, 89 fruits consommés et entre 3 510 et 3 583 minutes de repos par fondateur. La santé reste à 100. Deux arbustes atteignent temporairement zéro et le seul échec de cheminement observé ne se répète pas. La sélection change 205 fois à la réévaluation, souvent entre un repos déjà productif et une nouvelle priorité. [Banc de simulation][replay]

| Minute du monde | Événement de Basile | Fait utilisé |
| ---: | ---: | --- |
| 481 | 5 | Découverte locale de la source de la Lisière, case 972 |
| 1 223 | 423 | Boisson terminée sur place, gain de 40 points d’hydratation à l’arrondi |
| 1 223 | 424 | Effet appris à partir de la boisson 423 |
| 1 463 | 530 | Retour décidé hors perception vers la même source, disponibilité incertaine, estimation issue de 424 |

On observe 153 décisions qui réutilisent une expérience positive de la même instance après découverte, dont 79 avec le lieu hors perception. Le SHA-256 de l’état final nominal est `80c027e8736b497a42f1daac27dbea332561a6085168c0372272f2a3364f40bf`. [Protocole E01][e01]

## V · Cinq variations de trois jours

Chaque ligne représente une partie autonome entière après incarnation. Les graines et, selon la ligne, le point de naissance varient. Les réserves et propriétés initiales sont celles de P01.

| Variation | Graine | Point | Vivants J3 | Eau / fruits consommés | Retours appris hors perception | Échecs et limites |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| V1 | 17 | Lisière (34, 32) | 6 | 42 / 33 | 23 | Aucun échec d’action |
| V2 | 91 | Gué (49, 36) | 6 | 42 / 34 | 24 | 6 passages impraticables |
| V3 | 305 | Lisière (36, 35) | 6 | 43 / 32 | 22 | 2 passages impraticables, 2 déshydratations avec perte de santé |
| V4 | 7 945 | Gué (51, 37) | 6 | 42 / 33 | 25 | 4 passages impraticables, 1 indisponibilité, minimum d’eau 7,65 |
| V5 | 31 957 | Gué (49, 36) | 6 | 42 / 33 | 29 | 10 passages impraticables, minimum d’eau 2,28 |

Dans V3, Basile et Céleste atteignent 0 en eau et en énergie. Leurs minima de santé sont 92,74 et 86,76. Tous deux reprennent la recherche et boivent. Les autres variations restent à 100 en santé. Aucun décès ou état d’extinction n’apparaît en R ou V. Aucune série d’échecs sur une même cible n’atteint deux échecs sans succès intermédiaire de cet habitant. Les observations montrent néanmoins une pression localisée sur les arbustes les plus fréquentés et une exploration plus risquée à la Lisière en V3. [Banc de simulation][replay]

Aucun ajustement des valeurs P01. Les résultats caractérisent ces six conditions initiales et la disposition de ressources livrée. L’appréciation de l’expérience de jeu et de la lisibilité reste à documenter lors de la recette du porteur. L’évaluation finale de T02 relève de MP06. [Profil P01][p01]

[pr]: https://github.com/Thsethse/Microcosme/pull/102
[e01]: https://github.com/Thsethse/Microcosme/blob/16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39/docs/game-design/PRODUCTION_MP02_PROTOCOLE_PREUVES.md
[p01]: https://github.com/Thsethse/Microcosme/blob/16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39/docs/game-design/PRODUCTION_MP05_PROFIL_P01.md
[tests]: ../../../tests/mp05.test.mjs
[browser]: ../../../tests/mp05-browser.cjs
[replay]: ../../../tests/mp05-replay.mjs
