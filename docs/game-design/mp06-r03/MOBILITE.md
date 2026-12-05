# MP06-R03 — Expérimentation de la mobilité

Le profil jouable reste à **5 minutes simulées par case orthogonale** à pleine capacité. Les résultats servent à l’arbitrage du porteur. Les profils de 2,5 et 1 min/case existent uniquement dans les copies temporaires de l’expérience. [Contrat L01 et E01–E04](https://github.com/Thsethse/Microcosme/blob/a82936939bd0773558264f03e203fd49c9c52e4d/docs/game-design/PRODUCTION_MP06_R03_CONTRAT_CORRECTIF.md)

## E01 · Référentiel et paramètres

La Forêt des Sources est une grille de 48 × 30 cases. Une traversée orthogonale vaut 1 case équivalente, une diagonale √2. Une diagonale requiert des flancs praticables et connus pour le calcul de route. La capacité effective dépend de l’énergie et de la santé selon P01. Les longueurs mesurées concernent les traversées achevées. L’échelle en mètres et le nombre de pas anatomiques sont inconnus. Le pas de simulation est d’une minute et l’interpolation visuelle ne contribue à aucune distance ni interaction mesurée. À pleine capacité, sans arrêt ni obstacle, les plafonds nominaux sont de 12, 24 et 60 cases équivalentes par heure pour les trois hypothèses.

Les cadences de décision et de perception restent celles de P01, 5 min et 1 min. Les trois variantes utilisent le même rayon nominal de **3 cases**, la même métrique de Manhattan et les mêmes règles d’occlusion. Les cartes de perception complètes ont été comparées par SHA-256 dans les trois variantes. Les durées de boisson, de cueillette et de consommation restent 5, 5 et 10 min. Les réserves, seuils, régulation, récupération, conditions de repos et règles de disponibilité et renouvellement restent identiques. Une modification de vitesse peut modifier les minutes passées dans chaque activité et donc les besoins effectifs.

## E02 · Protocole reproductible

Trois départs de six fondateurs à J1 08 h 00, sans intervention, sur le code exact de la PR #106, SHA `5c1f12c6ce7ab2647e0f536cea832ac7d474eacc`. Les graines et sites sont 1984 à la lisière, 710 au gué et 19 au dernier point d’incarnation candidat de la lisière. L’identité, les positions initiales, les réserves, l’écologie, le RNG, P01 et la visibilité par cellule sont contrôlés par empreinte pour chaque départ. Chaque parcours de 24 h fournit deux relevés cumulés, à 1 h et 24 h écoulées.

Le script copie les modules dans un répertoire temporaire, remplace le coût nominal orthogonal et fixe le rayon à 3. Le moteur, les décisions et les durées restent ceux de R02. Les minutes d’activité utilisent la phase qui détermine effectivement la physiologie au début du tick. « Sans action » désigne les minutes sans marche, cueillette, consommation ni repos, y compris les mises en route entre deux intentions. Les découvertes sont les événements de première observation d’une ressource par habitant. Les cases connues sont comptées individuellement, avec doublons possibles entre habitants. Un changement d’objectif compte le passage d’un besoin à un autre ou vers/de l’exploration libre, même si plusieurs choix de cible peuvent se succéder au sein d’un même objectif.

```sh
git worktree add --detach ../mp06-r02 5c1f12c6ce7ab2647e0f536cea832ac7d474eacc
node tests/mp06-r03-mobility.mjs ../mp06-r02 > /tmp/mp06-r03-mobilite.json
cmp docs/game-design/mp06-r03/MOBILITE_MESURES.json /tmp/mp06-r03-mobilite.json
```

[Mesures individuelles, conditions et empreintes des neuf parcours](MOBILITE_MESURES.json)

## E03 · Résultats agrégés

Chaque ligne regroupe 18 trajectoires individuelles. Les temps sont des minutes-habitant. « Pas de grille » compte les transitions achevées, diagonales comprises. « Boire » et « Manger » comptent les actions achevées. « Repos terminés » inclut les interruptions après un repos effectif.

| Profil (min/case) | Horizon | Distance totale | Moyenne par habitant | Min–max par habitant | Pas de grille | Marche | Cueillette | Consommation | Repos | Sans action |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 1 h | 197,41 | 10,97 | 10,41–11,00 | 197 | 1 012 | 0 | 0 | 0 | 68 |
| 2,5 | 1 h | 358,24 | 19,90 | 19,00–21,00 | 357 | 958 | 0 | 0 | 0 | 122 |
| 1 | 1 h | 803,97 | 44,67 | 43,83–45,41 | 799 | 811 | 0 | 0 | 0 | 269 |
| 5 | 24 h | 3 073,90 | 170,77 | 167,38–178,63 | 2 972 | 16 998 | 45 | 280 | 7 647 | 950 |
| 2,5 | 24 h | 5 396,76 | 299,82 | 281,80–316,60 | 5 229 | 15 537 | 55 | 290 | 7 966 | 2 072 |
| 1 | 24 h | 9 738,80 | 541,04 | 525,15–556,94 | 9 494 | 12 818 | 65 | 301 | 7 883 | 4 853 |

| Profil | Horizon | Cueillir / boire / manger | Repos terminés / ≤5 min | Découvertes | Cases connues | Décisions / changements d’objectif | Échecs de route | En vie |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 1 h | 0 / 0 / 0 | 0 / 0 | 52 | 1 586 | 68 / 0 | 0 | 18/18 |
| 2,5 | 1 h | 0 / 0 / 0 | 0 / 0 | 59 | 2 430 | 122 / 0 | 0 | 18/18 |
| 1 | 1 h | 0 / 0 / 0 | 0 / 0 | 63 | 4 673 | 269 / 0 | 0 | 18/18 |
| 5 | 24 h | 9 / 38 / 9 | 73 / 0 | 119 | 13 442 | 1 024 / 211 | 8 | 18/18 |
| 2,5 | 24 h | 11 / 36 / 11 | 79 / 0 | 132 | 19 490 | 2 151 / 237 | 3 | 18/18 |
| 1 | 24 h | 13 / 36 / 12 | 83 / 0 | 143 | 25 019 | 4 936 / 255 | 1 | 18/18 |

Dans ces parcours, tous les repos terminés à 24 h ont été interrompus par la réévaluation. Les repos encore en cours figurent à part dans les mesures. À 1 min/case, une 13e cueillette est achevée et 12 fruits sont consommés à l’horizon mesuré. Toutes les réserves restent au-dessus du seuil critique de 10 et la santé reste à 100.

| Profil | Horizon | Eau finale moy. / min observé | Alimentation finale moy. / min observé | Énergie finale moy. / min observé |
|---:|---:|---:|---:|---:|
| 5 | 1 h | 80,06 / 80,05 | 82,72 / 82,71 | 83,13 / 83,10 |
| 2,5 | 1 h | 80,11 / 80,10 | 82,73 / 82,73 | 83,23 / 83,20 |
| 1 | 1 h | 80,25 / 80,23 | 82,77 / 82,77 | 83,50 / 83,47 |
| 5 | 24 h | 66,69 / 13,25 | 47,19 / 36,77 | 58,68 / 31,07 |
| 2,5 | 24 h | 64,32 / 28,83 | 50,02 / 37,26 | 66,36 / 43,13 |
| 1 | 24 h | 66,63 / 37,97 | 51,82 / 38,05 | 70,05 / 47,92 |

## E04 · Lecture et arbitrage

- À 2,5 min/case, la distance moyenne est multipliée par 1,81 à 1 h et 1,76 à 24 h. À 1 min/case, ces facteurs atteignent 4,07 et 3,17. Les distances augmentent aux trois points de départ. Le coût nominal, la capacité, les obstacles, les mises en route et les interruptions limitent la mobilité effective.
- Les trois départs consacrent leur première heure à l’exploration pour les trois profils. La hausse de distance augmente d’abord les cases découvertes et les décisions. Sur 24 h, les boissons achevées restent entre 36 et 38 et les fruits consommés entre 9 et 12.
- Le rayon constant protège la comparabilité des perceptions à position égale. La couverture change parce que les positions changent. La baisse des échecs de route est observée dans ces parcours. Le calcul de route, son coût en distance et les règles de décision ont été conservés.
- Dans cette expérience, le moteur franchit au plus une arête par minute simulée. La baisse du temps de marche augmente la part des mises en route et du temps sans activité identifiable, jusqu’à 18,7 % à 1 min/case sur 24 h, contre 3,7 % à 5. Les 18 trajectoires par profil portent sur trois départs et un seul territoire. La survie à 24 h ne démontre ni équilibre à long terme ni intérêt ludique.

L’arbitrage reste ouvert entre maintien du profil et poursuite d’une variante. Les mesures ne fixent ni échelle physique ni vitesse définitive.
