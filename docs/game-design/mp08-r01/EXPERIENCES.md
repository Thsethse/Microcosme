# Expériences autonomes MP08-P01 et influence historique

Quatre parties de six fondateurs ont été incarnées dans la Forêt des Sources. Les graines, deux sites et trois points d’incarnation couvrent les conditions ci-dessous. Les fondateurs ont les mêmes noms, matières et apparences initiales pour permettre la comparaison. Les dispositions sont générées par MP07. Dès l’incarnation, le monde avance sans intervention. Le script observe le flux et prend un point de reprise pendant un épisode social, sans agir sur lui.

Reproduction avec `node tests/mp08-replay.mjs 7` et `node tests/mp08-replay.mjs 30`. Le script compare le flux MP08 à une exécution MP07 sans instrumentation et compare la sauvegarde finale à une reprise depuis un épisode en cours. Les quatre empreintes finales à sept jours concordent également avec une exécution dans une copie séparée du SHA technique `22af17525c901b3408215feaab5fbf54c116a81e`. [Script](../../../tests/mp08-replay.mjs) · [Données 7 jours](EXPERIENCES-7J.json) · [Empreintes du SHA de référence](REFERENCE-MP07.json)

| Graine | Site et case | Faits moteur | Informations transmises | Compagnies réalisées | Aides réalisées | Contributions relationnelles | Réemplois d’effets appris | Reprise après (min) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 17 | lisiere (34, 32) | 6 957 | 2 | 2 | 1 | 38 | 412 | 176 |
| 1984 | lisiere (36, 35) | 6 777 | 1 | 12 | 2 | 81 | 406 | 121 |
| 91 | gue (49, 36) | 7 192 | 0 | 18 | 3 | 101 | 399 | 121 |
| 531 | lisiere (34, 32) | 7 045 | 1 | 10 | 2 | 54 | 411 | 146 |

« Contribution » désigne un facteur référencé pendant le calcul du candidat choisi dont la source est accessible à cet instant. Une décision peut mobiliser plusieurs facteurs. Les quantités varient naturellement selon les graines. Les expériences ne montrent aucun décès et ne démontrent pas la remobilisation d’une information reçue. Les résultats contrôlés de décès et d’expiration historique servent aux preuves techniques.

## Exemples navigables dans les données

- **Effet appris, graine 17.** Le résultat moteur nº 266 précède l’acquisition nº 268. L’effet enregistré par nº 268 entre dans le calcul du choix nº 426. La chaîne relie un effet réellement constaté à une intention ultérieure.
- **Relation cumulée, graine 1984.** La décision nº 325 utilise la relation dont la dernière transformation référencée est nº 224. Les acquis contributifs antérieurs nº 103 et nº 12 restent accessibles dans cet échantillon de l’expérience.
- **Stratégie, graine 531.** La décision nº 1378 mobilise l’acquis nº 983. La chaîne conserve deux références contributives, nº 12 et nº 598. Le moteur fournit une contribution au score, et le contrefactuel reste indéterminé.

Les exemples proviennent des blocs `proof` et `cumulative` des données enregistrées au moment des décisions. La conservation peut les rendre moins profonds à une date ultérieure. Les effets nouvellement estimés gardent une référence distincte vers l’estimation précédente. Une estimation remplacée constitue un antécédent, et le calcul établit séparément si elle a contribué.

## Données conservées à sept jours

| Graine | Faits MP08 | Octets patrimoine | Groupes | Liens vers source absente / liens directs vers des IDs | Octets simulation |
|---|---:|---:|---:|---:|---:|
| 17 | 1352 | 782 584 | 96 | 97/1783 | 711 141 |
| 1984 | 1466 | 866 215 | 96 | 80/1951 | 730 933 |
| 91 | 1600 | 956 317 | 96 | 189/2176 | 728 150 |
| 531 | 1407 | 826 178 | 96 | 76/1880 | 722 912 |

Les octets sont les tailles UTF-8 du JSON non compressé, hors stockage navigateur. Le rapport de trente jours sert à éprouver le plafond de conservation. Les temps de pas Node sont des mesures locales brutes qui excluent le rendu et l’écriture IndexedDB. La recette iPad doit recueillir la fluidité perçue et les cas d’influence effectivement compris. [Recette](RECETTE_IPAD.md)


## Épreuve de conservation à trente jours

Chaque partie a continué pendant 43 200 minutes simulées. Les comparaisons exactes avec MP07 et avec la reprise concordent pour les quatre graines. Les groupes atteignent la limite de 96. Le nombre de liens vers un fait éliminé mesure la perte de profondeur. Le journal signale cette indisponibilité lorsque le lien est demandé.

| Graine | Faits J30 | Octets patrimoine J30 | Pic quotidien d’octets | Liens vers source absente à J30 | p95 MP07 (ms/pas) | p95 MP08 (ms/pas) |
|---|---:|---:|---:|---:|---:|---:|
| 17 | 1600 | 942 835 | 949 990 | 366/2350 | 0,5793 | 1,7477 |
| 1984 | 1600 | 991 028 | 994 863 | 454/2376 | 0,4365 | 0,6423 |
| 91 | 1600 | 994 827 | 1 000 637 | 355/2433 | 0,4136 | 0,5785 |
| 531 | 1600 | 983 297 | 984 904 | 382/2459 | 0,4515 | 0,6748 |

[Mesures quotidiennes, variance et empreintes des sauvegardes](CONSERVATION-30J.json)
