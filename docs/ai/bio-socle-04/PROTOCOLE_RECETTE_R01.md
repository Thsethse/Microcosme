# BIO-SOCLE-04 — Recette R01
## Parcours physique
1. Créer 12 adultes. 2. Déplacer caméra, pincer, vue globale. 3. Sélectionner plusieurs habitants, lire fiche et trois vues. 4. Sur un individu appliquer T1, T2, T3 ; tester annulation. 5. Consulter historique et origines. 6. Agrandir à 30, vérifier les 12 et leurs positions. 7. Exporter JSON, fermer Safari, rouvrir et vérifier sauvegarde locale. 8. Importer JSON et retrouver exactement les données exportées ; tester import invalide sans perte.
## Vérifications obligatoires
- V01 génération : 12 adultes valides, identités distinctes, profil 03 inchangé.
- V02 identité : aucun doublon ni mutation involontaire ; graines indépendantes des identités.
- V03 navigation : gestes, sélection directe, retour global, fiche latérale.
- V04 trois vues cohérentes, mêmes données, isolation SVG.
- V05 T1 : volumes compatibles seulement, autres champs intacts.
- V06 T2 : coiffure compatible, couleur naturelle, visage, grains de beauté et latents conservés.
- V07 T3 : cicatrice visible, origine explicite, autres données intactes.
- V08 historique ordonné, avant/après, origine, persistance ; annulation sans événement.
- V09 agrandissement : 12 résidents et positions strictement conservés, 18 ajoutés.
- V10 sauvegarde locale et export/import à froid : égalité des données, aucune régénération.
- V11 invalides, doublons, versions incompatibles, erreurs stockage : message et état préservé ; confirmation remplacement.
- V12 cache borné, rendu à la demande, invalidation ciblée, instances indépendantes, caméra sans recalcul d'apparence.
Comparer données avant/après chaque transformation, y compris les autres 29 résidents ; autoriser uniquement champs ciblés et historique. Exécuter tous tests atelier et jeu existants, CI et tests tactiles Chromium/WebKit. Distinguer preuves automatisées et physiques.
## Diagnostic
Rapport copiable : effectif, pions affichés, génération, premier affichage, fluidité navigation, ouverture fiche, actualisation individuelle, occupation cache, mémoire si accessible. Mesures froid/chaud à 12 puis 30, 100 facultatif. Indiquer appareil, navigateur, méthode, unités et limites. Pas de seuil arbitraire ; arbitrage après mesures physiques avant recette finale.
## Questionnaire propriétaire
Individus distincts ? Navigation naturelle ? Reconnaissance facile ? Fiche et transformations compréhensibles ? Confiance dans persistance ?
## Clôture
PR brouillon, rapport V01–V12 avec preuves et anomalies, non-régression, CI réussie, preview iPad, mesures physiques, seuils validés, recette finale et accord explicite avant fusion. Aucun résultat présumé.
