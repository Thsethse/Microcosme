# PPLE-02 — Document directeur

Ouverture : 2026-12-05. Chantier transversal indépendant de MP06. Objectif : URL jouable Safari iPad après CI, sans administration récurrente. Publication ≠ validation fonctionnelle ; fusion uniquement sur autorisation explicite.

## Arbitrages PPLE-02.01-R01
| Réf. | Décision | État |
|---|---|---|
| A01 | Publication automatique des PR internes éligibles après CI réussie, sans autorisation individuelle ; fusion distincte | Validé |
| A02 | Aucun ajout des nouvelles previews à main | Validé |
| A03 | PR, SHA exact, CI et URL immuable | Validé |
| A04 | Préserver les previews existantes et leurs URL sans migration destructive | Validé |
| A05 | Distinguer disponibilité immédiate, conservation documentaire et archivage jouable des jalons | Validé |
| A06 | Aucun abonnement supplémentaire ni facturation variable non maîtrisée ; arbitrage distinct avant paiement | Validé |
| A07 | PR internes éligibles, séparation des permissions, aucun code non fiable exécuté avec secrets ou droits privilégiés | Validé |
| A08 | Comparer GitHub Pages natif et Cloudflare Pages sans présumer du maintien de PPLE-01 | Validé |

Remarques originales du porteur : « Aucune ».

## Progression
- 02.01 : diagnostic initial et principes validés ([diagnostic](PPLE-02.01-DIAGNOSTIC.md)).
- 02.02 : architecture validée ([décisions](PPLE-02.02-ARCHITECTURE.md)).
- 02.03 : contrat minimal et mission unique validés.
- 02.04 : implémentation et recette après autorisation distincte, PR #106 comme premier cas.
- 02.05 : clôture et retour MP06.

## Restrictions
Autorisation actuelle : documentation et étude uniquement. Aucun développement, modification infrastructure, fusion, publication ou lancement Codex.

## PPLE-02.02-R01 — Décisions validées
B01 — Validé : GitHub Pages natif.
B02 — Validé : archives GitHub Releases.
B03 — Validé : CI et workflow de confiance, permissions minimales, retrait PPLE-01 après validation.
B04 — Validé : URL immuable par livraison et manifeste PR/SHA/CI.
B05 — Validé : conservation initiale, seuils 500/700/800 Mo décompressés, aucune suppression historique automatique.
B06 — Validé : isolation des sauvegardes Safari.
B07 — Validé : migration non destructive, PR #106 sans fusion ni modification fonctionnelle.
Remarques originales : Aucune.

## PPLE-02.03 — C01-C07 validés
[Contrat minimal](PPLE-02.03-CONTRAT.md) · [Recette](PPLE-02.04-RECETTE.md) · [Mission Codex définitive non lancée](PPLE-02.03-MISSION-CODEX.md). RT01/RT04 solutions identifiées ; RT02/RT03 restent à démontrer. Aucun changement infrastructure.

## Retour original PPLE-02.03-R01

C01 — Validé

C02 — Validé

C03 — Validé

C04 — Validé

C05 — Validé

C06 — Validé

C07 — Validé

Remarques : Aucune

Conception clôturée : 22/22 arbitrages validés. PPLE-02.04 en attente de lancement explicite de la mission. Réserves techniques à démontrer lors de la réalisation et recette ; aucune fusion ni publication autorisée.

## PPLE-02.04 — Réception R01 et correction R02
D01-D03 validés, remarques originales : Aucune. R01 acceptée avec réserves ; correction limitée autorisée, mission non lancée. [Arbitrages](PPLE-02.04-ARBITRAGES-R01.md) · [Mission R02](PPLE-02.04-MISSION-CODEX-R02.md). Aucune fusion, basculement ni publication autorisés.

## Retour original PPLE-02.04-R02
E01 — Validé
E02 — Validé
E03 — Validé

Remarques : Aucune

R02 acceptée, réserves de mise en service acceptées sans clôture. Fusion conditionnelle PR107 SHA 276da92bb557d63238b2a76d74e5435f29f0d879 uniquement si CI et absence de publication prématurée garanties. Aucun basculement, archivage distant, publication ni modification PR106.

## Intégration R02
PR107 fusionnée après E01-E03, SHA source 276da92bb557d63238b2a76d74e5435f29f0d879, commit main 5c1d4b266889643e9719cd69b60a53925ce600b1. PPLE-01 actif avant fusion, verrou natif exige sa désactivation et Pages workflow. CI post-fusion 47525579800 et Pages historique 47525579151 déclenchées automatiquement, résultats définitifs non confirmés. PR106 ouverte, SHA inchangé. Basculement non autorisé ; suivre PPLE-02.05-EXPLOITATION-R01.md sur main après CI. Aucun archivage ni publication de nouvelle preview lancé.

## Validation post-fusion définitive
CI 47525579800 et Pages 47525579151 réussies. PPLE-02 47525876875 : plan seul, archivage/déploiement ignorés ; PPLE-01 47525876946 publication ignorée ; Releases vide. PR106 inchangée. [Validation et préparation](PPLE-02.04-VALIDATION-POST-FUSION.md). Basculement en attente d'autorisation distincte.

## Basculement administratif — 5 décembre 2026
Porteur : « Je valide la configuration administrative de PPLE-02. Formalise le basculement dans GitHub et je t'autorise à lancer la première reconstruction du site historique avec PPLE-02, sans publier MP06-R02. Vérifie le déploiement et la préservation des anciennes previews. Aucun développement ni lancement Codex. Ne modifie pas la PR #106. »
Captures : PPLE-01 disabled manually, neuf runs terminés (confirmés API) ; Pages source GitHub Actions enregistrée, ancien mode main /root ; environnement github-pages main seul, aucun tag, reviewer ni timer, aucun secret ni variable d'environnement. Configuration validée par porteur ; permissions effectives à démontrer. Reconstruction historique autorisée, champs run_id/pr/source_sha vides. Connecteur sans action de dispatch : lancement manuel par porteur nécessaire. Publication MP06 interdite.

## Première reconstruction native réussie
Run manuel 47531571167 (#2), main 5c1d4b266889643e9719cd69b60a53925ce600b1 : plan, assemble, deploy, verify success ; contrôle fichiers publics réussi, smoke candidat ignoré (reconstruction). Releases vide, PPLE-01 disabled_manually, PR106 ouverte SHA inchangé. Permissions reconstruction/déploiement démontrées ; archivage distant candidat et recette physique restent à démontrer. Publication MP06 non autorisée.

## Recette physique historique
Retour original du porteur : « Les trois preview fonctionnent ». Témoins : accueil, MP03-R02, MP05-R01. Accès confirmé sur iPad ; pas de recette fonctionnelle exhaustive. Reconstruction historique acceptée. Publication MP06-R02 en attente d'autorisation distincte ; archivage distant et isolation physique restent à démontrer.
