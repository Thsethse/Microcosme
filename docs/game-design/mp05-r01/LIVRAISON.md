# MP05-R01 · Rapport de livraison

- Branche `codex/mp05-r01`, PR 102 en brouillon. Base `main` vérifiée à `fb6225869d8aaba7d9d682ec712977b3e7cddbe8`. Révision normative `16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39`. Implémentation `d71d31e8523d26058eb089f01701b5e8c62faef7`. Le corps de PR et le manifeste identifient le SHA de livraison complet incluant les rapports. [PR][pr] · [Contrat maître][contrat]
- Vérifications de livraison dans la [matrice C01–C14](MATRICE.md), le [rapport E01](SIMULATIONS.md), le [rapport QT06](PERFORMANCE.md) et la [recette physique](RECETTE_IPAD.md). [GitHub Actions][actions]

## Correspondance technique

| Contrat | Raccordement |
| --- | --- |
| Genèse, identité, origine | L’incarnation MP04-R02 crée le premier souffle, les six traces, les six positions et les identités adult-resident v2. Le contrôleur du sanctuaire est partagé par les entrées de développement MP04 et MP05. |
| Temps et mouvement | Une minute simulée par pas. Le navigateur cadence le moteur à 500, 250 ou 125 ms à ×1, ×2 ou ×4. Une case MP04 représente cinq minutes de marche à pleine capacité. Le rayon de perception vaut trois cases à vol de grille, limité par les obstacles. La position autoritaire reste une case et l’interpolation visualise l’avancement entre cases. |
| Biologie | Quatre réserves distinctes, régulation par activité, privation fractionnée, dommage cumulé, récupération conditionnelle et décès irréversible. L’efficacité du déplacement diminue avec la capacité. Les durées de cueillette et de consommation suivent les propriétés de la ressource. |
| Écologie | Deux sources à flux, six arbustes renouvelables et repos possible sur terrain praticable. Emplacements décrits par le territoire. À capacité pleine, les arbustes produisent jusqu’à 24 fruits par jour. Ils plafonnent chacun à 8. Réservation avant débit, portion unique, effet au terme de la consommation. |
| Cognition | M2 limite l’observation aux cellules visibles. M3 interprète le besoin, l’observation, le souvenir et l’estimation d’effet. M4 applique les poids P01 et la stabilité avec priorité aux privations critiques. M5 réutilise la navigation MP02 et revalide l’accès au moment d’agir. M6 associe à des résultats directs les effets observés, les échecs temporaires et l’effort parcouru. |
| Concurrence et preuves | Les habitants décident sur le même état avant les mutations d’action. Les actions concurrentes passent par une seule autorité avec rotation sur les identités triées. La préservation du champ témoin inclut sa mutation et l’observation locale de cette mutation. |
| Persistance | Enveloppe MP05 versionnée autour de la sauvegarde MP04 validée et d’un instantané d’autonomie. Conservation des références, des positions, de l’action en cours, du hasard, des acquis, des portions, des réservations et des décès. L’IndexedDB MP05 réutilise le verrou, les transactions et la copie de secours MP04. Reprise en pause. |
| Observation | Indicateurs élémentaires sur l’inspection existante. Les facteurs d’une décision, la provenance et le résultat sont disponibles dans l’instantané. Les ressources et le cycle jour/nuit sont visibles sur la carte. |

## Décisions et limites

- Le pas horaire MP04 mêlait cadence de décision et déplacement. MP05 garde la grille et l’autorité spatiale, avec une échelle de marche séparée. Le calibrage initial de cinq minutes par case et les coordonnées des ressources sont des choix d’intégration. Les taux, durées et autres paramètres validés de P01 sont conservés sans ajustement d’équilibrage.
- Les conditions de repos correspondent au terrain praticable. Une portion interrompue reste portée jusqu’à consommation. Au décès, elle retourne au stock si l’habitant se trouve sur la case d’origine et que le plafond le permet. Sinon, elle devient une portion locale non renouvelable. Les matières de genèse et le champ témoin demeurent utilisables dans leur périmètre historique.
- L’import explicite d’une partie MP04 peuplée conserve son instantané historique et ses références. MP05 reprend sa position, son énergie et l’alimentation dérivée de la faim, initialise l’hydratation et la santé, et décide au premier pas. Les habituelles copies R01 restent accessibles. Une copie R02 peut être importée par JSON. Les magasins d’origine conservent leurs données.
- Les valeurs anciennes du registre récent peuvent expirer. Les jalons, les décès, les découvertes utiles, les effets appris et l’état des intentions sont conservés selon leur rôle. La validité du souvenir de disponibilité est conditionnée à la perception.
- Les 633 fichiers des previews publiées MP04-R01/R02 sont inchangés. Les adaptations communes portent sur les versions de développement. Safari iPad physique et l’appréciation ludique restent non attestés. Les réserves acceptées de MP04 demeurent et T02 reste ouvert. [Clôture MP04][mp04]

## Paquet de preview

L’artefact `microcosme-mp05-r01` contient l’archive autonome, `version.json` et `SHA256SUMS`. Le manifeste donne le SHA source, les références et l’empreinte de chaque fichier. Le point d’entrée est `index.html`. La recette accède à `preview/mp05-dev/` dans le dossier publié. Pour reconstruire le paquet à la révision exacte indiquée dans la PR, utiliser la commande ci-dessous. Le dossier de publication prévu après autorisation distincte est `preview/mp05-r01/`. [Actions][actions] · [Protocole permanent][protocole]

```sh
python3 scripts/package-mp04.py <sha-de-livraison> /tmp/mp05-package --edition mp05-r01
```

[pr]: https://github.com/Thsethse/Microcosme/pull/102
[contrat]: https://github.com/Thsethse/Microcosme/blob/16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39/docs/game-design/PRODUCTION_MP05_CONTRAT_MAITRE_R01.md
[actions]: https://github.com/Thsethse/Microcosme/pull/102/checks
[mp04]: https://github.com/Thsethse/Microcosme/blob/6e20c8081722e9a7c01320fc1e27cf72dea9cbc2/docs/game-design/PRODUCTION_MP04_CLOTURE_DEFINITIVE.md
[protocole]: https://github.com/Thsethse/Microcosme/blob/16f8cb63f4c4690b4edf8f811d42ebb9e3ebda39/docs/game-design/PROTOCOLE_DOCUMENTAIRE_PERMANENT.md
