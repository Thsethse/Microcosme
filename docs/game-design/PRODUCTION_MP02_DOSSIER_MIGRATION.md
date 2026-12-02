# MP02 — Dossier de migration (préparation uniquement)
Jalon T00, La première souche. MP01 validée 5/5 ; PR #96 non fusionnée lors de la préparation. Aucun lancement ni développement autorisé. Avant reprise : vérifier CI de tête finale, autorisation distincte de fusion, continuité main et clôture ; épingler main et comparer au diagnostic, éviter audit général si diff documentaire.

## Sources prioritaires
[Directeur MP01](PRODUCTION_MP01_DOCUMENT_DIRECTEUR.md), [R02](PRODUCTION_MP01-R01_VALIDATION_R02.md), [rapport R01](PRODUCTION_MP01-R01_RAPPORT.md) §§3–11, [conformité](PRODUCTION_MP01_RAPPORT_CONFORMITE.md), [contrat MP01](PRODUCTION_MP01_CONTRAT_R01.md), [directeur GD04](GAME-DESIGN-04_DOCUMENT_DIRECTEUR.md), [directeur GD05](GAME-DESIGN-05_DOCUMENT_DIRECTEUR.md), [missions](GD-05.05-R01_PRODUCTION.md), [fondations](GD-05.02-R01_FONDATIONS.md), [profondeur](GD-05.03-R01_PROFONDEUR.md), [feuille de route](GD-05.06-R01_FEUILLE_DE_ROUTE.md), [engagements](GAME-DESIGN-05_REGISTRE_ENGAGEMENTS.md), [protocole](PROTOCOLE_DOCUMENTAIRE_PERMANENT.md). Sources détaillées et R02 font autorité.

## Objet de MP02 (à contractualiser)
Contrats minimaux identité, monde, temps, événements, persistance, qualité ; plan de migration, compatibilité atelier/générateur, tests définis. Preuve technique ciblée uniquement si autorisée. Pas de réécriture générale. Reprendre D01–05 sans réouverture silencieuse ; repli conditionnel soumis à justification et arbitrage.

| Domaine | Questions à instruire, non décisions |
|---|---|
| C01/C02 identité et apparence | Autorité d'attribution ID, liens création/canon v2/état/vues ; origine, latences et données atelier ; témoins fidélité, six fondateurs trois modes. Pas d'import obligatoire anciennes parties. |
| C04 monde | Lieu/espace/position/ressource/révision/passabilité, lecture et mutation, perception avant tentative, territoire préparé remplaçable (ED01). |
| C03/C04 temps et actions | Référence commune, frontières de validation, observation locale, choix, effets, apprentissage, refus/conflit/interruption, hasard nécessaire au diagnostic. |
| C03/C05 événements et reprise | Causes durables et détails expirables, versions et états restaurables, protection dernière copie, reprise en pause, concurrence, conversions strictement nécessaires sans écraser les originaux. |
| C01–05 qualité | Preuves ciblées et non-régression, parcours §8 à six, coûts isolés puis réunis, Linux distinct de Safari physique, matériel habituel à documenter, aucun seuil arbitraire. |

## Garanties et limites
112 GD04 et 85 GD05, G01–06, AC01–08, FD01–07, FJ01–08, REC01–07, CR01–10 (>=2/3 chacun en recette finale), GD03-R01–10, ED01–16 et réserves REG01 maintenus. ED01 générateur futur obligatoire, ED02 effets matière futurs obligatoires et origine persistante ; ED03 biologie approfondie suspendue ; ED04–16 selon registre, atelier/archives préservés. Pas de développement de MP03, biologie, générateur de monde ou nouvelle fonctionnalité. Les preuves intégrées seront produites progressivement dans les tranches autorisées, pas présumées réussies.

## Prochaine étape
Préparer le contrat MP02 détaillé et les arbitrages nécessaires avant autorisation distincte. Niveau Codex recommandé : élevé (interfaces interarchitectures, causalité et persistance), à confirmer au contrat ; niveau actuel aucun. Ne pas relancer systématiquement les audits/tests hors CI ; cibler les frontières modifiées et conserver les suites. Aucun lancement automatique.
