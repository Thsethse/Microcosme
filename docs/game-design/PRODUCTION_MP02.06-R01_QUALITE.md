# MP02.06-R01 — Contrat minimal de qualité
Statut : 6/6 validés, option A ; remarque du porteur conservée, clarification soumise à confirmation en consolidation. Sources : MP01 rapport QT06 §8, C01–C05 §9, D05, migration MP02, FD07, G01–G06, GD04.08 et contrats MP02.01–05. Aucun nouvel audit.
## Arbitrages
| ID | Option A recommandée | Alternative B | Justification |
|---|---|---|---|
| A01 | Réutiliser preuves historiques dans leur périmètre, tests ciblés sur changements et frontières, CI de non-régression avant clôture technique ; mutualiser scénarios et preuves sans supprimer garanties | Rejouer tous les bancs et recettes physiques à chaque modification | G05, économie de crédits, preuve nouvelle si contexte changé |
| A02 | Parcours intégré de référence à six fondateurs, trois modes de création représentés, territoire/version/entrées identifiés ; couvrir C01–C05 et intégralité §8 QT06 progressivement selon tranche ; conserver preuves isolées complémentaires | Valider uniquement modules isolés | D05, détecter interactions ; pas de tranche anticipée |
| A03 | Mesures isolées puis intégrées : création, rendu, navigation, simulation, traces, sauvegarde/reprise ; médiane/P95/max/effectif, tailles et mémoire disponible, froid/chaud ; seuils nouveaux seulement après mesures et arbitrage ; seuils historiques conservés dans leur périmètre | Fixer FPS ou durée universelle sans mesure | QT06, attribution des coûts, pas de promesse arbitraire |
| A04 | CI Node/Chromium/WebKit Linux distincte de recette Safari iPad physique du porteur ; consigner matériel, OS/navigateur, orientation, DPR, charge, mouvement réduit, cache, température observable et échantillons ; gestes réels et cycle de vie ; non mesurable signalé | Assimiler WebKit Linux à Safari physique | D05, aucune substitution de preuve |
| A05 | Bloquer passage technique si invariant violé, régression requise, preuve obligatoire absente ou expérience cible non acceptable ; distinguer non applicable, non attesté, échec et réussi ; défaut mineur documenté et accepté explicitement sans contourner garanties | Fusionner sur CI verte seule ou bloquer sur tout défaut cosmétique | G01–06, D05, validation porteur distincte ; pas de fusion automatique |
| A06 | Rapport de preuve compact par révision : exigence, scénario, résultat, environnement, lien, limite ; regrouper corrections liées, diagnostic ciblé avant relance coûteuse, CI finale requise ; préserver FJ01–08, REC01–07, CR01–10 >=2/3 chacun en recette finale et appréciation extérieure | Multiplier rapports et missions indépendants ou remplacer recette ludique par tests techniques | Traçabilité, coût, distinction qualité technique/ludique |
## Parcours et preuves futures
Q01 C01 identité et projections en mouvement/inspection/restauration ; Q02 C02 six fondateurs, trois modes, provenance, viabilité, éveil ; Q03 C03 concurrence, perception limitée, apprentissage causal, hasard ; Q04 C04 naissance, ressource, obstacle, mutation et trajet/rendu communs ; Q05 C05 restauration, interruption, quota, onglets, références, patrimoine ; Q06 QT06 intégralité §8 : même territoire/population/actions/révision, coûts isolés puis intégrés à vitesse normale/accélérée, gestes carte/pincement/suivi/sélection/raisons/mutation disponible, distributions et ressources, cycle masque/verrou/reprise, répétitions froid/chaud et attribution des pics ; Q07 non-régression et recette physique distincte, preuves ludiques selon tranche. Les P des contrats restent applicables ; consolidation déduplique exécution, pas exigences. Aucun test exécuté. Matériel exact à confirmer avant recette ; aucun seuil nouveau. Biologie et générateur suspendus. Codex futur élevé pour convergence, niveau adapté aux corrections ciblées, actuel aucun.

## Retour original du porteur
> Retour MP02.06-R01 :
> A01 — Validé — option A
> A02 — Validé — option A
> A03 — Validé — option A
> A04 — Validé — option A
> A05 — Validé — option A
> A06 — Validé — option A
> Remarques : Quand tu dis parcours commun, on est d’accord que les habitants suivrons un scénario? Si c’est le cas on ne teste pas l’émergence?
> Formalise mes arbitrages dans GitHub conformément au protocole documentaire permanent, actualise le document directeur MP02 et vérifie leur concordance. Si tous les arbitrages sont validés, passe à MP02.07 — Consolidation. Prépare le contrat maître, la matrice des dépendances, le protocole de preuves mutualisées, le rapport de conformité et le dossier de migration vers MP03. Aucune fusion, aucun développement ni mission Codex.

## Clarification proposée (P1/P2/G03)
Parcours commun = conditions initiales, révision, graines et interventions externes reproductibles, jamais trajectoires, décisions ou relations imposées aux agents. Distinguer fixtures techniques ciblées, expériences autonomes reproductibles et expériences autonomes variées. Vérifier adaptation, diversité et conséquences causales sans exiger une histoire prédéterminée. Les fixtures forcées ne prouvent pas l'émergence. Six options A acquises ; clarification à confirmer en MP02.07 ; Q01–Q07 non exécutées.
