# BIO-SOCLE-04 — Dossier de migration R01
29 novembre 2026. Conception à ouvrir, aucun développement autorisé.
## Socle
Branche docs/bio-socle-04 issue de f681670fae1ad47ec8ea2524e57a148bd2254112. [Clôture SOCLE-03](../bio-socle-03/CLOTURE.md), [rapport](../bio-socle-03/RAPPORT_DEV_R01.md), [contrat](../bio-socle-03/CONTRAT_MAITRE.md), [annexe](../bio-socle-03/ANNEXE_NUMERIQUE_R01.md), [protocole](../bio-socle-03/PROTOCOLE_RECETTE_R01.md). PR #89 fusionnée ; CI 46266135442 et 46266135348 réussie ; preview validée globalement par le porteur. Conserver adult-resident v2, gen@1, profil adulte@1.0.0, rendu l04-svg@1, provenance et identité. Réutiliser les APIs existantes ; pas de régénération à la restauration.
## Finalité déjà validée
Première population expérimentale dans une scène isolée, 12 puis 30 adultes, 100 facultatif. Observer simultanément les habitants, sélectionner un individu, consulter sa fiche et ses trois représentations. Tester T1 musculature, T2 coiffure, T3 cicatrice avec origine traçable ; changements ciblés sans perte d'identité ou des autres données. Sauvegarder et restaurer la population entière. Cache borné et mesures réelles Safari iPad. Aucune intégration au jeu principal à ce stade.
## Arbitrages proposés (non validés)
S04-A : scène minimale, disposition, navigation tactile et sélection ; choisir entre grille et espace local statique avant toute simulation.
S04-B : identité de population, attribution d'IDs, schéma enveloppe de sauvegarde (ne pas modifier v2 par défaut), version, import atomique, erreurs, doublons, conservation des individus.
S04-C : fiche individuelle et commandes manuelles T1–T3, traçabilité, règles de compatibilité et données latentes, origine de cicatrice ; aucun éditeur complet.
S04-D : rendu à la demande, cache borné, invalidation ciblée, instances SVG distinctes, métriques froid/chaud et mémoire si accessible ; seuils à décider après mesures physiques. Utiliser DOM SVG normalisé, ne pas traiter le fragment brut historique comme XML autonome.
S04-E : recette 12 puis 30, 100 si utile ; sélection, transformations, export/import à froid, identité et égalité des données non touchées, comparaison trois vues, non-régression, CI et validation physique avant fusion.
## Questions ouvertes
Disposition et échelle de la scène, contrôles tactiles, représentation de l'historique T3 dans v2, format de sauvegarde population, stratégie de cache, critères de fluidité et de mémoire. Les mesures Linux du SOCLE-03 ne sont pas des performances population iPad. Incident ancien des grains de beauté non reproduit : surveiller sans correction présumée. Le porteur a remarqué l'absence de distinction H/F pour les coiffures ; conforme au profil actuel. Piste future : influences biologiques, culturelles ou individuelles, aucune modification validée.
## Exclusions
Pas de simulation sociale, croissance, hérédité, enfants, troisième type, vêtements, architecture, nouveau moteur, révision artistique ou modification du profil initial sans arbitrage. Respecter P1–P5 et M1–M6.
## Première action dans le prochain chat
Lire ce dossier et les références, vérifier le socle, proposer un arbitrage accessible S04-A sur la scène et l'expérience du joueur. Puis avancer par décisions groupées B–E, contrat maître après validation. Aucun code, aucune mission de développement, aucune fusion automatique. Les choix proposés ici ne sont pas des exigences validées.
