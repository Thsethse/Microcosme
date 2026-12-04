# MP06.05-R01 — Temps, caméra et suivi individuel
Statut : proposition non validée. Sources : MP06.00–.04 validés, remarques MP06.01, MP05 P01/OBS01–04, MP03/04 retours caméra et déplacement, MP02 temps/qualité. Objectif : maîtrise de l'attention sans contrôle comportemental.
## Arbitrages proposés
A01 — Trois modes distincts : observation libre, inspection ponctuelle, suivi individuel explicite ; sélection ne verrouille pas automatiquement caméra.
A02 — Suivi stable par identité, caméra accompagne position réelle avec interpolation visuelle, sans modifier simulation ni imposer trajectoire.
A03 — Zoom tactile pendant suivi conserve cible et continuité ; panoramique manuel suspend le suivi caméra explicitement, retour/recentrage accessible ; aucun saut silencieux de cible.
A04 — Sortie de suivi explicite, retour caméra libre sans téléportation imposée ; cible indisponible signalée, aucune substitution automatique.
A05 — Inspection ponctuelle d'un élément ou autre habitant pendant suivi conserve cible suivie jusqu'à changement explicite ; distinguer sujet inspecté et suivi ; fermeture revient au contexte précédent.
A06 — Observation libre : pas de signaux individuels ordinaires permanents ; inspection/suivi : signaux pertinents du sujet inspecté/suivi prioritaires, éviter surcharge ; précise MP06.01 selon remarque originale.
A07 — Interactions sociales réellement attestées peuvent être visibles hors suivi ; alertes critiques des autres habitants exception discrète, non répétitive, sans recentrage forcé ; aucun événement social inventé ni développement MP07.
A08 — Brouillard collectif sans suivi, individuel selon cible suivie ; inspection ponctuelle ne change pas automatiquement couche ; désactivation et légende MP06.04 conservées.
A09 — Horloge commune : jour ordinal, heure simulée, phase jour/nuit cohérente avec temps réel simulé ; aucun calendrier/saison nouveau.
A10 — Repères jour/nuit lisibles, éclairage existant synchronisé sans modifier perception ou biologie P01 ; ne pas inventer effets nocturnes.
A11 — Conserver pause, x1/x2/x4, proposer x10 (72 s/jour) conditionné équivalence et performance ; aucun saut de ticks, décisions ou événements ; si échec x10 non livré, réserve explicite à arbitrer.
A12 — Pause explicite suspend simulation mais laisse caméra/inspection accessibles ; ouverture fiche, zoom ou suivi ne déclenche pas pause implicite.
A13 — Progression et événements exprimés en temps simulé ; accélération adapte présentation sans falsifier durée/ordre ; transitions significatives récentes bornées consultables, pas de journal MP08.
A14 — Interpolation déplacement/caméra uniquement visuelle, sans extrapolation trompeuse ni modification positions autoritatives ; réduire saccades x1 ; qualité physique .06.
A15 — Contrôles tactiles cohérents : zoom/panoramique distincts de sélection, suivi/recentrage et vitesse accessibles, état visible ; ergonomie détaillée .06.
A16 — Sauvegarde/reprise respecte horloge et identité ; état UI de suivi restauré seulement si cible valide, sinon libre avec indication ; aucun temps hors session ajouté sans contrat.
A17 — Tests T pause/temps/identité/couche et lecture seule, R/V comparaisons à durée simulée égale et conditions contrôlées sans imposer trajectoires ; x10 conditionné fidélité et QT06, recette iPad CR02–04/REC02 ; réserves historiques maintenues.
## Illustrations non normatives
P01 24h=12min x1, x2=6min, x4=3min, x10=72s. Modes libre/inspection/suivi ; sujet inspecté distinct du suivi. Maquettes non contractuelles.
## Frontières
Convergence ergonomie/performance .06, contrat maître .07, publication isolée distincte, MP07/08 préservés. Aucun développement, fusion, publication ni Codex.

## Validation MP06.05-R01 — 2026-12-04
A01 — Validé
A02 — Validé
A03 — Validé
A04 — Validé
A05 — Validé
A06 — Validé
A07 — Validé
A08 — Validé
A09 — Validé
A10 — Validé
A11 — Validé
A12 — Validé
A13 — Validé
A14 — Validé
A15 — Validé
A16 — Validé
A17 — Validé
Remarques : Aucune
MP06.05 intégralement validé ; MP06.06 autorisé en conception après relecture. x10 conditionné à fidélité et performance. Aucun développement, fusion, publication ni Codex.
