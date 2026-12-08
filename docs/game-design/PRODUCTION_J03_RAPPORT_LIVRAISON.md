# J03.05 — Guider les habitants

Base technique `249d271c49c66ac723f12e18d13081fa50684f10`. Base documentaire `faa3d7f3fbdcf7bf59cb7475d6b38d0f10462ada` sur `docs/j03`. La PR de réalisation donne le SHA livré, les exécutions CI et PPLE-02, et le lien de la preview dont `version.json` atteste ce même SHA.

Les dix documents demandés ont été vérifiés à leur révision de référence. Les documents normatifs sont repris par fichier, avec les références directes J01 et REV-01. Les 24 arbitrages adoptés gouvernent les exigences ci-dessous.

## Exigences

| Exigence | Réalisation | Vérification |
|---|---|---|
| E01 · territoire | Six fondateurs BIO-SOCLE. Tirage reproductible de deux sources, deux arbustes et deux arbres sur le territoire J01. Tous les sols praticables sont reliés. Un point d’eau et un arbuste doivent se trouver à portée d’ouverture, avec une réserve initiale suffisante et un chemin compatible avec les besoins. Le rayon de contrôle est fixé à 16 pas et le rejet à 24 essais. Le jeu révèle les ressources par la perception. Un tronc occulte une ligne de vue tout en restant visible à son extrémité depuis une case voisine. | T01, T08 |
| E02 · individualité | Sept familles, cinq dispositions MP07 conservées, réceptivité générée indépendamment de la foi. La peur et le courage sont restitués selon les besoins et le trajet. Le registre local sépare propriétés observées, expériences, informations reçues et confirmation. Le savoir-faire exige une action terminée et conserve son fait d’origine. | T02 |
| E03 · décision | Horloge commune sur 1 440 minutes. Jour de 06 h à 20 h. L’anticipation part de 18 h et avance jusqu’à une heure selon la prudence. Le seuil vital J03 est de 25. Le sommeil volontaire dure jusqu’au jour ou au réveil vital. Le repos de secours fonctionne en journée. La nuit, un trajet ordinaire reste dans les trois pas connus autour du point de début de nuit ou du lieu de sommeil rejoint. Les candidats et l’anticipation de trajet sont calculés à partir du terrain connu par l’habitant. | T03, T08 |
| E04 · repos émergent | La première entrée effective en sommeil volontaire crée `repos:<case>`. La surface naturelle donne 12 points d’énergie par heure, plus 2 en clairière ou en sol boisé, plus 2 près d’un arbre orthogonal. Le lieu persiste sans occupant, peut être partagé et s’apprend par usage, perception ou transmission. Récupération et réception du lieu s’activent séparément avec un maintien libérable. | T04 |
| E05 · interventions | Balise acquise et activée manuellement, rêve en attente individuelle et signe local ponctuel. Réception reproductible suivant l’habitant et le contexte, un essai par activation d’une balise et par témoin. Une indication reçue informe et contribue au score d’un candidat dans la limite de 10 points. Le suivi, le report, le refus et la découverte disposent de faits causaux. | T05, T06, T08 |
| E06 · économie et causalité | Le même registre J02 gère travail à la minute, crédit à la frontière quotidienne, allocations, maintien et réservations temporaires. Foi et prières reprennent leurs règles J02. Une confirmation issue d’une indication effectivement suivie ou cinq points d’énergie additionnelle constatés sur un sommeil peuvent créditer +1 puissance et +2 foi. Les clés des preuves et leurs références survivent à la compaction. | T01, T06, T07 |
| E07 · transmission | Une rencontre et une conversation MP07 effectives peuvent transmettre une propriété attestée. Le destinataire garde la provenance et peut vérifier la propriété lui-même. La transmission et la réception seules ne créditent aucune reconnaissance. | T02, T08 |
| E08 · interface et sauvegarde | Inspection des six objets initiaux et des lieux émergents, fiche individuelle, chronologie jour/nuit, coûts, progression, puissance et provenance. Caméra, suivi, portraits, pause de la fiche et x10 expérimental repris. Schéma `microcosme.j03`, trois emplacements distincts, confirmation d’écrasement et export/import avec validation et limite de 12 Mio. Les previews historiques restent référencées par leurs archives PPLE-02. | T07, T08 |

## Intégration et paramètres

