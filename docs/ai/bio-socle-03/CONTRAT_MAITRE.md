# MICROCOSME — BIO-SOCLE-03
## Contrat maître R01 — Générateur adulte
29 novembre 2026 — Conception validée G01–G05. Dépôt autorisé. Développement interdit sans autorisation explicite.

## 1. Finalité et références
Microcosme : laboratoire sociologique et anthropologique pour dieux débutants. P1 autonomie, P2 émergence, P3 monde transformable, P4 divinité réciproque, P5 continuité historique. M1 Réguler, M2 Percevoir, M3 Comprendre, M4 Décider, M5 Agir, M6 Apprendre. Aucun septième moteur.

Références : [contrat BIO-SOCLE-01](https://github.com/Thsethse/Microcosme/blob/docs/bio-socle-01/docs/ai/bio-socle-01/CONTRAT.md), [catalogue](../bio-epure-03/l05/CATALOGUE_CARACTERISTIQUES.md), [dépendances](../bio-epure-03/l02/DEPENDANCES_CONDITIONNELLES.md), [clôture](../bio-epure-03/CLOTURE.md). Socle figé : 61983c829563d4d63ad92162f9e1a0deceb39a45.

## 2. G01 — Architecture
Réutiliser adult-resident v2, sans nouveau format par défaut. Neuf familles : base anatomique, ossature, état corporel, pigmentation, morphologie faciale, détails du visage, pilosité, marques naturelles, apparence volontaire. Cascade : base, constitution, état, pigmentation, détails, pilosité/marques, volontaire, validation et enregistrement. Identité fournie à la création, distincte des tirages. Distinguer tiré, conditionné et calculé. Réutiliser solveurs et compositeur. Quatre mécanismes : distribution centrée, choix pondéré, présence puis détails, distribution conditionnelle. Reporter nature/longueur capillaire et prédispositions non représentables.

## 3. G02 — Dépendances
Distinguer compatibilité stricte, influence probabiliste et indépendance. H/F conditionne les modules compatibles et certaines fréquences (ossature, musculature, pilosité), pas un archétype. Largeurs légèrement corrélées, base du pion 100 %. Corpulence, ossature et musculature indépendantes entre elles ; cohérence légère des volumes musculaires ; poitrine non imposée par corpulence. Pigmentations légèrement corrélées, aucune catégorie ethnique, aucune influence sur personnalité ou capacités ; iris naturels uniquement. Morphologie faciale : dimensions voisines légèrement corrélées, indépendantes de pigmentation et corpulence. Détails du visage largement indépendants, solveurs existants ; nez et bouche procéduraux obligatoires, triangle historique interdit, référence sourcils 50 % correspondant à l'ancien 6 %. Pilosité : liaisons chromatiques existantes privilégiées, rasage sans effacement. Marques naturelles largement indépendantes, influence possible de pigmentation sur rousseur. Coiffures indépendantes de H/F. Aucune histoire ou motivation simulée. Toute combinaison autorisée et réalisable doit rester possible malgré sa rareté.

## 4. G03 — Profil expérimental V1
Probabilités individuelles, aucune parité ou quota forcé. Les pourcentages sont des cibles de jeu, non des statistiques biologiques. Les pondérations chromatiques sont nominales avant conditionnement ; mesurer les écarts après conditionnement.

| Famille | Pondérations validées |
|---|---|
| H/F | 50/50 |
| Corpulence | Très mince 5 %, mince 15 %, moyenne 40 %, ronde 25 %, forte 12 %, très forte 3 % |
| Musculature | Faible 25 %, modérée 40 %, marquée 25 %, forte 8 %, exceptionnelle 2 % |
| Axes morphologiques | Proche référence 60 %, variation marquée 30 %, extrême 10 %, par axe |
| Peau | 12 ancrages équiprobables, variations intermédiaires et tonalité |
| Cheveux | Noir 30 %, brun/châtain 35 %, blond 20 %, roux 10 %, gris/blanc 5 % |
| Iris | Brun 40 %, noisette/ambre 20 %, bleu 20 %, vert 15 %, gris 5 % |
| Particularités | Grain de beauté visible 35 %, rousseur 15 %, cernes marqués 12 %, poches marquées 8 %, naissance 5 %, monosourcil 4 %, hétérochromie 2 %, absence sourcils 1 % |
| Coiffure | 119 entrées ordinaires équiprobables parmi les compatibles |
| Pilosité faciale H | Non visible 40 %, légère 25 %, moyenne 25 %, importante 10 % |
| Pilosité corporelle | Variable H/F, zéro possible |

Particularités cumulables. Respecter capacités F existantes. Aucun maquillage, peinture, teinture ou cicatrice par défaut ; aucune marque acquise sans origine. Conserver les capacités de transformation. biology.skin fait autorité. Respecter les 14 clés capillaires naturelles et 8 clés iris naturelles réelles ; ne pas inventer de clés.

### Annexe numérique à compléter avant implémentation
Les seuils des catégories continues, les répartitions intra-famille des clés chromatiques, les coefficients de corrélation, les probabilités des paramètres non spécifiés (dont poitrine, aréoles, détails et pilosité corporelle), la distribution des arrangements/options de coiffure et les tolérances statistiques ne sont pas arbitrés numériquement. Proposer une table exhaustive des champs générés, fixés, absents et dérivés avec domaine, référence, unité, loi et dépendance. Utiliser les domaines canoniques et références existants ; aucun choix silencieux. Soumettre les écarts significatifs au porteur. Ne pas traiter les catégories comme de nouveaux modèles.

## 5. G04 — Identité et persistance
Identifiant unique dans la population, stable, indépendant du nom, de la graine et de l'apparence. Même graine, version du générateur, profil et paramètres : mêmes caractéristiques initiales (hors identité attribuée par le consommateur). Enregistrer les données réelles et provenance ; jamais de nouveau tirage à la restauration. Séparer biologie, physique, acquis, volontaire, historique, génération. Préserver les données latentes pertinentes ; ne pas dupliquer la mémoire H/F de l'atelier dans l'habitant. Transformations ciblées et traçables ; ne pas implémenter T1–T3 dans la scène à ce stade. Une seule source pour portrait/pion/miniature. SVG dérivé, non autorité persistante. Versions données, générateur, profil et rendu distinctes. Les nouveaux profils ne modifient pas les individus existants. Migrations explicites, erreurs diagnostiquées. Pas de biographie structurée ni cycle de vie anticipé.

Point de compatibilité ouvert : generation v2 contient seed et generatorVersion, pas de champ profileVersion indépendant. Proposer un encodage de provenance compatible et non ambigu ou une évolution minimale explicitement approuvée ; ne pas ajouter de clé rejetée par le validateur. Conserver les paramètres effectifs nécessaires à la reproductibilité, y compris via un registre immuable de profils si pertinent. Ne pas confondre provenance et identité.

## 6. G05 — Recette
V01 génération adulte automatique ; V02 conformité adult-resident v2 ; V03 distributions ; V04 dépendances ; V05 déterminisme ; V06 unicité (contrôle au niveau population/consommateur) ; V07 rendu autonome ; V08 sérialisation/restauration individuelle ; V09 aucun tirage à la restauration ; V10 absence d'effet rétroactif ; V11 erreurs explicites ; V12 non-régression atelier, archives et jeu.

10 000 fiches sans rendu, graines fixes et reproductibles, fréquences et domaines contrôlés. Définir avant exécution les tolérances adaptées aux effectifs, aux événements rares et aux dépendances ; publier cibles et observés, distinguer poids nominaux et fréquences effectives. Tester explicitement les cas rares et limites, sans compter sur leur apparition aléatoire. 100 habitants rendus successivement, vérifier les trois représentations, absence d'erreurs et cohérence des données ; les tests automatiques ne prouvent pas la qualité artistique. Planche minimale de 12 adultes : graine choisie ou aléatoire, consultation simple, relance et reproduction. Pas de scène de jeu. Recette Safari iPad physique obligatoire : diversité, cohérence, reconnaissance, esthétique, équilibre. Ajuster d'abord les distributions. Aucun seuil de performance iPad inventé.

Tester données corrompues, doublons d'identité, paramètres invalides, restauration sans appel au générateur, changement de profil, archives H/F à froid, compatibilité historique et suites jeu/atelier. Fournir rapport des tests, limites, PR brouillon, preview et instructions de recette. Aucun merge automatique.

## 7. Exclusions et suite
BIO-SOCLE-04 : scène dédiée, 12 puis 30 adultes (100 facultatif), fiche interactive, T1 musculature, T2 coiffure, T3 cicatrice avec origine, sauvegarde population, cache borné, diagnostics et mesures Safari iPad. Hors SOCLE-03 : intégration jeu, enfants/adolescents/mûrs/anciens, troisième type, croissance, hérédité, métabolisme autonome, vêtements, architecture, comportements sociaux, moteur graphique alternatif.

## 8. Gouvernance et verrou
G01–G05 validés intégralement, garantie diversité incluse. Conception clôturée. BIO-EPURE-03 clôturé sur sa branche de référence : PR #86 et #87 fusionnées, CI 46248784336 et 46248784338 réussie sur le candidat d45ce16371ef8bc0833560ac76b8db2d6d5eae29. Mesures comparatives chronométrées iPad non attestées ; disparition ponctuelle de grains de beauté non reproduite. Ne pas prétendre que ces points sont corrigés. Le dépôt documentaire est autorisé. Préparer l'annexe numérique et la provenance, obtenir validation puis autorisation explicite avant implémentation. Réflexion élevée recommandée. Aucune fusion automatique.
