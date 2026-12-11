# CL-01.01.05 — Le chantier des prières

## Références de livraison

- Base technique `3a29d6c2646d5a090dcef3bc633facccc11758d6`.
- Référentiel documentaire `docs/cl-01` à `9b48b7a4af41190fd0ca59a6eba4cbb840e4f574`.
- Contrat amendé `4cdb2e4b5814fae02cf6955a7ad509a08a6a7359`, blob `36ef3354636fe88523512f237aac7bae5a704f11`. Les 49 arbitrages et les six décisions résiduelles complètent le contrat.
- Branche `feat/cl-01-01-05-prieres`. La PR et ses contrôles portent le SHA candidat. La publication PPLE-02 utilise ce même SHA dans le manifeste public de la preview.

## Correspondance entre exigences et preuves

| Exigence | Réalisation | Vérification |
|---|---|---|
| E01 | Bulles portrait, nom et besoin, dialogue central avec le dessin du résident en pied et un extrait du terrain à sa position. Le dialogue suspend l’horloge commune. Les faits d’émission, la réception et la clôture du besoin ont des traces distinctes. | T01, T02 et parcours tactile. |
| E02 | Lueurs physiques avec direction locale. Chaque observateur a ses propres perceptions. La poursuite utilise les intentions ordinaires, le terrain connu et les priorités vitales. Une lueur peut être croisée, interprétée, ignorée ou suivie. | T03, parcours à deux témoins et tracés superposés, validation des positions, de la perception et des gels. |
| E03 | Repères confirmés du résident, huit directions, marche comptée à partir du repère. Les urgences et la nuit peuvent interrompre l’intention. | T02, T04, T09 et T10. |
| E04 | Trois jauges internes, borne effective, calcul entier du prix, dette biologique par don, consommation FIFO et restitution intégrale. | T05, T07 et T09. |
| E05 | L’exaltation de vitesse change la progression d’un pas. La réceptivité peut changer l’issue d’une tentative. La persévérance agit sur le choix et la poursuite d’une intention. Les trois modificateurs ont des échéances et ne se cumulent que sur des capacités distinctes. | T06, tests du passage moteur, de la tentative comparée et de la reprise. |
| E06 | Registre J02/J03 unique pour les réservations, projets, consommations et reconnaissances. Une réponse par prière et un identifiant de commande rejouable. La foi et les maîtrises sont persistantes. | T05–T10, portefeuille concurrent, commande répétée, preuve non répétée, règles de projets J03. |
| E07 | Les valeurs sont dans `preview/cl-01/parameters.mjs`, les réglages antérieurs de la simulation sont repris dans leur profil historique. | T01, T03–T08. |
| E08 | Schéma `microcosme.cl-01.prieres.v1`, base locale `microcosme-cl-01` et périmètre PPLE isolé. Le rejeu de l’audit reconstruit notamment gels, compteurs, foi, maîtrise et preuves. | T09, les 24 trajectoires et les parcours import/enregistrement/reprise sous préfixe PPLE. |
| E09 | Suites de non-régression, relevé comparatif et protocole Safari iPad ci-dessous. | Suites Node, PPLE, Chromium et WebKit. |
| E10 | Extension du parcours J03 par composition. Les six fondateurs, le cycle jour/nuit, les ressources, les balises, les rêves et la continuité personnelle gardent leurs règles historiques. | T10 et contrôles J01–J03. |

## Paramètres de recette

- **Prières.** Seuil de 45 pour un besoin, satisfaction à 70, délai de 360 minutes après la clôture. Les échecs réels et les urgences peuvent fonder une demande. La disponibilité est figée à l’émission à `max(2 h, foi / 10 h)`. La foi démarre à 80, entre 0 et 100. Réception à −1, 0 ou +1 et expérience attribuable à −1, 0 ou +2.
- **Signe.** Rayon initial de trois cases de Manhattan, premier marqueur au bord visible quand le terrain le permet. L’intervalle de base entre marqueurs est de six pas sur le chemin, raccourci à destination. Durée de 6 h. Prix `max(5, 2 × nombre de marqueurs)`. Les trois paliers ajoutent successivement 1 h, 5 points d’intelligibilité, puis une case d’espacement et une case de visibilité avec contrôle d’occlusion. Le palier intervient à la création du parcours.
- **Vision.** De 1 à 6 h de marche par pas de 1 h, 5 puissance/h et expiration absolue à 24 h. Les paliers ajoutent successivement 5 points d’intelligibilité, une préférence accrue pour le cap demandé lorsque plusieurs pas sont possibles, puis 2 h de portée et une réduction de 1 puissance/h.
- **Don.** Points entiers à partir de 1, jusqu’à la place libre dans la jauge et la puissance mobilisable. Coefficients 1, 0,9, 0,8 et 0,7. Le prix est arrondi au supérieur. Pour une jauge initialement à 45 ou moins, le registre reconnaît le premier point réellement utilisé. Un retrait avant utilisation rend le gel et le soulagement transitoire sans accorder de puissance.
- **Exaltation.** +10, +20 ou +30 % pendant 1 à 6 h. Prix `2 × tranches de 10 % × heures`. Les paliers ajoutent 10 points au maximum d’intensité, puis 2 h à la durée maximale, puis un coefficient de coût de 0,9. Les scores de réceptivité et de persévérance restent bornés à 100. Une réception améliorée ne vaut une reconnaissance que lorsqu’elle contribue à un bénéfice attesté. Une même preuve ne finance qu’une reconnaissance.
- **Progression.** Total initial de 100. Gain de 1 sur une preuve. Les paliers s’ouvrent après 0, 3, 8 et 15 pratiques significatives, séparément par pouvoir. Les propositions d’exploration guidée restent en concurrence avec les autres décisions, avec une influence plafonnée à 10. Les temps d’hésitation et le nombre de revisites avant abandon dépendent de la persévérance.

