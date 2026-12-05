# PPLE-02.01 — Diagnostic initial

2026-12-05. Dépôt public Thsethse/Microcosme, main, taille déclarée 100523 Ko, auto-merge désactivé. PR #106 ouverte, SHA 5c1f12c6ce7ab2647e0f536cea832ac7d474eacc, CI Non-régression réussie (run 47459260330, job 3 min 43 s). Référence documentaire MP06 : 533183c67c95e2629c888a6e3f33f66cfa9ee052, docs/mp06.

Workflows inspectés : .github/workflows/tests.yml et pple.yml. PPLE-01 : workflow_run ou dispatch, admission PPLE_APPROVALS, paquet et empreintes, smoke Chromium/WebKit, environnement pple-publication, GitHub App PPLE_APP_ID et PPLE_APP_PRIVATE_KEY, commit additif main, Pages par branche, vérification publique. Erreur 403 rapportée par Codex, non reproduite directement. Branche gh-pages absente lors de la lecture. Dépendances administratives, répétition des tests navigateur, croissance Git et publication globale constituent les principaux problèmes. Inventaire initial : dizaines de répertoires preview, 124 artefacts Actions, paquet récent 955996 octets, artefact Pages récent 136024369 octets. Les tailles compressées ne mesurent pas la taille du site décompressé.

Réserves : paramètres Pages, variables, environnement et facturation non accessibles directement ; URL historiques non testées individuellement. Aucun audit exhaustif. Les limites tarifaires doivent être confirmées sur sources officielles lors de 02.02.

## Retour original PPLE-02.01-R01
A01 — Validé
A02 — Validé
A03 — Validé
A04 — Validé
A05 — Validé
A06 — Validé
A07 — Validé
A08 — Validé

Remarques : Aucune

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

Références : https://github.com/Thsethse/Microcosme/pull/106 ; https://github.com/Thsethse/Microcosme/actions/runs/47459260330 .
