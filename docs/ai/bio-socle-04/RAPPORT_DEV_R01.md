# BIO-SOCLE-04 R01 — Première population expérimentale

La clairière crée 12 adultes, conserve leurs fiches et coordonnées quand 18 adultes sont ajoutés, et permet d’inspecter et de transformer chacun. La prévisualisation utilise la fiche proposée. L’application sauvegarde la fiche et son journal dans la même écriture locale.

Le développement part de `f4556db7537ba665f0c2f64acc21bd26ce58da79`, tête de la [PR documentaire #90](https://github.com/Thsethse/Microcosme/pull/90). La PR de développement vise `docs/bio-socle-04` et dépend de cette PR documentaire. Les sources du générateur, du profil, du lecteur résident et du compositeur proviennent du socle clôturé. [Contrat maître](CONTRAT_MAITRE.md) · [Clôture BIO-SOCLE-03](../bio-socle-03/CLOTURE.md)

## Compatibilité et décisions techniques

- Le lecteur résident v2 accepte exactement `target` et `source` par événement. Le porteur a arbitré l’ajout du journal à l’enveloppe population v1. Chaque entrée contient une fiche v2, sa position et un journal individuel ordonné. La création consigne l’identité et la provenance de génération. Chaque modification consigne la nature, l’origine, les champs touchés et les valeurs avant/après. La provenance v2 reprend les chemins concernés ou l’identifiant de la cicatrice. La validation remonte les modifications à rebours et contrôle les valeurs, les domaines et la correspondance des deux historiques. [Lecteur v2](../../../bio-yeux-01/resident.mjs) · [Journal](../../../preview/bio-socle-04-r01/interventions.mjs)
- La graine détermine les graines individuelles par l’API du SOCLE-03. Les identifiants sont produits par le CSPRNG du navigateur puis vérifiés ensemble. Les positions proviennent d’un plan fixe irrégulier dans un repère de 1 440 × 900. L’agrandissement utilise les positions libres et appelle la génération 18 fois. La restauration appelle le lecteur résident.
- T1 affecte la même valeur de volume aux blocs musculaires compatibles présents. T2 remplace les composantes nécessaires de la paire coupe/arrangement du catalogue ordinaire et conserve les options latentes. T3 ajoute une cicatrice linéaire du catalogue existant. Le choix de placement parcourt des sites de joue fixes, avec contrôle de la présence du tracé dans les trois SVG. L’origine persistée est l’intervention expérimentale du joueur.
- Le DOM SVG est construit via le parseur HTML. Les clones reçoivent des identifiants et références locaux. Les pions sont montés une fois, portrait et miniature sont calculés à l’ouverture d’une fiche. La caméra transforme le conteneur. Une application réutilise les dessins de l’aperçu et invalide le seul résident. Le cache LRU est provisoirement plafonné à 48 dessins et 4 Mio de SVG UTF-8 sérialisé. Au-delà des 30 pions, ce budget vise plusieurs consultations répétées. Les trois dessins du seul aperçu en cours et les nœuds affichés sont en dehors du cache. La taille sérialisée sert d’indicateur et le tas DOM dépend du navigateur.
- La clé locale est propre à la clairière. La validation et la mise en place des pions précèdent le remplacement. Un échec de lecture, d’import ou d’écriture est signalé. Une vérification du dernier contenu lu détecte les modifications déjà écrites par un autre onglet. Utiliser un seul onglet pendant la recette, car deux écritures strictement simultanées relèvent des garanties de Web Storage.

## Vérifications V01–V12

| Critère | Contrôle et preuve automatisée |
| --- | --- |
| V01 · Génération | 12 résidents v2 comparés au générateur BIO-SOCLE-03 et aux graines dérivées. Profil et version épinglés. |
| V02 · Identité | 26 identités distinctes pour deux populations à même graine. Fiches identiques à identité fixée. Collision injectée et refusée. |
| V03 · Navigation | Pincement et glisser à 12 puis 30, retour global, sélection directe au toucher et fiche latérale à 1 024 × 768. Chromium utilise des événements tactiles via CDP. WebKit combine les taps de Playwright et une séquence PointerEvent synthétique pour le multitouch. |
| V04 · Trois vues | Concordance de la peau, de la base du pion et des pupilles. Sérialisation XML du DOM affiché et unicité des références locales, y compris après agrandissement. |
| V05 · T1 | H et F. Comparaison profonde en autorisant les seuls volumes compatibles et le journal. Les 29 autres habitants et les positions sont comparés. |
| V06 · T2 | Nouvelle coupe ordinaire, couleur naturelle, marques et latents comparés avant et après. Présence des calques de marques projetables dans les trois vues pour les témoins. |
| V07 · T3 | Ajout d’une cicatrice, seul bloc acquis ciblé. Présence du calque dans les trois vues et le pion de scène, origine contrôlée. |
| V08 · Historique | Création puis T1, T2 et T3. Valeurs avant/après, ordre et provenance persistés. Annulation et incohérences d’historique testées. |
| V09 · Agrandissement | 12 fiches, journaux et positions conservés et exactement 18 appels de génération. |
| V10 · Persistance | Export téléchargé, rechargement et import dans un contexte neuf, avec égalité profonde. Lecture individuelle avec profil de génération inconnu. Conservation d’une clé locale témoin du jeu. |
| V11 · Erreurs | Import de JSON malformé, doublon et version incompatible. Tests de forme des enveloppes et positions. Quota simulé pendant T1, retour après correction et annulation du remplacement. |
| V12 · Cache | 12 pions et zéro portrait ou miniature au départ, navigation sans nouveau rendu, réouverture avec cache chaud, application sans recomposition, pion voisin conservé, limites et évictions contrôlées à 30. |

Les vérifications V01–V12 ont réussi sur les bancs automatisés locaux, avec cinq cas Node et un parcours complet par moteur. Les tests se trouvent dans [population.test.mjs](../../../preview/bio-socle-04-r01/population.test.mjs) et [browser.test.cjs](../../../preview/bio-socle-04-r01/browser.test.cjs). Le workflow `yeux` reprend la chaîne historique et publie `socle04-resultats.json` avec les résultats navigateur. Le contrôle `tests` couvre le jeu. [Résultats GitHub Actions de la PR #91](https://github.com/Thsethse/Microcosme/pull/91/checks) · [Workflow atelier](../../../.github/workflows/bio-yeux-01.yml) · [Workflow jeu](../../../.github/workflows/tests.yml)

## Relevé automatisé local

Linux x64, Node 24.22.3, Chromium 151.0.7922.34 et WebKit 26.5, contexte tactile 1 024 × 768 px CSS. Les durées du tableau sont des médianes en millisecondes. Les affichages sont mesurés depuis le début de la composition des pions. Chaque génération et chaque affichage ont un seul relevé par moteur et effectif. Les ouvertures de fiche ont deux relevés à froid et un à chaud à 12, puis 20 à froid et un à chaud à 30.

| Mesure | Chromium | WebKit |
| --- | ---: | ---: |
| Génération des 12 · froid | 106,8 | 250 |
| Premier affichage des 12 · froid | 288,9 | 1 273 |
| Fiche à 12 · froid / chaud | 51,8 / 32,4 | 265 / 138 |
| Application individuelle à 12 · aperçu réutilisé, trois mesures | 27,8 | 145 |
| Génération des 18 ajouts | 97,8 | 146 |
| Affichage de l’agrandissement | 566,1 | 1 004 |
| Fiche à 30 · froid / chaud | 72,7 / 72,6 | 268 / 227 |

Après les consultations à 30, 48 dessins occupaient environ 2,95 Mo de SVG UTF-8 avec 39 évictions dans chaque moteur. Chromium rapportait un tas JavaScript approximatif de 14,3 Mo. WebKit ne fournissait pas de mesure mémoire. Les intervalles de navigation automatisés reflètent la cadence des événements injectés et ne permettent pas de conclure sur la fluidité à la main. Le rejeu statistique BIO-SOCLE-03 a traité 10 000 fiches sans erreur. Le rapport détaillé de chaque moteur est produit par le workflow atelier.

## Recette physique Safari iPad

1. Ouvrir la [clairière](https://thsethse.github.io/Microcosme/preview/bio-socle-04-r01/) dans Safari en paysage. Noter modèle, iPadOS, révision du [manifeste](https://thsethse.github.io/Microcosme/preview/bio-socle-04-r01/version.json), orientation et état de charge. Créer 12 adultes avec la graine affichée et relever le diagnostic.
2. Pincer au centre puis sur un adulte, glisser à un doigt et revenir par **Vue globale**. Noter tout retard, saut, sélection involontaire ou mouvement de la page pendant le geste.
3. Sélectionner plusieurs adultes directement depuis la scène, comparer portrait, pion et miniature, lire les données repliées. Ouvrir quelques fiches après avoir vidé le cache, puis revisiter les mêmes fiches. Copier le rapport de diagnostic à 12.
4. Choisir un adulte, prévisualiser T1 et annuler. Réappliquer T1, puis prévisualiser et appliquer T2 et T3. Vérifier le dessin de la cicatrice à l’œil dans les trois représentations. Observer les grains de beauté, notamment si une coupe recouvre un trait. Relever la graine, l’adulte, la vue, la coupe et joindre une capture en cas d’écart.
5. Vérifier l’ordre de l’historique, les valeurs avant/après et l’origine de la cicatrice.
6. Agrandir à 30 et vérifier les 12 premiers et leurs positions. Refaire navigation, sélections froides et chaudes, et une transformation. Copier le rapport à 30.
7. Exporter via Safari, localiser le JSON dans Fichiers, fermer l’onglet et rouvrir la preview. Vérifier la sauvegarde, l’identité, les transformations et les positions.
8. Importer le fichier exporté. Comparer intégralement les objets JSON, indépendamment des espaces de formatage. Importer ensuite une copie malformée, puis vérifier que l’export est identique au précédent. Ouvrir **Nouvelle population**, lire l’avertissement puis annuler.

Les mesures d’affichage incluent le délai jusqu’au deuxième rappel d’image du navigateur. La navigation rapporte des intervalles d’images échantillonnés pendant un geste. Le diagnostic signale l’absence d’API mémoire lorsqu’elle est indisponible. Reporter séparément contexte, effectif, froid/chaud, mesures et appréciation du propriétaire. Les seuils définitifs sont à arbitrer après ces mesures et avant la recette finale. [Protocole de référence](PROTOCOLE_RECETTE_R01.md)

## Limites et état de recette

La validation physique et l’appréciation qualitative sur Safari iPad restent à faire par le porteur. La détection du calque de cicatrice ne mesure pas sa perception à petite échelle. Le signal ancien de disparition ponctuelle d’un grain de beauté reste à surveiller.

Les fichiers de développement se limitent au répertoire de la preview, au rapport et à l’ajout d’étapes au workflow atelier. Le déploiement GitHub Pages suit la convention des previews précédentes avec une distribution statique dédiée et son manifeste.