## Vérifications et réserves

- `npm test` comprend les familles T01 à T10 ainsi que les tests historiques.
- `npm run test:browser` exerce le dialogue à ×1 en portrait et à ×10 en paysage, la composition des quatre pouvoirs, l’absence de tick ou de dépense pendant la consultation, la réponse, et la reprise avec un don actif. Il exerce aussi J01–J03 sous préfixe PPLE.
- Le passage automatisé O10–O11 porte sur les écrans et interactions testés. La réserve historique demeure jusqu’à la recette physique prolongée.
- O12 est reproduite en Chromium et WebKit. À l’emplacement exact d’un élément couvert, le toucher sélectionne le résident. La fiche de l’élément reste accessible depuis **Territoire**.
- Le dialogue des besoins part des jauges et connaissances observées. Les aspirations sans épisode attesté sont hors déclenchement. Les repères de vision correspondent aux positions que le résident a confirmées et peut rejoindre.
- Les versions J01, J02 et J03 continuent de lire leurs propres sauvegardes. Une partie J03-R02 peut être exportée depuis sa version historique et conservée indépendamment.
- Les réserves de clôture J03 et REV-01 demeurent applicables, notamment la viabilité, la recette Safari physique, le test MP06 de pause historiquement intermittent et les limites de rétention de l’histoire.

## Comparaison J03 sur douze graines communes

Le script `node tests/cl-01-viability.mjs` produit le relevé NDJSON. Les deux parcours ont par graine le même territoire, les mêmes fondateurs et le même hasard initial. Le témoin reste autonome. L’essai reprend le rêve, la balise, le niveau de régénération et le projet de récupération J03. À J+1, le parcours de signes remplace le signe ponctuel. À partir de J+2, un don, une vision et une exaltation sont composés sur des demandes disponibles, dans les limites du pool. Les horizons sont 48 h et J+7, avec arrêt à extinction. Les projets et la combinaison des pouvoirs empêchent d’isoler l’effet de chaque intervention sur la survie.

[Relevé NDJSON des 24 trajectoires](cl-01/TRAJECTOIRES_PRIERES.ndjson)

| Mesure | Témoin | Interventions |
|---|---:|---:|
| Survivants à 48 h | 71 | 71 |
| Survivants à J+7 | 2 | 2 |
| Décès | 70 | 70 |
| Décès avec faim et déshydratation | 53 | 55 |
| Décès avec déshydratation seule | 17 | 15 |
| Portions d’eau renouvelées | 68 | 105 |
| Fruits renouvelés | 34 | 39 |
| Rations supplémentaires consommées et reconnues | 0 | 26 |
| Bénéfices de dons reconnus | 0 | 12 |
| Bénéfices d’exaltation de vitesse reconnus | 0 | 7 |
| Découvertes guidées reconnues | 0 | 0 |
| États restaurés à l’identique | 12 | 12 |

Les minima eau, satiété, énergie et santé atteignent zéro dans les deux parcours à 48 h. Les graines 2 et 10 ont chacune un survivant à J+7 dans les deux groupes. La survie autonome durable reste non démontrée.

## Recette Safari sur iPad physique

1. Ouvrir la preview PPLE-02 dont le manifeste porte le SHA de la PR. Lancer une partie et vérifier les bulles à gauche. Ouvrir une prière et lire le besoin dans les mots de l’habitant. Vérifier son personnage en pied, le terrain autour de lui et l’arrêt de l’horloge.
2. À ×1 puis ×10, ouvrir le dialogue en portrait et en paysage. Passer par les quatre compositions et revenir. Vérifier la lisibilité des textes, le prix avant confirmation, la stabilité des boutons et la reprise de la vitesse ou de la pause antérieure. Refaire le contrôle après plusieurs jours simulés et essayer de toucher un élément couvert par un habitant.
3. Choisir un signe vers une destination visible sur la carte de composition. Observer si plusieurs habitants le remarquent, changent d’avis ou abandonnent. Essayer une vision avec un repère connu, un cap et plusieurs heures. Suivre l’approche du repère puis la marche, avec au moins une interruption si elle se présente.
4. Donner quelques points, suivre le soulagement visible dans la fiche et vérifier le retour du gel après l’usage du don. Exalter deux capacités différentes sur un résident et tenter de configurer une seconde exaltation de la même capacité. Comparer un trajet, une tentative de réception ou une poursuite avant et après.
5. Sauvegarder avec une intervention active, reprendre et vérifier le temps, l’identité, les gels et les interventions. Laisser passer une prière et vérifier l’absence de sanction automatique. Relever un moment où la réaction du résident est compréhensible, un moment où l’effet reste difficile à suivre et le ressenti sur le rythme, l’attachement et le plaisir.

La recette physique et la clôture restent soumises au porteur. La PR de livraison reste ouverte.
