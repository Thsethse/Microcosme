# BIO-EPURE-03 — Contrat lot 04 : pigmentation globale
Arbitrages A01–A06 validés explicitement par le porteur. Lot03 preview validée. Base PR #83 e9e3b4d6074c3f4247ef2cd2dcd1599e487ff12e. Contrat maître et BIO-SOCLE-01 restent normatifs. R01 seule autorisée; R02 nécessite validation visuelle et autorisation distincte.
## A01 Palette
Ordre, noms, hex exacts, identifiants stables 01–12 :
01 Ivoire rosé #f5e1d3
02 Beige rosé #edcbb8
03 Beige pêche #e5bba0
04 Beige doré #dbbf88 (historique)
05 Beige chaud #cfa77e
06 Beige ambré #bc906b
07 Brun clair #aa7955
08 Brun cuivré #956447
09 Brun chaud #805039
10 Brun profond #69402e
11 Brun sombre #503126
12 Brun intense #38241e
Création : section Pigmentation de la peau, nuancier ordonné, noms explicites et aperçu, deux curseurs.
## A02 Pigmentation
0–100%, pas interface 0,1%, douze ancrages équidistants i*100/11 (i=0..11), interpolation continue. Sélection référence positionne exactement l'ancrage, sans arrondi interne; 04=300/11. Nuancier et curseur représentent même donnée. Méthode d'interpolation à éprouver, RGB des maquettes non normative. Pas de dépassement des bornes.
## A03 Tonalité
0–100%, pas1%, rosée à 0, naturelle à 50, dorée à 100. Variation subtile adaptée à pigmentation, clarté sensiblement constante; amplitude et méthode à valider sur planche réelle. 50 restitue exactement couleur issue de pigmentation. Choix nuancier remet tonalité à 50; déplacement pigmentation conserve tonalité; rétablissement tonalité seule à 50 possible.
## A04 Propagation
a. Aplat commun visage, oreilles, cou, tronc, membres.
b. Dériver contours, reliefs osseux/musculaires, ombres, plis, nez, lèvres naturelles, paupières, cernes/poches, aréoles/mamelons, marques selon type, cicatrices selon maturation. Préserver tous paramètres locaux, formes, intensités, positions, identifiants et réglages. Aucun reset.
c. Cheveux, sourcils, barbe/moustache, pilosité corporelle, iris/pupilles, blanc des yeux, pigments maquillage indépendants; composition maquillage sur peau peut varier naturellement, pigment et paramètres inchangés.
d. DA actuelle, aplats/contours, aucun nouvel effet de lumière, lisibilité sur extrêmes, rendu historique exactement préservé à 04/50, mêmes règles portrait/corps/miniature. Règles communes plutôt que douze palettes manuelles; coefficients ouverts à validation.
## A05 Données et archives (intégration R02 seulement)
Deux valeurs biologiques canoniques pigmentation/tonalité, couleurs dérivées non canoniques, précision interne, versions données/rendu distinctes. Pigmentation individuelle commune H/F atelier comme visage, indépendante morphologie, coiffure, maquillage, marques, navigation. Migration versionnée anciennes archives sans pigmentation vers 300/11 et 50, rendu historique exact; conserver quatre teintes d'étude et formats historiques, mémoires H/F, témoins, valeurs latentes. Valeurs invalides nouvelles archives signalées, pas de correction silencieuse. Structure exacte à étudier R01. Pas de bronzage, pâleur, rougeurs, âge, hérédité, probabilités, simulation mélanine ni champs inutilisés.
## A06 Découpage
R01 prototype isolé sur vrai moteur, quatre planches et manipulation libre des deux curseurs sur différentes morphologies H/F. Planche1 douze références sur H/F réglages identiques; planche2 douze x cinq tonalités 0/25/50/75/100; planche3 cohérence anatomique et personnalisations (visage, corps, détails locaux, indépendants); planche4 ancien/nouveau 04/50, égalité graphique. Trois échelles. C01 exactitude références, C02 progression, C03 naturel tonalités, C04 clarté sensiblement constante, C05 cohérence corps, C06 contours lisibles, C07 détails visibles, C08 indépendants préservés, C09 trois échelles cohérentes, C10 historique identique. R01 documente méthodes, coefficients, mesures et limites; arrêt pour validation artistique iPad.
R02 après autorisation distincte : intégrer Création, canon, migrations, tests restauration à froid, mémoires H/F, anciennes archives, fiches habitants, preview complète et recette physique. Aucun générateur, lot05 ni fusion.
