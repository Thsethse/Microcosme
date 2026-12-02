# MP02.03-R01 — Contrat minimal du temps et des actions
Statut : 6/6 validés, option A, sans réserve. Sources : [MP01 QT01/QT03/C03/C04](PRODUCTION_MP01-R01_RAPPORT.md), [D01/D04](PRODUCTION_MP01-R01_VALIDATION_R02.md), [FD03–05](GD-05.02-R01_FONDATIONS.md), [identité](PRODUCTION_MP02.01-R01_IDENTITE.md), [monde](PRODUCTION_MP02.02-R01_MONDE.md), [migration](PRODUCTION_MP02_DOSSIER_MIGRATION.md). Aucun nouvel audit.
## Acquis et limites
Village : pas horaire, traitement successif, perception et mutation imbriquées, intentions durables, RNG injectable mais Math.random par défaut. I1/V1 : tick entier, décisions avant transactions, revalidation et commits successifs, rotation acteurs, RNG persisté, refus sans effet matériel indu, apprentissage M6, inspection sans mutation. Deux acteurs éprouvés seulement ; rotation ne prouve pas équité générale. V3/V4 : animation séparée du temps logique. Pas d'équivalence démontrée entre heure village et tick I1.
## Arbitrages
| ID | Option A recommandée | Alternative B | Justification |
|---|---|---|---|
| A01 | Une référence temporelle logique commune, distincte du temps réel et de l'animation ; vitesse change cadence, pause arrête évolution, reprise en pause sans rattrapage D04 | Horloges autonomes par système | Cohérence, pas de durée de tick imposée |
| A02 | Frontières explicites : régulation, observations accessibles, compréhension/décision sur état de référence avant effets concurrents, validation/exécution sur état courant, résultat/apprentissage ; observations post-déplacement possibles sans fuite ni seconde décision implicite | Traitement intégral successif par habitant avec visibilité implicite des effets précédents | Transférer garanties V1, préserver autonomie village ; ordre interne précis ouvert, non-régression obligatoire |
| A03 | Une autorité de mutation commune pour habitants et interventions joueur ; intention distincte de tentative ; revalider accès, disponibilité et préconditions au commit ; résultat explicite, effets cohérents ou refus sans effet matériel indu | Appliquer directement effets demandés puis corriger conflits | Dernière ration, terrain changé, partage ; coût légitime d'échec seulement si règle explicite, pas de double effet |
| A04 | Arbitrage reproductible des tentatives incompatibles, indépendant du rendu et de l'ordre accidentel des listes ; commits successifs revalidés, politique explicite sans privilège fixe injustifié ; rotation V1 candidate à éprouver | Premier dans tableau toujours prioritaire ou hasard non traçable | Pas de duplication, pas de promesse d'équité générale ; politique exacte ouverte |
| A05 | Intention durable distincte des étapes d'action ; vérifier chaque étape utile, interruption/révision sur informations accessibles ou résultat réel, préserver effets déjà validés ; pas de réservation implicite | Action longue indivisible ou nouvelle décision sans continuité à chaque pas | Autonomie, projets, obstacle, urgence ; durée et primitives ouvertes |
| A06 | Hasard de simulation contrôlé et restaurable ; état/entrées/versions nécessaires au rejeu ciblé ; rendu et inspection ne consomment pas le hasard de simulation | Math.random non enregistré ou journal exhaustif permanent | D04, causalité ; réutiliser mécanisme I1/V1 si adapté, algorithme et flux ouverts |
## Contrat logique
Temps commun ; observation datée et filtrée ; décision/intention ; tentative référencée (acteur ou intervention, cible, préconditions utiles) ; validation et effet autoritaires ; résultat succès/refus/interruption avec motif disponible selon droits de connaissance ; apprentissage à partir de résultats et observations accessibles ; frontière cohérente de sauvegarde. Intervention divine réelle puis perception/interprétation, jamais foi automatique. Aucun nom API, cadence, ordre exact des six moteurs, format de trace, règle de priorité définitive, coût, durée ou catalogue imposés. MP02.04 traite événements/rétention, MP02.05 reprise. D01 repli seulement justifié et arbitré.
## Preuves futures
P01 pause/vitesse/animation et reprise sans rattrapage ; P02 six agents, dernière ressource, aucune duplication ni stock négatif, résultat de refus ; P03 mutation joueur pendant trajet, observation limitée et révision, pas de double effet ; P04 intention durable, interruption et conservation effets acquis ; P05 apprentissage causal modifie réellement choix, inspection sans mutation ; P06 rejeu ciblé mêmes état/entrées/versions, RNG restauré ; P07 non-régression village/I1/V1 et coût isolé/intégré, iPad physique distinct Linux. Aucun test exécuté. Codex futur élevé, actuel aucun.

## Retour original du porteur
> Retour MP02.03-R01 :
> A01 — Validé — option A
> A02 — Validé — option A
> A03 — Validé — option A
> A04 — Validé — option A
> A05 — Validé — option A
> A06 — Validé — option A
> Remarques : Aucune
> Formalise mes arbitrages dans GitHub conformément au protocole documentaire permanent, actualise le document directeur MP02 et vérifie leur concordance. Si tous les arbitrages sont validés, passe à MP02.04 — Événements et causalité. Aucun développement, aucune fusion ni mission Codex.

Six options A acquises ; P01–P07 restent à produire.
