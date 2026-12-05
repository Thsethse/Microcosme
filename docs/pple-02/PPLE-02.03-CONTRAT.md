# PPLE-02.03 — Contrat minimal validé
C01 — Admission automatique : PR interne ouverte vers main, SHA courant exact, run pull_request du workflow Non-régression de confiance réussi, étapes requises réussies ; vérifier aussi intégrité de la définition CI par rapport à la référence de confiance, refuser forks et ambiguïtés. Déclaration version/entrée statique dans la livraison, validée comme donnée, sans autorisation JSON administrative.
C02 — Deux workflows : CI existante sans droits d'écriture ; publication issue de main sur workflow_run et reprise manuelle run ID/PR/SHA. Ne jamais exécuter code candidat avec privilèges ; lire blobs statiques avec outillage de confiance. Contrôler chemins, liens, tailles, collisions, empreintes. Permissions minimales par job. Pas de secrets personnalisés.
C03 — Archive Releases dédiée aux previews, distincte des releases fonctionnelles, ZIP et manifeste PR/SHA complet/run/attempt/entrée/empreintes. Identité par PR et SHA complet. Jamais écraser un paquet différent ; relance idempotente. Conserver références sources si nécessaires à reconstruction. Pas de commit preview sur main.
C04 — Pages natif : assembler site de référence main et archives actives, conserver tous chemins historiques et fichiers utiles, refuser collisions. Sérialiser archivage/assemblage/déploiement et traiter aussi les mises à jour main ; aucun déploiement concurrent legacy. Mesurer taille décompressée, alerte 500 Mo, arbitrage 700 Mo, arrêt proposé 800 Mo. Pas de purge automatique. Vérifier URL publique, manifeste et démarrage ; rapport CI/PR avec lien seulement après succès. URL stable tant que version hébergée, jamais réattribuée.
C05 — Sauvegardes : vérifier IndexedDB, localStorage, verrous et autres espaces utilisés ; namespace par identité immuable pour futures livraisons, sans effacer anciennes données. MP06-R02 SHA intact : vérifier absence de collision avec versions existantes ; si isolation exige transformation, arrêter et soumettre dérogation/adaptation tracée, aucune modification silencieuse. Isolation accidentelle, pas frontière de sécurité entre scripts de même origine.
C06 — Migration : préparer PR infrastructure séparée, tests locaux et CI sans publication ; autorisation distincte pour fusion infrastructure, configuration Pages et premier déploiement. Reprendre run 47459260330, PR106 SHA 5c1f12c6ce7ab2647e0f536cea832ac7d474eacc, entrée preview/mp06-dev/index.html. Ne pas fusionner PR106. Préserver PPLE-01 jusqu'à validation, neutraliser concurrence au basculement autorisé, retrait ultérieur distinct. Retour arrière documenté, sans supprimer archives ni historique.
C07 — Exploitation : zéro manipulation administrative par livraison, diagnostic clair et relance technique ; aucun abonnement ni coût variable non maîtrisé. Une configuration initiale éventuellement nécessaire, à autoriser. Publication n'est jamais validation fonctionnelle.

## Réserves ciblées
RT01 : arbre Git candidat non tronqué 180679592 octets (pas taille site), packager existant scripts/pple/publish.py et scripts/package-mp04.py réutilisable ; reconstruction à démontrer.
RT02 : permissions natives identifiées, paramètres Pages/environnement non lisibles par connecteur ; rulesets retourné vide, ne prouve pas absence de protections. Configuration effective à confirmer.
RT03 : play.mjs MP05 et MP06 utilisent noms fixes microcosme-mp05-r01 et microcosme-mp06-r02 ; saves.mjs MP04 utilise IndexedDB et Web Locks. Isolation par SHA non démontrée. Recette obligatoire.
RT04 : PR106 ouverte interne, run exact réussi, événement pull_request et chemin tests.yml confirmés. Reprise à démontrer.

## Retour original PPLE-02.03-R01

C01 — Validé

C02 — Validé

C03 — Validé

C04 — Validé

C05 — Validé

C06 — Validé

C07 — Validé

Remarques : Aucune