- `preview/j03/` contient le profil de recette, les propriétés, les règles de repos, les interventions, leur validation et l’entrée J03. Le profil rassemble notamment les horaires, le seuil, les coûts, les durées, la qualité du terrain et le multiplicateur de régénération.
- `preview/j01/` apporte le générateur et l’interface de jeu. `preview/j02/` apporte le registre économique, le calcul du pool, les douze évolutions de ressources, les prières et les maintiens. Le réglage expérimental donne eau 10/20 par heure et fruits 20/40 par six heures. Les capacités et effets restent à 6/10 et 40/60 pour l’eau, 12/20 et 20/30 pour le fruit. Les arbres portent des propriétés sans stock.
- La chaîne MP08 → MP07 → MP05 et l’horloge du runtime MP06 continuent à déterminer autorités, positions, décisions, conversations, consommations et faits. Les ajouts se branchent sur les perceptions, les candidats, le repos et les résultats de cette chaîne. Les écritures J03 se rejouent dans le même registre économique lors d’un import. La restauration vérifie les délais, les références, les stocks, les pouvoirs, les preuves et les réservations.
- Le seuil de 25 du contrat J03 s’applique dans son profil. Les générations précédentes gardent leurs propres seuils. Une correction commune au journal MP08 distingue les quantités physiologiques observées des identifiants de fait causaux.

## Recette automatisée

| Famille | Preuve |
|---|---|
| T01 | Génération et reproduction sur les douze graines, différenciation des six emplacements, accès aux arbres par une case praticable, rejet borné, douze évolutions, régénération naturelle et active. |
| T02 | Réceptivité stable, sept familles, découverte de bois sans intervention ni partage global. Une conversation transmet un fait et le destinataire le confirme sur place. |
| T03 | Sommeil nocturne, régulation réelle, réveil et choix vital dès le seuil. Contrôle du temps, des vitesses et de la pause dans les parcours navigateur. |
| T04 | Secours diurne sans émergence, deux dormeurs sur une même case et identifiant unique, effets indépendants, invalidation de support et libération unique. |
| T05 | Coût et acquisition de la balise, activation et retrait, réactivation, cible réelle, signe local, rêve pendant le sommeil et vers une balise, annulation, expiration et décès. |
| T06 | Concurrence dans le pool, crédit fractionnaire, libération, gain causé par un signe suivi d’une consommation qui confirme l’hydratation. Sur la graine 1 de cette fixture, la confirmation 38 déclenche la reconnaissance 40, après réception 4 et choix 26. Le bénéfice est encore vérifiable après compaction et rechargement. |
| T07 | État strictement identique après reprise, y compris sommeil, rêve et projet partiel, puis après 80 minutes supplémentaires. Rejet d’un autre schéma et de modifications de lieu, échéance, allocation et sommeil. Trois emplacements, confirmation et transfert de fichier exercés sur navigateurs tactiles automatisés. |
| T08 | 24 trajectoires de 10 080 minutes, 6 survivants à 48 h et à J+7 dans chacune, 0 décès, relecture exacte des 24 sauvegardes. Rendu et commandes testés avec Chromium et WebKit sous le préfixe PPLE-02, parcours J03 en portrait et paysage. |

Exécution de la suite complète avec `npm test`, des parcours avec `npm run test:browser`, et des 18 tests PPLE avec `python3 -m unittest discover -s scripts/pple -p 'test_*.py'`. Les journaux du SHA livré sont liés depuis la PR. Le test T08 rejoue les trajectoires. La commande `node tests/j03-viability.mjs` restitue une ligne JSON par trajectoire avec minima, actes, faits et résultat de reprise.

### Trajectoires par graine

Le témoin est autonome. L’essai prépare un rêve sur le premier arbre et investit 20 dans sa balise au premier souffle. À la minute 1 440, il active la balise, lance un signe vers une source et investit 40 sur le premier lieu de repos apparu. À la minute 2 880, il active cette récupération. Les deux parcours partent des mêmes identités et du même territoire. Aucun besoin ou déplacement n’est modifié en cours de trajectoire.

Les cellules de résultats indiquent témoin / essai. Les réceptions et reconnaissances se réfèrent à l’essai. L’eau et la nourriture sont les minima des six personnes sur l’horizon de sept jours. Les relevés détaillent aussi les minima d’énergie et de santé, les refus et les reports. [Trajectoires](j03/TRAJECTOIRES.ndjson)

