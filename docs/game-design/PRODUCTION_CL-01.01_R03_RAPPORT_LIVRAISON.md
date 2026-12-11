# CL-01.01-R03 — Stabilisation technique du chantier des prières

La [PR #114](https://github.com/Thsethse/Microcosme/pull/114) indique le SHA livré, les résultats effectifs de la CI et de PPLE-02, l’URL complète de recette et l’empreinte publique. Le correctif prolonge exactement R02 à `03b001014944be0ec7f5620f6d62f1cfc83ce4d4`. Il applique le contrat validé à `30c8d742ac7ccf8d560c0e101c7a1880584e5ab3` et la mission à `fd2d78ce59a485de6c8edc661b5359ace293248c`.

| Exigence | Correction ou résultat | Preuve |
|---|---|---|
| C01 · O14/O11 | Les rafraîchissements susceptibles de déplacer ou de remplacer la cible attendent l’activation native ou l’annulation de l’appui. La simulation, l’affichage de l’heure et le rendu de la carte continuent. L’action sur une bulle périmée est écartée. | Comparaison R02/R03 avec appuis maintenus, clic natif unique et tests de gestes à ×1 et ×10. |
| C02 · O15 | La troncature signalée sur iPad n’a pas été reproduite dans les environnements de contrôle. Les mesures de transition et le diagnostic Safari physique sont fournis. | Parcours avec destination sur le canvas, saisie numérique, confirmation, retour, fermeture, redimensionnement et autres pouvoirs. |
| C03 | La logique de simulation, la génération, les ressources, les pouvoirs, le personnage, le flux et les bornes de zoom appartiennent à la même édition R02. Le JSON R02 conserve son schéma. L’archive PPLE de R03 isole ses emplacements selon la convention existante. | Comparaison d’instantanés complets, reprises avec pouvoirs actifs et suites historiques. |

## C01 · Cibles au relâchement

La reproduction sur R02 montre deux mécanismes distincts. Dans Chromium, une prière d’Aube apparaît au-dessus de celle d’Alix au cours d’un appui sur Alix. Le bouton d’Alix se déplace d’environ 53 px. Le `pointerup` tactile est livré au bouton d’Alix, puis le clic natif atteint le bouton d’Aube qui occupe désormais le point d’appui. La même erreur survient si la demande d’Alix disparaît à ce pas de simulation. Dans WebKit, quand un résumé d’inspection est reconstruit au cours d’un appui maintenu à la souris, le nœud initial est détaché et le clic du résumé se perd. Le toucher Chromium peut atteindre le nouveau résumé aux mêmes coordonnées.

Le correctif garde le panneau et la bulle en place le temps de l’appui. Le clic reste celui du navigateur. Une annulation ou une perte de capture rend le rafraîchissement disponible. Après un relâchement sans clic, une attente bornée à 350 ms débloque la mise à jour. La vérification de disponibilité de la prière lit l’état courant. Le journal peut toujours ouvrir les demandes closes. Les gestes de carte gardent leur capture et leur seuil de déplacement. Le défilement des prières peut annuler la pression. Le sélecteur natif garde sa valeur pendant les rafraîchissements périodiques. Aucun changement dans le code de l’horloge, l’ordre des pas, les règles de pause ni le rattrapage.

| Entrée et vitesse | Résumés ouverts (3 attendus) R02 → R03 | Prière visée, toujours disponible (1 attendue) | Action sur une demande périmée ou sa voisine (0 attendue) | Latence médiane min–max du clic R02 → R03 |
|---|---:|---|---|---|
| Toucher Chromium ×1 | 3 → 3 | Autre personne → bonne personne | 1 → 0 | 8 ms (4–8) → 4 ms (3–6) |
| Toucher Chromium ×10 | 3 → 3 | Autre personne → bonne personne | 1 → 0 | 86 ms (60–204) → 38 ms (37–75) |
| Souris maintenue WebKit ×1 | 0 → 3 | Aucune ouverture → bonne personne | 0 → 0 | Aucun clic sur cible → 2 ms (1–4) |
| Souris maintenue WebKit ×10 | 0 → 3 | Aucune ouverture → bonne personne | 0 → 0 | Aucun clic sur cible → 2 ms (1–58) |

La latence mesure le délai entre la date de l’événement natif et sa réception en phase de capture. Les tests comparent aussi les nœuds, positions et remplacements entre `pointerdown`, `pointerup` et `click`. Les appuis maintenus durent environ 640 ms à ×1 et 180 ms à ×10, hors latence d’exécution. Les appuis brefs et répétés des deux moteurs utilisent la saisie tactile Playwright. Chromium couvre également l’annulation du pointeur tactile. Environ 1,65 s d’exécution donnent 3 minutes simulées à ×1 dans les deux versions et 33 à 34 minutes à ×10. Le relevé inclut les intervalles d’image et les tâches longues disponibles. En WebKit, les plus grands intervalles d’image à ×10 atteignent 194 ms dans ce relevé R02 et 387 ms dans le relevé R03, sous charge variable. Ces mesures courtes n’établissent ni un gain de fluidité ni une cause de latence sur iPad. [Relevé des entrées, de la cadence et du viewport](cl-01/r03/MESURES.ndjson)

## C02 · Transition de la rencontre vers le monde

Le parcours de la recette physique R02 décrit la disparition des commandes hautes et la troncature de la barre basse. Tourner l’iPad rétablit l’affichage selon le porteur. Les essais mobiles automatisés observent les dimensions et la position du viewport visuel, le scroll, le focus, les commandes, la carte, le pied de jeu et le bitmap. La saisie au clavier de test place le focus dans les champs numériques. Le clavier virtuel, le viewport et la composition propres à Safari iPad nécessitent l’appareil physique. La cause d’O15 et sa résolution physique restent à établir. Ce périmètre a conduit à conserver le mécanisme de viewport de R02 et à livrer un diagnostic ciblé.

Les deux moteurs ont rejoué la rencontre déclenchée par la prière, le choix de destination, la réaction et le retour, aux deux vitesses. Sur les retours mesurés, le viewport reste à 820 × 1180 en portrait et à 1180 × 820 en paysage, à l’échelle 1 et sans défilement résiduel. Les commandes commencent à y = 12 px et le pied se termine environ 10,4 px au-dessus du bord. Le bitmap suit les dimensions visibles au facteur 2. R03 vérifie aussi le retour après chacun des autres pouvoirs, l’annulation de composition, un redimensionnement pendant le focus numérique, la reprise de l’heure et la création unique d’un signe.

## C03 · Sauvegarde et compatibilité

L’entrée de recette reste `preview/cl-01-r02/index.html`. La version de publication est `cl-01-prieres-r03`. L’entrée conserve la base `microcosme-cl-01-r02` et le schéma `microcosme.cl-01.prieres.r02`. Sur Pages, chaque archive PPLE a son propre préfixe de stockage. Pour reprendre ici une partie de l’archive R02, ouvrir R02 et exporter son JSON, puis l’importer dans R03 et, si souhaité, choisir un emplacement libre. Cette opération laisse l’emplacement source accessible dans R02. Le contrôle navigateur importe, sauvegarde dans un emplacement, recharge, exporte et compare l’état complet.

Six graines communes (1, 2, 3, 5, 8 et 12) ont été jouées jusqu’à J+2, chacune en autonomie et avec les mêmes commandes de signe, vision, don et exaltation dans les deux versions. Les 42 comparaisons d’instantanés complets donnent une égalité octet à octet et chaque reprise R02 dans R03 conserve cet état. Trois instantanés contiennent les quatre pouvoirs actifs simultanément. Les autres reprises guidées incluent les effets et résultats immédiats de réception, y compris les visions refusées. [Empreintes et commandes par graine](cl-01/r03/TRAJECTOIRES.ndjson)

`npm test` couvre les familles T01–T10, J01–J03 et R02. Les contrôles PPLE et `npm run test:browser` couvrent l’isolation des archives, les parcours historiques et le correctif à ×1 et ×10. La comparaison interversions est reproductible en passant au [banc de rejeu](../../tests/cl-01-r03-replay.mjs) le répertoire d’un checkout de R02 au SHA indiqué en tête du rapport.

## Recette Safari iPad par le porteur

1. **P01 · Interactions.** En ×10, ouvrir et fermer plusieurs fois la fiche d’un résident, une inspection et une prière encore disponible. Varier les appuis brefs et maintenus. Utiliser pause, reprise, vitesse et zoom. Faire défiler le flux et déplacer la carte. Vérifier la réaction unique et le temps qui continue entre les rencontres. Refaire à ×1 en cas d’écart.
2. **P02 · Retour carte.** En portrait puis en paysage, partir d’une prière, composer et confirmer un signe, lire la réaction puis revenir au monde. Répéter avec le canvas seul, puis avec saisie de la colonne et de la ligne. Essayer aussi Retour, Fermer, Vision, Don et Exaltation. Après chaque retour, vérifier toute la barre haute, tous les portraits, la carte interactive, le cadrage et la reprise.
3. **P03 · Acquis.** Vérifier les extrêmes de zoom, la silhouette vectorielle dans une rencontre, le flux et la pause. Pour vérifier une partie R02, exporter depuis son archive, importer dans R03 et comparer l’heure, les habitants et les interventions actives. Enregistrer et reprendre dans R03 si souhaité.

Si le défaut survient, relever l’orientation, la vitesse, le modèle et la version d’iPadOS, les étapes, l’usage du clavier et la position ou le zoom de la carte. Si possible, capturer l’écran avant de tourner l’appareil. Avec l’inspecteur Safari connecté, exécuter le [relevé de viewport](cl-01/r03/viewport.js) avant le parcours. Sur l’écran tronqué, lancer `clViewport.sample()` puis récupérer le relevé JSON avec `clViewport.stop()`. Le relevé n’enregistre pas les valeurs saisies.

O10–O12 restent en réserve. O13, concernant la pertinence des prières, reste différée. R07 (Vision) et R10 (Sauvegarde) demeurent non testés physiquement jusqu’au retour du porteur. Les réserves historiques et celles sur la viabilité durable au-delà de J+7 demeurent. La recette physique et la clôture du chantier appartiennent au porteur.
