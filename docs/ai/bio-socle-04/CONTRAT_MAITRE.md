# BIO-SOCLE-04 R01 — Contrat maître
Validé intégralement par le propriétaire le 29 novembre 2026. Arbitrages S04-A à E R01 : 28/28. Développement isolé autorisé par la demande de préparation de mission ; aucune fusion de code autorisée.
## Finalité
Première population expérimentale persistante, indépendante du jeu principal. Références : DOSSIER_MIGRATION.md et ../bio-socle-03/{CLOTURE,CONTRAT_MAITRE,ANNEXE_NUMERIQUE_R01,PROTOCOLE_RECETTE_R01,RAPPORT_DEV_R01}.md.
Conserver adult-resident v2, bio-socle-03.gen@1, bio-socle-03.adulte@1.0.0, bio-epure-03-l04-svg@1. Réutiliser les API existantes. Identité, provenance, paramètres latents, archives atelier et compatibilités intacts. Coiffures ordinaires indépendantes H/F, profil inchangé.
## A — Scène
A1 Clairière statique 2D orthographique, terrain simple, pions frontaux immobiles naturellement espacés, sans décor interactif ni nouveau biome.
A2 12 adultes puis 30 ; 100 facultatif. Pas de quotas H/F.
A3 Glisser un doigt pour caméra, pincement zoom, toucher habitant pour sélectionner, bouton Vue globale ; pas de minimap.
A4 Fiche latérale en paysage iPad, scène visible, sélection directe d'un autre habitant, trois représentations.
A5 Omniscience limitée aux données existantes et interventions expérimentales, pas de pouvoirs divins de jeu.
## B — Persistance
B1 Identifiants uniques de population et habitants indépendants des graines, noms et apparences ; même graine reproduit les traits initiaux selon le contrat 03, pas les identités.
B2 Agrandir de 12 à 30 en ajoutant 18, conserver identités, données, positions et transformations des 12 ; pas de naissance ou immigration simulée.
B3 Enveloppe population v1 : identité, graine, version, résidents v2 complets, référence de scène et positions. Préserver provenance et données latentes ; SVG dérivés non persistés.
B4 Sauvegarde locale automatique après chaque modification validée, export/import JSON sur iPad. Restauration intégrale sans rappel du générateur.
B5 Confirmation avant nouvelle population remplaçant l'existante ; validation intégrale avant remplacement par import, refus doublons et fichiers invalides sans perte. Signaler échec de stockage. Pas de cloud ni gestionnaire multiparties.
## C — Fiche
C1 Connaître, Transformer, Historique ; portrait, pion, miniature issus des mêmes données.
C2 Lecture ordinaire compréhensible et détaillée dépliable ; couleurs nommées ; aucune biographie, personnalité ou âge précis inventés.
C3a T1 commande globale musculature, volumes compatibles avec base anatomique, sans changer corpulence, ossature ni autres traits.
C3b T2 choix catalogue ordinaire compatible, couleur naturelle et autres traits conservés, paramètres latents préservés.
C3c T3 ajout cicatrice visible, origine intervention expérimentale du joueur ; aucun accident fictif.
C4 Prévisualiser puis appliquer ou annuler ; annulation sans mutation, application ciblée, actualisation des vues, historique et sauvegarde ; aucun nouveau tirage.
C5 Journal chronologique : création et transformations, nature, ordre, champs et valeurs avant/après, origine. Vérifier structures v2 ; toute extension nécessaire exige arbitrage préalable, pas de moteur historique universel.
## D — Rendu
D1 Pions nécessaires à la scène, portraits et miniatures à la demande.
D2 Réutiliser dessins, cache borné ; caméra/zoom sans recalcul d'apparence ; capacité fondée sur mesures.
D3 Invalidation ciblée, instances SVG isolées ; utiliser DOM SVG normalisé, pas fragment historique brut comme XML autonome.
D4 Rendu existant sans nouveau moteur ni dégradation artistique ; optimisation supplémentaire seulement après diagnostic et arbitrage.
D5 Mesurer génération, premier affichage, navigation, sélection, transformation, cache et mémoire si accessible ; froid/chaud ; iPad physique 12 puis 30, 100 facultatif. Seuils après mesures et avant recette finale.
## E — Validation
E1 Parcours continu en huit étapes (voir protocole).
E2 V01–V12 et non-régression.
E3 Comparaison des données avant/après, seuls champs autorisés et historique changent ; autres habitants intacts.
E4 Panneau diagnostic intégré, rapport copiable.
E5 Validation qualitative propriétaire sur iPad.
E6 PR brouillon, CI, preview, mesures physiques, arbitrage seuils, recette finale, accord explicite avant fusion et clôture.
## Garanties
G01 identité continue ; G02 intégrité des données ; G03 histoire persistante ; G04 cohérence des trois vues ; G05 isolation du jeu et de ses sauvegardes. Respect P1–P5 et M1–M6 sans implémenter de simulation supplémentaire.
## Exclusions
Déplacements autonomes, besoins, comportements, social, reproduction, hérédité, vieillissement, enfants, troisième type, vêtements, objets, architecture, génération du monde, refonte artistique, nouveau moteur, foi/pouvoirs divins, intégration jeu principal. Générateur de monde : perspective non autorisée.
## Points ouverts
Compatibilité journal v2, capacité cache, seuils iPad, disponibilité mesure mémoire. Ne pas inventer de résultats. Surveiller anomalie historique non reproduite du grain de beauté.