| Graine | Vivants 48 h / J+7 dans les deux parcours | Min. eau | Min. nourriture | Sommeils | Lieux | Découvertes | Transmissions | Réceptions / échecs | Reconnaissances |
|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 6 / 6 | 0,00 / 0,00 | 0,00 / 0,00 | 49 / 49 | 30 / 30 | 366 / 366 | 0 / 0 | 1 / 1 | 0 |
| 2 | 6 / 6 | 0,00 / 0,00 | 17,18 / 17,18 | 46 / 46 | 38 / 38 | 472 / 472 | 0 / 0 | 3 / 3 | 0 |
| 3 | 6 / 6 | 0,00 / 0,00 | 0,00 / 0,00 | 49 / 49 | 27 / 27 | 384 / 384 | 0 / 0 | 5 / 5 | 0 |
| 4 | 6 / 6 | 2,85 / 2,85 | 6,37 / 6,37 | 45 / 45 | 36 / 36 | 440 / 440 | 0 / 0 | 4 / 2 | 0 |
| 5 | 6 / 6 | 0,00 / 0,00 | 11,73 / 11,73 | 52 / 52 | 32 / 32 | 413 / 413 | 0 / 0 | 5 / 3 | 0 |
| 6 | 6 / 6 | 0,00 / 0,00 | 0,00 / 0,00 | 49 / 49 | 34 / 34 | 399 / 399 | 0 / 0 | 2 / 5 | 0 |
| 7 | 6 / 6 | 9,28 / 9,28 | 17,46 / 17,46 | 43 / 43 | 35 / 35 | 463 / 463 | 0 / 0 | 2 / 4 | 0 |
| 8 | 6 / 6 | 0,00 / 0,00 | 8,15 / 8,15 | 47 / 47 | 35 / 35 | 405 / 405 | 1 / 1 | 4 / 4 | 0 |
| 9 | 6 / 6 | 9,87 / 9,87 | 18,43 / 18,43 | 44 / 44 | 35 / 35 | 428 / 428 | 1 / 1 | 3 / 1 | 0 |
| 10 | 6 / 6 | 5,29 / 5,29 | 16,12 / 16,12 | 48 / 48 | 34 / 34 | 480 / 480 | 0 / 0 | 3 / 6 | 0 |
| 11 | 6 / 6 | 8,56 / 8,56 | 16,82 / 16,82 | 46 / 46 | 37 / 37 | 462 / 462 | 0 / 0 | 4 / 4 | 0 |
| 12 | 6 / 6 | 0,00 / 0,00 | 15,85 / 15,85 | 49 / 49 | 39 / 39 | 475 / 475 | 0 / 0 | 5 / 3 | 1 |

### Limites et réserves

L’exploration vitale anticipée et la priorité aux frontières proches du lieu de départ sont des choix d’implémentation. Le premier essai avait reproduit quatre décès par déshydratation. La correction cible les départs tardifs et la dispersion de la recherche. Les jauges d’eau ont encore atteint zéro sur certaines trajectoires et le minimum de santé est de 31,02. La survie mesurée vaut pour ces graines et cet horizon.

Les interventions totalisent 41 réceptions, 41 échecs d’interprétation, 41 refus et 7 reports. Quatre transmissions et une reconnaissance sont observées dans les trajectoires. La fixture causale vérifie séparément une découverte confirmée après un guidage. La recette couvre également la non-régression des prises de ressources et de la foi J02.

Les réglages restent expérimentaux et la limite de taille borne les sauvegardes, dont le registre de preuve croît avec les actions. Les imports exigent le schéma J03. La validation physique Safari iPad, y compris l’export/import sur appareil, relève du porteur. Les réserves MP05 R05/R08, QT06 et T02/WebKit, MP06 ergonomie, compréhension et décès près d’une ressource connue, MP07 R06, MP08 RC03/06/08, CR03–06, plaisir, fluidité, rétention et remobilisation restent ouvertes. Les recettes physiques simplifiées J01/J02 et leurs réserves restent acquises. La tension de survie J02 reste à démontrer. La personnalisation et la direction artistique restent différées. GD04 et GD05 gardent leur statut.

La recette R01–R12 se déroule sur la preview PPLE-02 que référence la PR. La PR reste ouverte en attente du retour du porteur sur Safari iPad.
