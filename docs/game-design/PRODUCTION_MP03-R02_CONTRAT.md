# MP03-R02 — Recette R01 et contrat correctif
Statut : recette fonctionnelle R01 validée par le porteur ; A01–A03 R02 validés intégralement. Correction préparée, non autorisée à démarrer. PR technique #99, source R01 55bbef8628f8ce5d584130afa2595264d6f35861. Publication isolée sur main 1fa02858341ec3c54b67ca2197d2d16bb93feb45 ; CI349 et Pages133 réussies ; manifeste référence le commit source, empreintes non recalculées indépendamment.
## Retour original R01
> Retour recette physique MP03-R01 :
> R01 — Territoire : OK
> R02 — Habitants : OK
> R03 — Inspection : OK
> R04 — Simulation : OK
> R05 — Navigation : OK
> R06 — Transformation du monde : OK
> R07 — Sauvegarde : OK
> R08 — Continuité : OK
> Remarques : Le déplacement x1 est vraiment case par case et manque,forcément de fluidité. Peut être qu’avec le zoom on pourrais se rapprocher d’avantage des pions. Et on devrait pouvoir zoomer sans abandonner le suivi automatique du pion

Huit contrôles déclarés OK ; détails matériels, orientations, mesures et répétitions non renseignés, ne pas les présumer.
## Arbitrages R02
- A01 : interpolation visuelle continue adaptée au pas de simulation (600 ms / vitesse, interpolation R01 fixe 144 ms). Conserver cadence logique, décisions, règles de déplacement, identité, sauvegarde ; respecter pause et réduction des animations. Vérifier transitions ×1/×4 sans saut ni retard accumulé.
- A02 : tester zoom maximal ×6 au lieu de ×3, sous réserve de fluidité iPad. Limiter le changement au parcours MP03 et préserver les autres previews.
- A03 : zoom pincement et boutons +/− maintiennent le suivi, centré sur l'habitant, avec rapprochement choisi ; déplacement manuel, vue d'ensemble et arrêt explicite interrompent le suivi.
## Retour original R02
> Retour MP03-R02 :
> A01 — Validé
> A02 — Validé
> A03 — Validé
> Remarques : Aucune

## Recette corrective
T01 : déplacements continus à ×1 et ×4, pause/reprise et changement de vitesse, aucune modification logique.
T02 : zoom jusqu'à ×6, boutons et pincement, lisibilité et fluidité.
T03 : suivi conservé pendant les zooms ; niveau choisi conservé ; détachement par déplacement manuel, vue d'ensemble et arrêt explicite.
T04 : non-régression R01, sauvegardes et anciennes previews préservées, tests automatisés et recette physique distincts.
Périmètre strict : trois corrections de présentation/navigation ; aucun nouveau moteur, biologie, gameplay ou refonte. Publier une preview R02 isolée et manifeste selon le protocole permanent, après autorisation de lancement et de publication. Aucune fusion sans autorisation distincte.