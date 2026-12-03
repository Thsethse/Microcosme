# MP05-R01 · QT06 et non-régression

## Parcours et conditions

Banc MP04 réutilisé avec six fondateurs, même lieu, mêmes gestes et fenêtre CSS 1 180 × 820, tactile émulé, DPR 2, animations normales. Trois séries à froid par moteur. Chaque série inclut le modelage manuel, procédural et mixte, la naissance vérifiée, une fenêtre d’images à état fixe de 2,6 s et 3,3 s d’image avec simulation à ×1 puis ×4. À chaque vitesse, huit glissements et huit pincements injectés, sélection, suivi, sauvegarde et mutation contrôlée du champ en fin de ×4. Vérification du retour en pause et restauration à chaud et dans un contexte neuf. Le paquet isolé a aussi démarré sous Chromium et WebKit aux chemins de publication prévus. [Banc de mesures][banc] · [Protocole QT06 §8][qt]

Localement, Debian 13, Linux 6.18.64 x86-64, Xeon Platinum 8573C, quota 2 vCPU/8 Gio, Node 24.22.3 et Playwright 1.62.1. Chromium 151.0.7922.34 et WebKit 26.5 en mode headless. Première CI sur Linux 7.0.0-1020-azure x86-64, AMD EPYC 7763, 4 vCPU, Node 22.23.5 et mêmes versions des navigateurs. Les mesures de lancement et de simulation intégrée ci-dessous sont celles de la première itération `4e06552e815153c08bbaf151e0c33b346d6b2f12`, avec `fb6225869d8aaba7d9d682ec712977b3e7cddbe8` pour la référence MP04. L’artefact de la PR contient la réexécution à la tête de livraison. [Première exécution Actions][ci] · [Checks de livraison][checks]

## Mesures isolées et intégrées

Chaque cellule donne la médiane des intervalles d’image entre séries, la plage de leurs P95, puis le plus grand intervalle observé, en millisecondes. Les fenêtres sont identiques en temps réel. Une heure logique MP04 et une minute logique MP05 représentent des quantités de simulation différentes.

| Banc | État fixe | Intégré ×1 | Intégré ×4 | Nombre d’intervalles par série, selon la fenêtre |
| --- | --- | --- | --- | --- |
| MP04 Chromium local | 16,7 / 16,7–16,8 / 33,4 | 16,7 / 16,8 / 33,4 | 16,7 / 16,7 / 100 | 156–157 / 196–201 / 197–203 |
| MP05 Chromium local | 16,7 / 16,7–16,8 / 50,1 | 16,7 / 16,7–16,8 / 33,4 | 16,7 / 16,7–16,8 / 66,7 | 154–157 / 199–201 / 197–202 |
| MP04 WebKit local | 73 / 87–127 / 143 | 74 / 162–230 / 243 | 94 / 186–210 / 270 | 29–34 / 30–43 / 31–32 |
| MP05 Chromium CI initiale | 16,7 / 16,7–16,8 / 16,8 | 16,7 / 16,7 / 16,8 | 16,7 / 16,7–16,8 / 16,8 | 156 / 203 / 202 |
| MP05 WebKit CI initiale | 104 / 111–114 / 130 | 99 / 174–227 / 287 | 82 / 210–213 / 218 | 23–24 / 29–32 / 30 |

Chromium local présente des intervalles d’image du même ordre que la référence MP04, avec quelques pics. Le pas MP05 à ×1 a une médiane de 0,2 ms, un P95 de 3,5–5,9 ms sur 6 mesures par série. À ×4, médiane 0,2 ms, P95 1,4–1,6 ms et maximum 2,6 ms sur 27 mesures par série. Les valeurs du pas MP04 sont de 0,9–2,1 ms en médiane et 10,1–13,3 ms en P95 à ×1, puis 0,4 ms et 5–7,5 ms à ×4. [Banc][banc]

WebKit CI mesure un pas médian de 0–1 ms à ×1, P95 6–12 ms sur 19 mesures par série. À ×4, la médiane est sous la granularité de la mesure et le P95 est de 2 ms sur 54–56 pas par série, maximum 11 ms. Les intervalles d’image plus longs que les pas signalent une charge de présentation sous WebKit Linux. La référence MP04 sur la VM locale présente aussi des pics à 230 ms de P95 à ×1 et 210 ms à ×4. Les deux hôtes diffèrent, ce qui empêche d’attribuer l’écart de ces prélèvements au moteur MP05 seul. Les P95 historiques acceptés pour MP04-R02 sont 116–123 ms, avec des conditions distinctes. Les réserves MP04 sont conservées, y compris ergonomie 1/3, R09 physique non testé, métadonnées et QT06 physique non attestés. [Réserves MP04][mp04]

