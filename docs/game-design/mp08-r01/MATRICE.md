# Matrice de conformité MP08-R01

PT désigne une preuve technique. PE désigne une observation d’émergence autonome. PH désigne une appréciation humaine sur la plateforme de recette.

Les résultats s’appliquent à l’édition de la PR de livraison. Les 135 arbitrages et les 11 arbitrages de consolidation gardent leur traçabilité dans la [matrice normative](https://github.com/Thsethse/Microcosme/blob/4b1dd99ef8c1da7f529190aab8b34bdd803593e7/docs/game-design/PRODUCTION_MP08_MATRICE_CONFORMITE.md). Les identifiants H et C proviennent de MP08.04 et MP08.05.

[Expériences, méthode et données](EXPERIENCES.md) · [Recette physique](RECETTE_IPAD.md) · [Tests Node](../../../tests/mp08.test.mjs) · [Parcours tactile](../../../tests/mp08-browser.cjs)

| ID | Vérification | Famille | Type normatif | Résultat R01 | Élément de preuve ou reste à vérifier |
|---|---|---|---|---|---|
| V01 | Correspondance fait | CF02 | PT | PT établie | Comparaison de chaque fait numérique conservé au flux original durant le test Node. |
| V02 | Non-duplication | CF02 | PT | PT établie | Unicité des identifiants avant/après reprise et flux de reprise sans duplicata. |
| V03 | Sélection | CF03 | PT | PT établie | Genèse, découvertes et résultats retenus. Les faits ordinaires sont hors journal. |
| V04 | Consolidation | CF03 | PT | PT établie | Répétitions avec nombre, début, fin et résultat du dernier fait. |
| V05 | Références | CF03 | PT | PT partielle | Les racines et la genèse sont protégées. Les mesures indiquent les références anciennes dont le fait source est sorti. |
| V06 | Fait/vécu | CF06 | PT | PT établie | Faits communs identiques dans les deux sens et vécus MP07 différents. |
| V07 | Reprise | CF10 | PT | PT établie | Instantanés et événements reproduits après sauvegarde. |
| V08 | Volume et non-mutation | CF01 | PT | PT établie | Mesures sur 30 jours et état MP07 comparé à durée identique. |
| J01 | Fidélité | CF02 | PT | PT établie | Intention, tentative et résultat gardent le type et les données de l’événement. |
| J02 | Sélection/regroupement | CF03 | PT | PT établie | Même contrôle que V03 et V04, appliqué à la projection commune. |
| J03 | Perspectives | CF04 | PT | PT établie | Filtres de personne, relation, collectif, milieu, importance et période. Tests Node et tactile. |
| J04 | Navigation | CF05 | PT | PT partielle | Accès aux détails et aux fiches vérifié. Le passage par un lieu spécifique reste à éprouver en recette. |
| J05 | Fait/motivation/inconnu | CF08 | PT | PT partielle | Les trois vues distinguent le fait du contexte conservé. La compréhension d’un cas à cause inconnue reste à observer. |
| J06 | Accélération | CF04 | PT | PT partielle | Journal rapide en marche à ×10, parité des cadences MP06. Observation des faits manqués à compléter en physique. |
| J07 | Reprise | CF10 | PT | PT établie | Journal et liens retrouvent les mêmes faits après rechargement. |
| J08 | Pause/observation | CF11 | PT + PH | PT établie, PH en attente | Consultation rapide sans pause et retour au suivi testé. R11 physique. |
| J09 | Safari iPad | CF11 | PT + PH | PT établie, PH en attente | Parcours tactile Chromium et WebKit de bureau. Safari iPad à réaliser. |
| O01 | Trois profondeurs | CF05 | PT | PT établie | Trois commandes directes actionnées au toucher. |
| O02 | Fidélité | CF02 | PT | PT établie | Source du fait et capture des facteurs au moment du choix. |
| O03 | Navigation | CF05 | PT | PT partielle | Fiches, vécus réciproques et références navigables. Recette des parcours combinés à compléter. |
| O04 | Présent/passé | CF08 | PT | PT établie | Réserves du choix capturées avant évolution puis relues depuis le patrimoine. |
| O05 | Souvenirs par personne | CF06 | PT | PT établie | Vécu accessible via les portraits des personnes reconnues et par chronologie personnelle. |
| O06 | Asymétrie | CF06 | PT | PT établie | Les vues réciproques utilisent les mémoires propres à chacun. |
| O07 | Mémoire/patrimoine | CF06 | PT | PT établie | Souvenirs de l’habitant et faits persistés présentés séparément. |
| O08 | Absence causalité inventée | CF08 | PT | PT établie | Chronologie simple, intention, cause directe et contribution distinguées dans les références. |
| O09 | Lecture seule | CF01 | PT | PT établie | Comparaison d’instantanés avant et après lecture et test d’autonomie comparé. |
| O10 | Utilisabilité/compréhension iPad | CF11 | PT + PH | PT partielle, PH en attente | Accès tactile automatisé. Compréhension sur appareil à relever en R04, R06 et R10. |
| H01 | Individuel | CF07 | PT | PT établie | Chronologie individuelle depuis le premier souffle et accès aux faits de l’habitant. |
| H02 | Relationnel | CF07 | PT | PT établie | Faits communs et vécus séparés des deux orientations. |
| H03 | Collectif | CF07 | PT | PT établie | Genèse, transformations du milieu et faits à plusieurs habitants filtrables. |
| H04 | Réutilisation événements | CF02 | PT | PT établie | Les perspectives partagent les mêmes identifiants. |
| H05 | Vécus distincts | CF06 | PT | PT établie | Comparaison des mémoires directionnelles dans le test Node et accès réciproque au toucher. |
| H06 | Absence scénario/causalité inventés | CF08 | PT | PT établie | Flux autonome comparé et récit produit à partir des seuls faits. |
| H07 | Reprise | CF10 | PT | PT établie | Les vues se recalculent depuis le même patrimoine à la reprise. |
| H08 | Émergence autonome variée | CF09 | PE | PE observée | Quatre trajectoires varient dans la nature et le nombre des épisodes. |
| H09 | Récit joueur | CF12 | PH | PH en attente | Récit libre du joueur à recueillir en R07 à R10. |
| H10 | Individualité/attachement iPad | CF12 | PH | PH en attente | CR04 et CR05 à noter physiquement. |
| C01 | Types de liens | CF08 | PT | PT établie | Types de référence vérifiés en Node. |
| C02 | Capture au choix | CF08 | PT | PT établie | Réserves, candidat, termes et contributions saisis au choix. |
| C03 | Disponible/mobilisé | CF08 | PT | PT établie | Distance mémorisée exposée quand elle entre dans l’effort, liste distincte des acquis disponibles. |
| C04 | Origine savoir | CF08 | PT | PT établie | Chaîne décision, savoir expérimenté, action et effet attestés. |
| C05 | Influence relationnelle | CF08 | PT | PT établie | Une relation orientée à contribution non nulle renvoie à son origine. |
| C06 | Cumul | CF08 | PT | PT établie | Exemples de plusieurs expériences dans un acquis réemployé. |
| C07 | Adaptation difficulté | CF08 | PT | PT partielle | Échecs et choix ultérieurs sont conservés. Une adaptation historique à une difficulté identifiée reste à documenter en situation. |
| C08 | Références manquantes | CF03 | PT | PT établie | Pertes mesurées et origine indisponible explicitée. Références futures refusées au chargement. |
| C09 | Reprise | CF10 | PT | PT établie | Instantané et suffixe du flux identiques après reprise, y compris les liens. |
| C10 | Émergence autonome | CF09 | PE | PE observée | Relations, stratégies, préférences et effets acquis mobilisés sans intervention. |
| C11 | Compréhension Safari iPad | CF12 | PH | PH en attente | Compréhension de la chaîne à constater en R10 et CR03. |
| C12 | Absence modification comportementale | CF01 | PT | PT établie | Flux MP07 identique, états finaux vérifiés contre la base technique. |
| U01 | Identité | CF02 | PT | PT établie | Portraits produits depuis l’identité résidente, présence des six fondateurs et suivi associé. |
| U02 | Lisibilité actions | CF11 | PT + PH | PT établie, PH en attente | Intention et résultat distingués techniquement. Lisibilité et exemples en R02. |
| U03 | Profondeur | CF05 | PT | PT établie | Accès direct aux trois profondeurs. |
| U04 | Journal par personnes | CF06 | PT | PT établie | Parcours du journal intime par personne et chronologie vérifiés. |
| U05 | Perspectives | CF06 | PT | PT établie | Perspectives de l’habitant, de la relation, du monde et du milieu. |
| U06 | Transformations | CF08 | PT | PT établie | Valeurs avant et après issues des acquisitions réelles de MP05/07. |
| U07 | Événements manqués | CF04 | PT | PT partielle | Faits manqués récupérables via la conservation et le journal. Appréciation physique à compléter. |
| U08 | Contexte | CF11 | PT + PH | PT établie, PH en attente | Caméra et cible restituées après consultation. R11 physique. |
| U09 | Tactile physique | CF11 | PT + PH | PT établie, PH en attente | Interactions au toucher WebKit de bureau, cibles du journal de 44 px. R11 physique. |
| U10 | CR03–06 | CF12 | PH | PH en attente | CR03–06 à noter séparément, cible 2/3 pour chacun. |
| U11 | Authenticité | CF02 | PT | PT établie | Faits réels, présentation d’un fait ou d’un souvenir attesté. |
| U12 | Fluidité | CF11 | PT + PH | PT partielle, PH en attente | Temps de pas Node et parcours WebKit. QT06 physique non quantifié. |
| E01 (.01) | Apparition autonome variée | CF09 | PE | PE observée | Quatre graines et trois conditions de placement, six fondateurs, aucune intervention après incarnation. |
