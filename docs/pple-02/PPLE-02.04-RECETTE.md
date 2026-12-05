# PPLE-02.04 — Recette proposée
R01 CI échec, fork, SHA obsolète, workflow altéré : aucune publication.
R02 CI valide : paquet exact, manifeste et empreintes ; archive durable, aucun changement main fonctionnel.
R03 Relance même SHA : pas de doublon ni écrasement ; collision rejetée.
R04 Assemblage deux versions, mise à jour main et concurrence : URLs et contenus historiques préservés, pas de perte de version ; seuils testés.
R05 Permissions minimales, absence secrets personnalisés, aucun code candidat exécuté en job privilégié ; configuration effective vérifiée après autorisation.
R06 Safari iPad : ouvrir URL MP06-R02, démarrage, interaction, rechargement ; vérifier manifeste et SHA ; aucune validation fonctionnelle MP06 implicite.
R07 Safari iPad : sauvegarder dans deux previews, recharger chacune, vérifier données et verrous indépendants, préserver anciennes sauvegardes ; si impossible pour SHA intact, bloquer et arbitrer.
R08 Reprise run 47459260330 sans changement SHA PR106 ; rapport lien public après vérification ; PR106 ouverte.
R09 Simuler échec archive/déploiement, reprise et rollback documenté ; vérifier aucune publication concurrente PPLE-01.
R10 Porteur valide chaîne uniquement ; retrait ancien système et retour MP06 après autorisations distinctes.
