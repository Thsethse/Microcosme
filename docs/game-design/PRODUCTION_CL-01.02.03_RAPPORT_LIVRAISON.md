# CL-01.02.03 — Le Don

**Livraison pour recette Safari iPad.** La PR reste ouverte. La fusion nécessite la recette du porteur et son autorisation explicite. Le compte rendu de PR complète ce rapport avec le SHA de livraison, les résultats des suites, les liens CI et PPLE-02 et la version servie.

## Périmètre vérifié

Les bases contrôlées avant réalisation sont `main` à `73760d0f1a40df7f1f938e200539496c097de535` et [docs/cl-01](https://github.com/Thsethse/Microcosme/tree/7e5a6536fa48de7c14fe42b084e06171fa604ae8/docs/game-design) à `7e5a6536fa48de7c14fe42b084e06171fa604ae8`. Les décisions, le contrat et la recette du Don complètent la migration CL-01 et les clôtures antérieures. Les anciennes éditions gardent leur fonctionnement et leurs propres fichiers de sauvegarde.

### C01–C04 · Parcours commun

[Le Don](../../preview/cl-01-don/index.html) branche ses jauges sur [le même parcours](../../preview/cl-01-signe/signs.mjs) que le Signe et la Vision. Le bandeau active la pause, la carte ou le portrait désigne l’habitant, la caméra le suit et **Valider** fixe le destinataire. Une prière le fournit directement. L’annulation revient à la prière ou au monde. La confirmation d’un Don passe directement à sa rencontre, y compris depuis une prière.

Les [trois jauges](../../preview/cl-01-don/composer.mjs) occupent le bas de la vue, sous l’habitant sélectionné. La carte conserve sa propre surface de navigation. Le vert indique la valeur actuelle et l’or la projection. Les seuils restent des repères. Le gain est entier, un reliquat inférieur à un point ne permet donc pas une attribution. Les états utilisent les valeurs complètes. Un signe < ou > lève l’ambiguïté si l’arrondi de présentation à deux décimales franchirait une borne. Le +1 s’anime sauf si les animations sont réduites. La prévision utilise le devis du moteur. Seul **Confirmer** engage la puissance.

### C05–C09 · Comptabilité et réception

Une seule commande identifiée contient les trois gains. Le [registre](../../preview/cl-01/register.mjs) vérifie avant engagement la capacité, la disponibilité, les paliers et la prière éventuelle. Il réserve chaque coût sous la clé de l’intervention et du besoin. Toute baisse réelle consomme les bénéfices de ce besoin dans leur ordre d’arrivée. La restitution est intégrale pour chaque bénéfice épuisé ou au décès. Aucun retrait volontaire du Don confirmé.

La [matrice](../../preview/cl-01/gift.mjs) est évaluée sur l’état initial de chaque jauge et le résultat de cette seule attribution. Une reconnaissance positive atteste une pratique, quel que soit le montant. Le total change à la collecte. Le coût reste gelé indépendamment de la collecte. La foi de réception conserve sa règle de disposition et la foi d’expérience suit le bénéfice attesté. Pendant le sommeil, le Don agit sans provoquer de réveil ni de crédit de foi de réception consciente.

La [rencontre commune](../../preview/cl-01-vision/gratitude.mjs) utilise le personnage en pied et la scène de la prière. Une seule appréciation combine les besoins concernés, le degré initial de difficulté, les états atteints et la prudence. Sans reconnaissance, **Continuer** clôt la réception. Sinon, le bouton unique collecte la somme. L’horloge ne reprend qu’après la dernière rencontre, à la vitesse et dans l’état de pause précédents.

Le format `microcosme.cl-01.don.v1`, la base locale de l’édition et l’isolation PPLE par PR et SHA excluent toute migration automatique. Les trois slots manuels restent distincts de la copie de reprise. Attendre l’activation du bouton de rencontre ou le retour au monde après fermeture avant de recharger. **Reprendre** rouvre la copie valide la plus récente. Cette écriture ponctuelle dépend d’IndexedDB. En cas d’erreur signalée, la reprise automatique n’est pas garantie.

## Contrôles techniques

Les [tests moteur](../../tests/cl-01-don.test.mjs) et le [parcours navigateur](../../tests/cl-01-don-browser.cjs) complètent les suites historiques. Commandes de vérification du candidat et de sa publication locale : `npm test`, `npm run test:browser`, `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'`. La PR détaille les résultats effectifs du SHA.

| Réf. | Vérification et critère |
|---|---|
| T01 | Tester 0, 10, 25, 45, 65, 85, 100 et les valeurs décimales voisines, notamment 44,99999. |
| T02 | Comparer les 21 transitions non décroissantes par besoin aux 63 résultats attendus. |
| T03 | Vérifier les paliers 0/3/8/15 et les coûts pour 1 à 100 points, avec deux autres gains d’un point arrondis séparément. |
| T04 | Vérifier la composition, le plafond de chaque jauge et les budgets juste atteints ou dépassés. |
| T05 | Comparer la sauvegarde avant et après devis et refus. Vérifier annulation tactile, clé répétée et commande différente sous la même clé. |
| T06 | Contrôler les onze scénarios ci-dessous et toutes les sommes intermédiaires. |
| T07 | Contrôler les fragments de réaction, la nuance individuelle, l’ordre des rencontres, la foi, l’absence de collecte à zéro et le double appui. |
| T08 | Compter une pratique par Don positif et zéro sinon. Vérifier que 5 → 40 puis 40 → 85 rapporte 0 puis 2. |
| T09 | Contrôler FIFO, repas réel, restitution séparée, décès et reprise du solde. |
| T10 | Refuser les retraits par les deux API, masquer la commande et rejeter l’écriture de retrait falsifiée. |
| T11 | Recharger avant, entre et après les collectes. Comparer les instantanés, refuser les altérations de gains, réservations, preuves et collectes et les formats croisés. |
| T12 | Comparer avec Vision quatre trajectoires de 110 minutes après préparation, dont prière, Signe, Vision et Exaltation. En portrait et paysage, tester carte, portraits, glissement sans mouvement de caméra, confirmation, annulation et reprise à ×1 et ×10. |

| Jauges avant → après | Gel initial | Reconnaissance |
|---|---:|---:|
| 5 → 6 | 1 | 0 |
| 5 → 30 | 25 | 0 |
| 5 → 45 | 40 | 1 |
| 5 → 65 | 60 | 2 |
| 5 → 85 | 80 | 3 |
| 40 → 45 | 5 | 0 |
| 40 → 80 | 40 | 1 |
| 0 → 100 | 100 | 3 |
| 70 → 100 | 30 | 0 |
| 5 → 65 et 10 → 45 | 95 | 3 |
| Trois fois 5 → 85 | 240 | 9 |

Les cas au-delà du budget initial utilisent des crédits synthétiques uniquement dans les tests unitaires. Les parties normales commencent à 100. Les vérifications de persistance utilisent des parties sans ces crédits artificiels.

## Recette Safari iPad à effectuer par le porteur

Ouvrir le lien PPLE-02 du SHA indiqué dans la PR. Noter modèle, version d’iPadOS, orientation, vitesse et circonstances. Consigner séparément **OK**, **KO** ou **non testé** pour chaque ligne. Aucune ligne n’a été validée physiquement à la livraison.

| Réf. | Geste et observation |
|---|---|
| R01 | Activer Don, toucher un habitant sur le territoire, en changer, puis valider. Comparer pause et cadrage avec Signe et Vision. |
| R02 | En portrait puis en paysage, lire les trois niveaux actuels et projetés. Vérifier accès aux commandes et visibilité de l’habitant. |
| R03 | Toucher +1 puis −1. Observer l’animation et l’impossibilité de confirmer à zéro. |
| R04 | Sur une jauge assez basse, glisser de 40 points ou plus. Vérifier que la carte ne bouge pas. |
| R05 | Repérer les six états, s’arrêter de chaque côté d’une borne, ajuster d’un point sans attraction. |
| R06 | Épuiser le budget prévisionnel, vérifier les limites, annuler. Comparer les jauges, le disponible, la foi et la maîtrise. |
| R07 | Donner un point de confort. Lire la réaction en pause, sans collecte, puis toucher Continuer. |
| R08 | Secourir un habitant à 25 ou moins jusqu’à 45 ou plus. Vérifier la gratitude immédiate et la hausse du total au seul clic. |
| R09 | Comparer plusieurs secours depuis une difficulté comparable vers 45, 65 et 85 selon les occasions. |
| R10 | Composer un Don sur plusieurs besoins. Attendre une seule appréciation et au plus une collecte. |
| R11 | Ouvrir Partie → Interventions, suivre chaque gel et sa restitution. Sauvegarder et recharger. Si possible, recharger aussi avant et après collecte, puis Reprendre et vérifier le total. |
| R12 | Refaire à ×10, depuis le bandeau et une prière. Vérifier Signe, Vision, annulation, reprise et autonomie. |

**P01–P04** · Le geste est-il agréable et rapide ? Les réactions aident-elles à découvrir les seuils ? Distingue-t-on petite aide, secours et générosité ? Le Don incite-t-il à préserver les habitants sans permettre de produire trop facilement de la puissance ?

**Réserves maintenues** · V01 équilibre du gain de +1 à +9, V02 cohérence des données sur la durée, V03 ergonomie Safari iPad. Toutes les réserves de la clôture Vision et des décisions du Don restent ouvertes dans leur périmètre, dont R10/R11 Vision non testés physiquement et acceptés, IndexedDB intermittent, O10/O12, O13 différée, O15 rare, R10 historique de CL-01.01, MP06, viabilité après J+7, transfert des anciennes parties et O16–O19 différées. Aucun rééquilibrage global ni anticipation des chantiers suivants.
