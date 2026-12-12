# CL-01.02.01 — Expérience du Signe

Le compte rendu de la PR de livraison complète ce document avec le SHA testé, les exécutions GitHub, le lien PPLE-02 et la vérification publique. Conserver la PR ouverte jusqu’à la recette physique et à une autorisation distincte.

## Références

- Base vérifiée avant réalisation, `main` à `5e161ca2d744ba913a783938fe34fae1f7964a25`, fusion de #114.
- [Dossier de conception](https://github.com/Thsethse/Microcosme/tree/3d6364849854bf45b55b2ba7d1f5ad8fc041da92/docs/game-design) de `docs/cl-01` à `3d6364849854bf45b55b2ba7d1f5ad8fc041da92`. Migration CL-01, décisions, contrat et recette CL-01.02.01, clôture CL-01.01. Continuité des décisions et arbitrages CL-01.01, du contrat amendé et des correctifs R02/R03.
- Entrée `preview/cl-01-signe/index.html`. Le moteur et les sauvegardes restent ceux de CL-01-R02. PPLE isole les emplacements par PR et SHA. Pour reprendre une ancienne partie R02, exporter son JSON depuis sa preview puis l’importer dans celle du Signe.

## Correspondance

| Lot | Décisions | Réalisation | Recette |
|---|---|---|---|
| L01 | D01–D03, A04 A | Bandeau droit dans l’ordre Partie, Temps, Puissance divine, Compétences divines. Journal des prières, Reconnaissances et Interventions dans Partie. Le répertoire Territoire y reste disponible pour les objets, balises et rêves. Carte, portraits et flux accessibles directement. | R01–R02 |
| L02 | D04–D05 | Le bandeau lance les interventions spontanées. Les fiches conservent leurs informations. Les prières désignent déjà le destinataire. Vision, Don et Exaltation réutilisent leurs conditions et formulaires. | R03 |
| L03 | D06–D09 | Suspension de l’horloge pendant le choix. Pion ou portrait, cadrage rapproché, validation puis destination sur le territoire. Depuis une prière, passage direct à la destination. | R04–R06 |
| L03 | D10–D13 | Aperçu issu du devis du moteur. Tracé en pointillé, lueurs, coût et gel maximal. Remplacement direct, navigation libre, une clé par composition. Seule la confirmation crée la commande. Annuler depuis une prière revient à la rencontre. Après réponse, la réaction reste en pause jusqu’à fermeture. | R06–R08 |
| L04 | D14–D15 | Tracé de chaque parcours et jauge par lueur, y compris en vue individuelle. Les couleurs distinguent les parcours. La durée restante est rapportée à la durée initiale de chaque commande. | R09–R10 |
| L05 | D16 | Toucher une lueur ouvre les détails du ou des parcours de la case. La destination est décrite par lieu et secteur, avec recentrage possible. Retrait complet via la commande existante. Accès au terrain sous la lueur. | R11 |
| L06 | D17 | La projection réutilise le calcul d’itinéraire et les marqueurs fixes. Le pointillé représente le chemin du Signe. Chaque habitant reste libre de le suivre, de se tromper ou de l’abandonner. Aucun changement de paramètres, de perception, de comptabilité ni de schéma. | R12 et contrôles transversaux |

## Contrôles techniques

Sur la base indiquée, 137 tests Node et 18 tests PPLE réussis. Comparaison avec une extraction de cette base par `tests/cl-01-r03-replay.mjs` sur six graines, avec et sans intervention. Les 42 instantanés sont identiques jusqu’à J+2, dont trois reprises avec les quatre pouvoirs actifs.

Le scénario `tests/cl-01-signe-browser.cjs` complète les parcours historiques conservés. Il vérifie notamment les accès, les gestes, les devis successifs, la pause, le double déclenchement, les parcours croisés, la reprise, les jauges et la restitution. Les contrôles précédents de miniature et de saisie numérique restent exécutables dans leurs éditions historiques. Consulter le bilan daté dans la PR pour les résultats finaux des deux navigateurs et de la publication.

## Recette Safari sur iPad — à réaliser

Ouvrir le lien PPLE-02 de la PR et noter le SHA, les numéros CI et publication, le modèle, la version d’iPadOS et l’orientation. Commencer une partie ou importer un JSON R02. Pour chaque ligne, consigner **OK**, **KO** ou **non testé** avec vitesse, étapes et capture si utile.

| Repère | Manipulation et observation attendue |
|---|---|
| R01 | En portrait puis paysage, vérifier la lisibilité et l’accès à tout le bandeau droit, la place de la carte et des portraits. |
| R02 | Ouvrir les trois rubriques depuis Partie, revenir au monde et inspecter un élément. Vérifier l’absence des quatre anciens boutons permanents. |
| R03 | Essayer chaque compétence depuis le bandeau puis depuis une prière disponible. Pour Vision, attendre un repère connu. Pour Don, choisir une jauge incomplète. |
| R04 | Depuis ×1 puis ×10, toucher Signe et vérifier que l’heure reste fixe. Refaire depuis une partie déjà en pause. |
| R05 | Toucher un pion puis un autre portrait. Contrôler le nom, le centrage, le zoom et Valider. Depuis une prière, contrôler directement le nom du demandeur. |
| R06 | Remplacer le choix avant validation. Déplacer la carte, pincer, dézoomer et tourner l’iPad sans changer le choix. |
| R07 | Toucher une case proche puis une case éloignée. Comparer les lueurs, le coût et le gel maximal. Essayer aussi une case bloquée. |
| R08 | Noter la puissance, annuler puis recommencer et confirmer. Vérifier le gel unique, le retour à la vitesse ou à la pause initiale et le maintien de la pause jusqu’à fermeture de la rencontre. |
| R09 | Changer d’habitant suivi, laisser avancer le temps et observer la diminution des jauges. Contrôler la disparition à l’arrivée du destinataire, à échéance, au décès ou au retrait. |
| R10 | Avant reprise du temps, créer deux itinéraires vers une même destination. Observer simultanément les couleurs, les jauges et le croisement. |
| R11 | Toucher une lueur commune, comparer les destinataires, destinations, durées et gels. Retirer un seul parcours et vérifier sa restitution unique et le maintien de l’autre. |
| R12 | À ×10, répéter ouvertures, fermetures, annulations, zoom, défilement des prières, portraits et fiches. Surveiller les appuis perdus et la troncature après retour. Sauvegarder puis reprendre avec un Signe actif. |

Aucun verdict physique prérempli. Les contrôles automatisés ne concluent ni sur le confort tactile ni sur la lisibilité réelle. Réserves antérieures conservées, notamment O10/O12, O13 différée, O15 rare et non expliquée, lisibilité de la Vision, transfert physique des sauvegardes, intermittence historique de la pause MP06 et viabilité au-delà de J+7. Aucun équilibrage, aucune ouverture du chantier Vision ou de J04, aucune fusion.
