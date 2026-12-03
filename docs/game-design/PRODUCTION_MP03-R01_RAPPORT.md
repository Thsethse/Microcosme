# MP03-R01 — Rapport de livraison du socle jouable

La preview ouvre directement la Forêt des Sources. La partie commence en pause avec six adultes expérimentaux répartis entre la lisière et le gué. Les identités, apparences, états, positions, ressources et relations sont rattachés au même instantané de partie. La recette physique sur l’iPad du porteur reste à exécuter.

## Révision et continuité

- La référence `46959f70cc35d35ca658abb5059d168d2d39a9f5` correspond au `main` distant et au parent de développement. La [PR documentaire #98](https://github.com/Thsethse/Microcosme/pull/98) a cette même base et son head `5aabe0e3284e29938a6a55b17b3d728fa7bfd71b` ajoute les trois documents MP03. La mission reçue autorise le développement prévu dans leur contrat. Les arbitrages documentaires sont conservés.
- Écart matériel de disponibilité sur la base de code. Les modules canoniques BIO-SOCLE v2, GÉN et le cache POP étaient présents dans les révisions citées mais absents aux chemins normatifs sur `main`. Les 49 fichiers requis ont été repris à l’identique depuis [BIO-SOCLE-04 R01](https://github.com/Thsethse/Microcosme/commit/9e8b0ba45913f2c99a0c5a3676c3b01ddc939891). Les dépendances déjà présentes correspondent octet pour octet. La reprise n’a nécessité ni remplacement de prototype ni arbitrage D01.
- Les preuves de jeu et de mesure sont rattachées au [commit de raccordement](https://github.com/Thsethse/Microcosme/commit/d964009a0486346ec7e1e6d1f12d63dc5bbb5914). La PR livre ce code avec le présent rapport.
- [Preview Cloud authentifiée](https://1ddd28bbf68481918f0f0bdf796a6e74--3000--preview.chatgpt.site/preview/mp03-r01/). La route a été vérifiée sur le service Cloud. L’accès extérieur sans session est soumis à l’authentification du portail.

## Composants et adaptations

| Lot | Réemploi et raccordement |
| --- | --- |
| L01 | Terrain et atlas Île V3, secteur 48 × 30 et décor V4. Les deux lieux préparés partagent les coordonnées `space/x/y`. Le terrain et les obstacles nommés définissent le passage. Maisons de repos et champs du village utilisent les tuiles existantes. Les ressources ont leur propre stock et les décorations n’en fournissent pas. |
| L02 | Lecteur et composeur `adult-resident` v2, migration explicite des deux témoins manuels H/F, génération de deux adultes et deux cas mixtes avec choix de coiffure attesté dans `history`. Le profil garde lieu et matière expérimentale. Le moteur accède à l’ID canonique par un accesseur et à la position géographique via un index calculé. |
| L03 | Composition et profondeur Canvas V4, tuiles de champ et maison du village, caméra et interpolation issues de V3. Les pions et vignettes sont rasterisés depuis le composeur adulte et les portraits utilisent le cache POP. Le zoom conserve le même pion canonique. Les références SVG des instances sont isolées. |
| L04 | Cognition et besoins du village v0.9. Le moteur observe et décide pour tous les habitants avant les effets, puis exécute dans un ordre stable à priorité tournante. L’exécution vérifie le passage et le stock au moment de les utiliser. La recherche de chemin dérive du parcours en largeur V3 sur la connaissance de l’acteur. Le hasard I1 est conservé dans la sauvegarde. La commande de retrait et les effets des habitants passent par ce moteur. |
| L05 | Inspection du même ID depuis la carte ou la liste. La fiche montre la position et l’origine, la faim, l’énergie, la réserve et la raison fournie par la cognition. La consultation ne change ni l’état ni le hasard. |
| L06 | Enveloppe indépendante des formats historiques, validée avant adoption. IndexedDB publie atomiquement la copie courante et la précédente. Web Locks coordonne les onglets et la révision du stockage protège aussi contre une écriture obsolète. La reprise restaure l’état sans progression et reste en pause. L’export crée une copie portable et l’import exige une confirmation avant remplacement. Les clés des prototypes et les archives Atelier H/F restent indépendantes. |

Les deux matières expérimentales sont des données de profil persistantes. Les réserves historiques MP02, les usages des lecteurs historiques et les engagements GD04/GD05 restent applicables. Le chemin de confirmation de la future genèse, le premier souffle, le générateur du monde, les effets de matière, les nouveaux besoins et l’approfondissement M1–M6 sont hors de la tranche. L’expérimentation manuelle et mixte réutilise les témoins et les choix du catalogue. La conversion générale de fichiers Atelier dans la future interface de création est hors de ce parcours.

## V01–V08

Les scénarios automatisés intégrés partagent les sources [Node](../../tests/mp03.test.js), [Chromium/WebKit](../../tests/mp03-browser.cjs) et [mesures](../../tests/mp03-measures.cjs). Les résultats ci-dessous concernent la révision de jeu décrite dans la PR. Les épreuves historiques gardent leur portée et leurs révisions d’origine.

| Preuve | Scénario, environnement et résultat | Limite |
| --- | --- | --- |
| V01 · Q01 | **Réussi — Node/Linux.** Six adultes à nom et graine identiques gardent six ID distincts après reprise. Une identité dupliquée est refusée. | Fixture technique de collision volontaire. Le parcours de genèse complet relève de MP04. |
| V02 · Q01 | **Réussi — Node et Chromium/WebKit Linux.** Les six sélections tactiles ouvrent la fiche du même ID aux bonnes coordonnées. Le portrait, le pion et la vignette lisent le même canon. Les instances SVG ont des références distinctes. La cicatrice témoin est conservée à l’échelle pion et portrait. | L’appréciation de la lisibilité et des occlusions sur tablette est réservée à la recette. |
| V03 · Q04 | **Réussi — Node et Chromium/WebKit Linux.** Deux lieux praticables et différenciés, obstacle d’eau et obstacle nommé, décor non exploitable. Le banc de trajet franchit la rivière par le gué. Les positions des habitants libres restent franchissables avec des déplacements d’au plus une case par pas. La carte et l’inspection suivent les coordonnées logiques. | Le banc du gué fournit une carte connue au solveur pour tester le passage. Il n’atteste aucune trajectoire spontanée particulière. |
| V04 · Q04 | **Réussi — Node et Chromium/WebKit Linux.** Retrait du stock du champ, variation mesurée des pixels, mémoire distante inchangée, acquisition locale et persistance. La dernière portion est gagnée par une seule tentative parmi deux intentions simultanées. Les résultats distinguent effet et refus. | Le stock à une portion et les positions de concurrence sont une fixture technique. |
| V05 · Q05 | **Réussi — Node et Chromium/WebKit Linux.** Aller-retour complet après progression et mutation, six mêmes ID et positions, provenance, matière et état conservés. Comparaison exacte après restauration et rejeu à entrées égales. Rechargement et import de copie ouvrent en pause. | La reprise physique après verrouillage de l’iPad reste à éprouver. |
| V06 · Q05 | **Réussi — Node et Chromium/WebKit Linux.** Version et références invalides refusées. Quota injecté et révision périmée sans écrasement. Second onglet en lecture seule. La corruption injectée préserve l’original et ouvre le secours. Les clés historiques testées restent intactes. Les suites Atelier et POP couvrent la lecture H/F et les latences historiques. | La panne de quota est injectée. La persistance navigateur reste soumise au stockage de l’appareil. |
| V07 · Q06 | Voir les mesures isolées et intégrées ci-dessous. | Gestes et environnement Linux simulés. Les mesures physiques sont non attestées. |
| V08 · Q07 | Suites Node et Playwright du dépôt, tests historiques et GitHub Actions détaillés ci-dessous. | **Non attesté — recette physique Safari iPad du porteur.** |

### Conditions autonomes E01

Quatre exécutions libres ont gardé les six adultes et les mêmes règles. Les interventions éventuelles ont uniquement retiré le champ, après 4 ou 12 pas. Le tableau compte les couples habitant–case distincts atteints en mouvement en 36 pas et l’égalité exacte avec un rejeu du même instantané.

| État RNG initial | Retrait après N pas | Habitants en mouvement | Couples habitant–case | Rejeu |
| ---: | ---: | ---: | ---: | --- |
| 1285632037 | 4 | 6 | 192 | Identique |
| 13579 | 4 | 6 | 194 | Identique |
| 4299461 | 12 | 6 | 200 | Identique |
| 51957 | Aucun | 6 | 194 | Identique |

Des activités d’exploration, de récolte, de repas et de repos ont été observées dans les quatre conditions. Leur présence et les différences de positions s’appliquent à ces exécutions. Le relevé couvre seulement les déplacements et activités observés.

## V07 · Mesures QT06 §8

**Réussi pour le banc Linux.** Chromium 151.0.7922.34 et WebKit 26.5 en mode headless, Playwright 1.62.1, Linux x86-64, Node 24.22.3, VM AMD EPYC 9V74 avec 3 CPU disponibles. Fenêtre CSS 1 180 × 820, DPR 2, orientation paysage, mouvement réduit désactivé. L’état de charge et la température physique sont indisponibles dans cette VM. La recette tactile sur iPad est une preuve distincte.

Le [banc](../../tests/mp03-measures.cjs) réutilise le même instantané de six adultes, le même territoire et la même séquence de commandes de carte, sélection, suivi, retrait et sauvegarde pour les essais intégrés. Les habitants décident librement. Pour reproduire le banc depuis un serveur statique lancé à la racine, exécuter `node tests/mp03-measures.cjs http://127.0.0.1:3000`. L’ouverture de contextes distincts fournit les mesures à froid. Le rechargement du même contexte fournit les mesures à chaud.

Les cellules donnent médiane / P95 / maximum / effectif, en millisecondes. Une valeur de 0 indique une durée sous la résolution observée de l’horloge.

| Coût isolé ou de démarrage | Chromium | WebKit |
| --- | ---: | ---: |
| Création du groupe à froid | 30,4 / 48,8 / 48,8 / 3 | 62 / 85 / 85 / 3 |
| Premier affichage d’une partie neuve | 338,2 / 422,4 / 422,4 / 3 | 1490 / 1891 / 1891 / 3 |
| Ouverture, lecture et validation à froid | 7,9 / 12,1 / 12,1 / 2 | 9 / 12 / 12 / 2 |
| Premier affichage après lecture à froid | 302,1 / 362,3 / 362,3 / 2 | 1557 / 1639 / 1639 / 2 |
| Ouverture, lecture et validation à chaud | 18,4 / 19,7 / 19,7 / 2 | 9 / 19 / 19 / 2 |
| Premier affichage après lecture à chaud | 205,3 / 371,7 / 371,7 / 2 | 353 / 426 / 426 / 2 |
| Création manuelle par témoin v2 | 0,1 / 0,3 / 0,5 / 24 | 0 / 1 / 1 / 24 |
| Génération individuelle | 2 / 2,5 / 4,8 / 24 | 3 / 9 / 12 / 24 |
| Génération suivie d’un choix | 2,1 / 2,7 / 4,7 / 24 | 3 / 4 / 7 / 24 |
| Pion SVG froid | 6,9 / 18,3 / 18,3 / 6 | 10 / 39 / 39 / 6 |
| Fiche SVG froide | 6,6 / 17,2 / 17,2 / 6 | 11 / 19 / 19 / 6 |
| Vignette SVG froide | 6,7 / 16,7 / 16,7 / 6 | 10 / 22 / 22 / 6 |
| Pion SVG chaud | 0,4 / 0,9 / 1,4 / 66 | 1 / 2 / 3 / 66 |
| Fiche SVG chaude | 0,3 / 0,9 / 1 / 66 | 1 / 2 / 2 / 66 |
| Vignette SVG chaude | 0,3 / 0,9 / 2,2 / 66 | 1 / 2 / 11 / 66 |
| Intervalles d’image en présentation seule | 16,7 / 16,7 / 16,8 / 115 | 56 / 73 / 82 / 33 |
| Recherche de chemin au gué | 0,1 / 0,3 / 0,3 / 12 | 0 / 1 / 1 / 12 |
| Pas et arbitrage à six, traces comprises | 1,4 / 4,8 / 4,8 / 12 | 3 / 6 / 6 / 12 |
| Sérialisation isolée | 0,3 / 0,7 / 0,7 / 12 | 1 / 1 / 1 / 12 |
| Validation et restauration isolées | 0,6 / 1 / 1 / 12 | 1 / 2 / 2 / 12 |

### Parcours intégré

Une fenêtre d’environ 4,9 s par ligne. Le temps de réponse au geste est le délai avant la prochaine image après injection d’un déplacement suivi d’un pincement. Les intervalles d’image proviennent de `requestAnimationFrame` et les tailles de la sauvegarde sont des octets UTF-8.

| Moteur | Cache | Vitesse | Intervalles d’image | Geste → image | Pas de simulation | Ouverture de fiche | Sérialisation | Validation et écriture | Octets |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Chromium | froid | ×1 | 16,7 / 16,7 / 16,8 / 297 | 4 / 5,1 / 5,1 / 3 | 1,5 / 6,6 / 6,6 / 8 | 7,7 / 12,1 / 12,1 / 5 | 0,3 / 0,8 / 0,8 / 4 | 15,5 / 18,7 / 18,7 / 4 | 45 038 |
| Chromium | froid | ×4 | 16,7 / 16,8 / 16,8 / 299 | 5 / 7,8 / 7,8 / 3 | 1,5 / 3,8 / 6,4 / 33 | 7,1 / 10,9 / 10,9 / 5 | 0,6 / 0,7 / 0,7 / 7 | 4,6 / 16 / 16 / 7 | 89 676 |
| Chromium | chaud | ×1 | 16,7 / 16,73 / 16,8 / 296 | 6,9 / 8,6 / 8,6 / 3 | 1,2 / 6,4 / 6,4 / 8 | 7,3 / 14,5 / 14,5 / 5 | 0,3 / 0,4 / 0,4 / 4 | 14 / 19,4 / 19,4 / 4 | 45 038 |
| Chromium | chaud | ×4 | 16,7 / 16,8 / 16,8 / 299 | 9,3 / 9,8 / 9,8 / 3 | 1,5 / 4 / 8,7 / 33 | 8,8 / 12,3 / 12,3 / 5 | 0,5 / 0,9 / 0,9 / 7 | 4,5 / 33 / 33 / 7 | 89 676 |
| WebKit | froid | ×1 | 39 / 81 / 164 / 109 | 61 / 76 / 76 / 3 | 3 / 19 / 19 / 8 | 11 / 32 / 32 / 5 | 1 / 1 / 1 / 4 | 23 / 42 / 42 / 4 | 46 134 |
| WebKit | froid | ×4 | 34 / 84 / 181 / 126 | 35 / 41 / 41 / 3 | 2 / 7 / 8 / 28 | 16 / 24 / 24 / 5 | 1 / 1 / 1 / 6 | 13 / 43 / 43 / 6 | 81 645 |
| WebKit | chaud | ×1 | 37 / 90 / 182 / 110 | 50 / 95 / 95 / 3 | 5 / 21 / 21 / 7 | 7 / 47 / 47 / 5 | 1 / 5 / 5 / 3 | 16 / 26 / 26 / 3 | 44 070 |
| WebKit | chaud | ×4 | 30 / 81 / 156 / 135 | 25 / 41 / 41 / 3 | 2 / 8 / 9 / 30 | 10 / 43 / 43 / 5 | 1 / 5 / 5 / 6 | 16 / 39 / 39 / 6 | 85 897 |

En fin de parcours, chaque moteur compte 38 ressources graphiques, 117 objets de décor ou d’atlas, 222 nœuds DOM et 15 dessins en cache, sans éviction. Les SVG en cache totalisent environ 0,96 Mo sérialisé. Les bitmaps de terrain et d’illustration représentent environ 5,93 et 0,56 Mo bruts. Le tas indicatif Chromium est compris entre 11,2 et 16,1 Mo. WebKit ne fournit pas cette mesure. Les allocations natives et GPU sont indisponibles.

Les maxima intégrés atteignent 16,8 ms dans Chromium et 182 ms dans WebKit. Le sous-parcours WebKit en présentation seule donne déjà un P95 de 73 ms, avec état fixe. Le banc isole aussi le pas de simulation, les ouvertures de fiche et le stockage. L’attribution des pics individuels reste indéterminée. Les fenêtres sont courtes et le relevé ne fixe aucun seuil de fluidité.

## V08 · Non-régression et GitHub Actions

- **39/39 tests** dans la suite Node du dépôt. Le parcours Playwright de non-régression du village et celui de MP03 passent sur Chromium et WebKit Linux.
- **32/32 tests** historiques Atelier/GÉN/POP sur [BIO-SOCLE-04 R01](https://github.com/Thsethse/Microcosme/commit/9e8b0ba45913f2c99a0c5a3676c3b01ddc939891). **32/32 tests** historiques I1/V1 sur [la révision des suites du laboratoire](https://github.com/Thsethse/Microcosme/commit/6863d77338e59fc6e8a1272bfd77a0dfb5c582e5).
- **6/6 tests** historiques Node V4 et parcours V4 Chromium/WebKit réussis contre les fichiers de la branche MP03, en reprenant [les épreuves V4](https://github.com/Thsethse/Microcosme/tree/9253386f123561b0db3a73c8262a7d0fd8ec1ad8/tests).
- La référence `main` a passé [le workflow #344](https://github.com/Thsethse/Microcosme/actions/runs/46977640150). Le contrôle de la révision livrée est rattaché à la PR de développement. [Exécutions de la branche](https://github.com/Thsethse/Microcosme/actions?query=branch%3Adev%2Fmp03-r01-socle-jouable)
- Le parcours physique sur l’iPad du porteur est **non attesté**. Le contrôle automatisé de masquage injecte l’événement de visibilité. Le verrouillage et les gestes physiques relèvent de la recette ci-dessous.

## Recette Safari iPad réservée au porteur

Consigner le modèle de l’iPad, iPadOS et Safari, la date, les orientations, la résolution CSS et le DPR, la charge et l’état thermique observable, le réglage de réduction des animations, le cache froid ou chaud et le nombre d’essais. Ouvrir la preview avec le compte de la mission. Répéter à froid et à chaud en portrait et paysage.

1. Vérifier l’affichage de la Forêt des Sources et les vues Lisière et Gué.
2. Repérer six habitants. Sélectionner chacun dans la liste et depuis la carte lorsque visible.
3. Vérifier le nom, l’apparence, l’origine, la position et l’état de la fiche. Suivre un habitant et consulter sa raison en cours d’activité.
4. Reprendre à vitesse ×1, passer à ×4, puis mettre en pause. Déplacer la carte et pincer pour zoomer aux deux vitesses. Observer la fluidité et la réponse aux gestes.
5. Ouvrir « Voir le champ ». Consigner le stock, retirer le champ et vérifier la disparition du motif et l’indication de retrait.
6. Sauvegarder. Consigner les noms, positions, date et stock. Quitter ou fermer Safari, puis rouvrir le lien. Vérifier les mêmes habitants, positions et ressources en pause, sans progression hors ligne.
7. Reprendre puis masquer Safari ou verrouiller l’iPad. Rouvrir et vérifier l’absence de rattrapage et de doublons. Ouvrir une seconde fois le lien dans un autre onglet et vérifier le signalement de lecture seule.
8. Consigner les échecs et les temps ou mesures accessibles. Les étapes non exécutées restent non attestées.

La recette et l’autorisation du porteur restent distinctes de la validation automatisée.
