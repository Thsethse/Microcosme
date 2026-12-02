# MP02.05-R01 — Contrat minimal de persistance
Statut : 6/6 validés, option A, sans réserve. Sources : [MP01 QT05/C05](PRODUCTION_MP01-R01_RAPPORT.md), [D03/D04](PRODUCTION_MP01-R01_VALIDATION_R02.md), [FD06](GD-05.02-R01_FONDATIONS.md), [migration](PRODUCTION_MP02_DOSSIER_MIGRATION.md), contrats MP02.01–04. Aucun nouvel audit.
## Acquis et limites
Village v7 : normalisation, copie recovery, pause, mais IDs numériques et RNG non conservé. I1/V1 : validation, RNG, import en pause, traces bornées ; deux acteurs. Atelier/résident v2 : lecteurs spécialisés et archives H/F ; POP : écriture groupée et détection de contenu changé, pas exclusion simultanée garantie. V4 recrée scène à froid. Réemploi ciblé, aucune migration historique obligatoire.
## Arbitrages
| ID | Option A recommandée | Alternative B | Justification |
|---|---|---|---|
| A01 | Instantané logique cohérent de partie : territoire identifié/versionné et mutations, identités/apparences v2/origines, positions, état actif, intentions, acquis, relations/croyances présentes, jalons et références, temps, compteurs, RNG, état joueur/progression effectivement implémentés ; projections reconstructibles exclues | Sauvegardes autonomes par système sans frontière commune | D03/D04, éviter mélange de dates ; format physique ouvert |
| A02 | Sauvegarder à frontière validée, autosauvegarde aux jalons et cadence raisonnable, sauvegarde explicite possible ; demande pendant action attend frontière ou capture dernier état cohérent ; reprise sans double effet | Capturer n'importe quel état intermédiaire ou uniquement fermeture | CT09, fermeture navigateur non fiable ; fréquence et support ouverts, perte depuis dernier instantané signalable |
| A03 | Valider candidat complet et références avant adoption, protéger dernière copie exploitable, échec explicite, conserver original corrompu si possible sans écrasement ; bloquer écriture destructive si protection impossible | Écraser directement puis réparer | G04, quota, interruption ; pas de garantie absolue contre effacement navigateur |
| A04 | Reprise en pause sans rattrapage, restaurer état logique et hasard, reconstruire rendu ; préférences de vue séparées et non bloquantes, rejeu ciblé distinct | Rejouer tout historique ou simuler absence | D04 déjà acquis, arbitrage limité à modalités ; pas de temps hors ligne |
| A05 | Enveloppe versionnée, lecteurs historiques préservés, conversions strictement nécessaires explicites et validées sans écraser sources ; réutiliser créations physiques compatibles, aucun import automatique de parties anciennes, version inconnue refusée sans perte | Convertir automatiquement toutes archives/parties | D03/D04 ED16, inconnus non inventés ; pas de nouveau format physique imposé |
| A06 | Une autorité d'écriture par partie ; second onglet lecture seule ou refus d'écriture tant que conflit non résolu ; détecter révision obsolète, empêcher écrasement concurrent, signaler perte de droit ; transfert explicite sûr | Dernière écriture gagne ou simple comparaison non atomique | POP limite attestée ; mécanisme navigateur à éprouver Safari, aucune promesse de verrou déjà disponible |
## Contrat logique
Capturer état cohérent versionné, valider références et invariants, publier sans détruire dernier état exploitable, restaurer en pause, préserver sources et distinguer projections, signaler échecs et conflits. Export/import de partie complète comme copie portable candidate validée, sans remplacement silencieux ; stockage local ne garantit pas pérennité contre effacement externe. Pas de cloud, comptes, synchronisation multiappareils, format exact, fréquence, quota, nombre de secours ou politique de verrou imposés. Rejeu ciblé mêmes entrées/versions/état, pas historique exhaustif.
## Preuves futures
P01 aller-retour six fondateurs trois modes, identité/physique/origine, monde muté, intentions/acquis/relations et état joueur présent ; P02 interruption avant/après mutation, reprise sans double effet ni état partiel ; P03 fichier incomplet, version inconnue, référence cassée, quota/écriture bloquée : dernière copie exploitable préservée et erreur lisible ; P04 pause sans rattrapage, RNG et prochains résultats pertinents identiques à entrées égales ; P05 archives H/F et lecteurs historiques inchangés, conversion nécessaire non destructive, export/import complet ; P06 deux onglets et révision obsolète, absence d'écrasement concurrent ; P07 non-régression et coût stockage/validation/reprise sur iPad physique distinct Linux. Aucun test exécuté. Codex futur élevé, actuel aucun.

## Retour original du porteur
> Retour MP02.05-R01 :
> A01 — Validé — option A
> A02 — Validé — option A
> A03 — Validé — option A
> A04 — Validé — option A
> A05 — Validé — option A
> A06 — Validé — option A
> Remarques : Aucune
> Formalise mes arbitrages dans GitHub conformément au protocole documentaire permanent, actualise le document directeur MP02 et vérifie leur concordance. Si tous les arbitrages sont validés, passe à MP02.06 — Qualité. Aucun développement, aucune fusion ni mission Codex.

Six options A acquises ; P01–P07 restent à produire.
