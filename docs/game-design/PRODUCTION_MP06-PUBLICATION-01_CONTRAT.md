# MP06-PUBLICATION-01 — Contrat de réalisation
PPLE-01 validé ; préparation autorisée. PR103 ouverte draft, head 1c2af2254519a50f89fce576ef2a2a79514c7eaf, CI373 run 47435797319 success, job tests success. Aucun changement fonctionnel.
## Exigences
P01 — Réutiliser Pages et infrastructure existante si compatible ; identifier les vrais chemins et mode de déploiement avant modification (tentatives pages.yml/ci.yml 404, non vérifiés).
P02 — Déclenchement automatique pour livraison fonctionnelle/corrective explicitement identifiée et autorisée, après CI réussie sur SHA exact ; reprise manuelle contrôlée pour livraison déjà réussie. Ne pas publier toutes les PR indistinctement.
P03 — Paquet autonome issu du SHA exact, dépendances/assets complets, chemins relatifs compatibles sous-répertoire ; manifeste SHA, PR, version, empreintes SHA256 fichiers ; URL immuable par livraison/SHA.
P04 — Préserver production et toutes previews historiques octet pour octet ; inventaire avant/après, aucune suppression/écrasement ; sérialiser publications et déploiements, arrêt en cas de conflit.
P05 — Séparer construction non privilégiée et publication privilégiée ; workflow de confiance, permissions minimales, pas d'exécution de code PR avec secrets ou token d'écriture, refuser sources non autorisées, valider chemins/archives et provenance, pas de pull_request_target exécutant code PR.
P06 — Vérifier CI exacte, intégrité, déploiement Pages réussi, HTTP et dépendances, smoke navigateur ; lien direct dans rapport/PR, aucune certification iPad physique.
P07 — Échec explicite sans annonce de preview prête ; retry idempotent, pas d'écrasement ; documenter procédure et limites.
P08 — Première cible PR103 SHA exact, sans modification de sa branche ; workflow pérenne dans PR infrastructure séparée, aucune fusion sans autorisation. Si activation nécessite workflow sur branche par défaut, signaler et demander autorisation distincte pour fusion infrastructure uniquement ; proposer publication initiale via mécanisme existant sûr si possible, sans contourner protections.
## Recette
T01 succès SHA exact ; T02 CI échec/mauvais SHA refus ; T03 historique/production identiques ; T04 collision/concurrence et retry ; T05 paquet/manifeste/assets/URL ; T06 permissions et provenance ; T07 livraison corrective automatique ; T08 première preview MP06 et accès HTTP/navigateur après activation. Tests non exécutés. Niveau Codex élevé recommandé. Aucun lancement, fusion ou publication par cette préparation.
