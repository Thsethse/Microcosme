# MP02.01-R01 — Contrat minimal d'identité
Statut : 5/5 validés, option A, sans réserve. Sources : [MP01 QT02 et C01/C02](PRODUCTION_MP01-R01_RAPPORT.md), [D03](PRODUCTION_MP01-R01_VALIDATION_R02.md), [FD01](GD-05.02-R01_FONDATIONS.md), [PS01](GD-05.03-R01_PROFONDEUR.md), [ED02/04/05/16](GAME-DESIGN-05_REGISTRE_ENGAGEMENTS.md). Réutilisation du diagnostic, aucun nouvel audit.
## Acquis et limites
Village : ID entier local, références sociales et sélection numériques, normalisation numérique. Résident v2 : identity.id chaîne non vide, schéma fermé ; nom, matière, position et mémoire hors canon. Générateur individuel generateAdult reçoit id et seed, provenance versionnée ; planche 12 non adaptée à six. POP associe fiche, position et journal, population 12/30 statique. Atelier : formats distincts, latences et mémoires H/F à préserver. SVG : identifiants d'instance distincts. Aucune convergence attestée.
## Contrat proposé
| ID | Option A recommandée | Alternative B | Justification |
|---|---|---|---|
| A01 | ID de jeu opaque sous forme de chaîne, unique dans la partie, non réattribué, alloué par création de jeu ; même valeur dans identity.id v2 et références métier ; références historiques qualifiées si conversion nécessaire | Garder deux IDs métier permanents et table de correspondance | Éviter ambiguïtés ; adaptation numérique village à mesurer, pas de réécriture présumée |
| A02 | Identité définitive lors de confirmation du fondateur, avant premier souffle ; brouillons et archives indépendants, duplication crée un nouvel ID, restauration conserve ID | Allouer ID définitif dès ouverture de chaque brouillon | Éviter confondre création annulée et individu ; conserver choix et provenance |
| A03 | Agrégat logique par ID : canon v2 fermé pour apparence, profil de jeu nom/origine, état simulé mutable et références historiques séparés ; une autorité par donnée | Étendre le schéma v2 pour tout contenir | Préserver lecteurs et archives ; pas de format de stockage imposé |
| A04 | Réutiliser génération individuelle et conversion atelier ciblée, préserver valeurs actives/latentes et provenance disponible, sans régénération implicite ; conserver archives originales et mémoires H/F atelier indépendantes | Réduire les créations à un portrait ou une graine | Fidélité G02, ED16 ; aucune perte silencieuse |
| A05 | Projections carte/portrait/miniature/inspection par ID et canon commun ; IDs SVG propres aux instances, cache invalidé sur changement d'apparence | Copies indépendantes de l'apparence par vue | Éviter divergences ; technique SVG/Canvas et animation ouvertes |
## Frontières et invariants
Création jeu alloue ID et associe fiche validée, nom, matière, provenance ; simulation reçoit ID et état viable (règles détaillées hors MP02.01), monde fournit position, événements/relations référencent ID, rendu lit projections, persistance restaure sans réattribution. Nom/graine/ID SVG jamais clés métier. Même nom ou graine permis. Aucun import obligatoire anciennes parties ; conversion nécessaire uniquement, originaux protégés, incohérences refusées explicitement. Origine persistante sans formule d'effets. Aucun quota de diversité inventé.
## Preuves futures
P01 six fondateurs trois modes, IDs distincts y compris noms/graines identiques ; P02 aller-retour canon et latences, témoins atelier H/F et archives intacts ; P03 même individu sélectionné en mouvement et inspection, instances SVG sans collision, marques conservées ; P04 reprise nom/origine/apparence/état/références sans régénération ; P05 rejet doublons et références incohérentes, duplication distincte, annulation sans acteur fantôme ; P06 non-régression et coût ciblé puis intégré iPad physique distinct Linux. Aucun test exécuté ni preuve présumée. D01 repli seulement après justification et arbitrage si blocage. Codex futur élevé, actuel aucun.

## Retour original du porteur
> Retour MP02.01-R01 :
> A01 — Validé — option A
> A02 — Validé — option A
> A03 — Validé — option A
> A04 — Validé — option A
> A05 — Validé — option A
> Remarques : Aucune
> Formalise mes arbitrages dans GitHub conformément au protocole documentaire permanent, actualise le document directeur MP02 et vérifie leur concordance. Si tous les arbitrages sont validés, passe à MP02.02 — Monde. Aucun développement, aucune fusion ni mission Codex.

Les cinq options A sont acquises ; alternatives conservées comme non retenues. Preuves P01–P06 restent à produire.