Les P95 glisser/pincer toutes vitesses sont de 7,6–15,7 ms en Chromium local et de 27–129 ms en WebKit CI. En Chromium local, le modelage manuel prend 37,8–43,1 ms sur trois mesures, le procédural présente des médianes de 34,3–44,1 ms, et la retouche mixte va de 36,9 à 284,7 ms. La naissance avec vérification visuelle prend 341–405 ms. La validation/écriture des instantanés initiaux présente une médiane de 24–30,1 ms et un P95 de 32,2–47,1 ms. Les restaurations à froid durent 27,3–45,9 ms et les restaurations à chaud 34,8–36,4 ms. L’inspection froide dure 5,3–22,3 ms, la chaude 0,5–0,6 ms, hors temps du geste. Les relevés bruts Actions détaillent ces sous-parcours pour les deux moteurs. [Banc][banc] · [Données Actions][checks]

## Ressources, sauvegardes et limites

Après gestes, le banc relève 38 assets, 117 objets de forêt, 2 caches de terrain (5 925 888 octets), 556 032 octets de bitmaps d’illustration et 18 dessins adultes (1 296 407 octets de SVG sérialisés). Le DOM mesuré passe de 1 752 nœuds MP04 à 1 757 en MP05. En Chromium local, le tas approximatif MP05 va de 10,1 à 13,4 Mo entre les séries et varie avec le ramasse-miettes. Le tas WebKit, les allocations GPU et la latence tactile physique sont indisponibles. L’instantané passe de 64 218 octets juste après le parcours intégré Chromium à 611 793 octets dans le rejeu nominal au jour 7. [Rejeu][replay] · [Banc][banc]

Le contrôle de charge avec l’état autonome au jour 7 (611 793 octets) utilise la révision `d71d31e8523d26058eb089f01701b5e8c62faef7` sur la VM locale. Il restaure à froid, effectue trois gestes, changements de suivi et sauvegardes à ×4, puis trois allers-retours entre le monde et le menu de pause. Les deux moteurs gardent 391 nœuds DOM et 16 dessins avant et après les allers-retours. Les valeurs sont en millisecondes. [Banc de charge][banc]

| Moteur | Reprise à froid | Intervalles image médiane / P95 / max (n) | Pas médiane / P95 / max (n) | Sérialisation médiane / P95 (n) | Validation/écriture médiane / P95 (n) |
| --- | ---: | --- | --- | --- | --- |
| Chromium Linux | 59,2 | 16,7 / 16,7 / 66,7 (302) | 0,4 / 1,6 / 3,8 (41) | 3,4 / 3,6 (5) | 33,7 / 59,9 (5) |
| WebKit Linux | 58 | 99 / 158 / 284 (60) | 1 / 5 / 17 (38) | 16 / 103 (5) | 85 / 182 (5) |

Les suites existantes et MP05 passent en Node et dans les deux moteurs Linux automatisés. Les archives publiées MP04-R01/R02, soit 633 fichiers, conservent leurs blobs. Les essais de fermeture couvrent le masquage simulé, la restauration sans rattrapage, un second onglet et un échec d’écriture. Le verrouillage physique, les gestes réels, la chauffe et Safari iPad restent non attestés. [Suite navigateur][browser] · [Recette physique](RECETTE_IPAD.md)

[banc]: ../../../tests/mp04-measures.cjs
[qt]: https://github.com/Thsethse/Microcosme/blob/fb6225869d8aaba7d9d682ec712977b3e7cddbe8/docs/game-design/PRODUCTION_MP01-R01_RAPPORT.md#8-qt06--performance-et-compatibilité-ipad
[ci]: https://github.com/Thsethse/Microcosme/actions/runs/47227631077
[checks]: https://github.com/Thsethse/Microcosme/pull/102/checks
[mp04]: https://github.com/Thsethse/Microcosme/blob/6e20c8081722e9a7c01320fc1e27cf72dea9cbc2/docs/game-design/PRODUCTION_MP04_CLOTURE_DEFINITIVE.md
[replay]: SIMULATIONS.md
[browser]: ../../../tests/browser.cjs
