# BIO-SOCLE-03-DEV-01-R01 · Générateur adulte et recette

La génération fournit une fiche `microcosme.adult-resident` v2 à partir d’une graine et d’une identité fournie par l’appelant. Le profil initial utilise les neuf familles validées, les couleurs naturelles et uniquement des pupilles circulaires. Les fiches sont directement projetées par le compositeur existant. [Contrat et validations](CONTRAT_MAITRE.md) · [Annexe numérique](ANNEXE_NUMERIQUE_R01.md) · [Protocole V01–V12](PROTOCOLE_RECETTE_R01.md)

La branche part de `e4d0657647c2b3654ff26467d9fd581db3704f55`, tête documentaire incluant les arbitrages PREP-01 et le socle clôturé. Versions utilisées · données **2**, générateur **bio-socle-03.gen@1**, profil **bio-socle-03.adulte@1.0.0**, rendu v2 **bio-epure-03-l04-svg@1**. La chaîne composée réside dans `generation.generatorVersion`. À l’import, le lecteur canonique restitue les données sauvegardées indépendamment du registre de profils. [Preview](https://thsethse.github.io/Microcosme/preview/bio-socle-03-r01/) · [Manifeste](https://thsethse.github.io/Microcosme/preview/bio-socle-03-r01/version.json)

## V01–V12

| Critère | Résultat automatisé et preuve |
| --- | --- |
| V01 | **10 000 fiches** issues des 10 000 graines déclarées, sans appel au compositeur complet et sans navigateur. Zéro échec de génération. |
| V02 | **10 000 allers-retours** identiques par le lecteur et l’écrivain v2. Types, domaines, blocs thoraciques compatibles, nez et bouche procéduraux, palettes naturelles et pupilles circulaires contrôlés. |
| V03 | 1 451 comparaisons binomiales et trois tests multinomiaux de coiffure réussis. 678 cellules de faible effectif publiées à titre descriptif. Aucun dépassement des seuils des contrôles exécutés. |
| V04 | 46 contrôles de rang et d’indépendance réussis. Les 8 788 ajustements des ouvertures proviennent du solveur et laissent les demandes sauvegardées. Aucun épuisement de reprises. Les limites H/F et le catalogue sont également exercés par les témoins. |
| V05 | 100 graines rejouées en processus distinct et en ordre inverse. Comparaison des fiches hors ID, témoin SHA-256 fixé, contrôle des espaces et de la limite UTF‑16. |
| V06 | 10 000 IDs distincts dans l’expérience. La planche vérifie les douze IDs fournis et leur unicité. Les doublons fournis déclenchent un diagnostic. |
| V07 | **300 vues** validées, plus témoins extrêmes de peau, thorax, structure et pousse sur les deux bases. Vérification des calques, valeurs finies, instances, références locales et du XML des représentations affichables. |
| V08 | 10 000 fiches restaurées identiques. Le navigateur vérifie export JSON, import dans une page neuve, identité et égalité des trois vues normalisées pour les IDs d’instance. |
| V09 | L’import de la planche utilise directement `parseResident`. Une provenance inconnue reste importable, le rejeu explicite la diagnostique. Le parcours à froid laisse la planche vide et affiche l’individu restauré. |
| V10 | Un registre de test utilise deux versions aux poids différents. Les nouveaux tirages diffèrent selon la version demandée. La fiche existante conserve strictement ses valeurs et sa projection. Le profil de production est immuable. |
| V11 | Cas invalides de fichier, schéma, peau, graine, ID, profil, catalogue et poids rejetés. Un cas d’enveloppe impossible injecté épuise exactement 16 propositions avec phase et graine. |
| V12 | **255 tests du socle** réussis au relevé local de référence, depuis la branche clôturée. Les cinq tests spécifiques réussissent sur l’implémentation. Sur la PR, `yeux` enchaîne les nouvelles recettes puis toutes les recettes précédentes, et `tests` couvre le jeu. Les résultats des deux contrôles et l’artefact statistique sont consultables sur la PR de livraison. |

[Tests unitaires](../../../bio-yeux-01/tests/adult-generator.test.mjs) · [Série statistique](../../../bio-yeux-01/tests/adult-generation-statistics.mjs) · [Série graphique et interface](../../../preview/bio-socle-03-r01/browser.test.cjs) · [Workflow](../../../.github/workflows/bio-yeux-01.yml)

## Série statistique réelle

Exécution locale Linux x64, Node 24.22.3, **26,1 s** pour générer, valider et sérialiser/relire les 10 000 données, hors calcul final des statistiques. Le manifeste est écrit avant le tirage. Les tests confirmatoires appliquent `0,01/M` avec `M=1460`. Les premiers contrôles et les trois tests de coiffure gardent en plus le seuil plus strict du premier manifeste (`M=959`). Le seuil du protocole, les graines et les poids sont conservés. Les cellules descriptives comprennent les strates très fines d’iris secondaire conditionné simultanément par ancrage et clé exclue.

| Groupe · ordre de l’annexe | Effectifs observés |
| --- | --- |
| H, F | 4 950 · 5 050 |
| Corpulence · six classes | 502 · 1 505 · 3 937 · 2 529 · 1 237 · 290 |
| Abdominaux H · cinq classes | 1 239 · 2 012 · 1 217 · 387 · 95 |
| Abdominaux F · cinq classes | 1 350 · 1 930 · 1 286 · 382 · 102 |
| Pectoraux H · cinq classes | 1 252 · 1 953 · 1 257 · 383 · 105 |
| Ancrages peau 01–12 | 853 · 848 · 850 · 881 · 795 · 812 · 816 · 881 · 820 · 801 · 792 · 851 |
| Cheveux · cinq familles | 3 148 · 3 450 · 1 960 · 976 · 466 |
| Iris principal · cinq familles | 3 924 · 2 035 · 2 030 · 1 509 · 502 |
| Barbe H · non visible, légère, moyenne, importante | 2 046 · 1 168 · 1 257 · 479 |

Les huit axes comptent entre **5 920 et 6 065** valeurs proches, entre **2 942 et 3 122** variations marquées et entre **958 et 1 032** extrêmes par axe. Les trois probabilités de test sur les 119 coiffures sont **0,7978** (H), **0,3570** (F) et **0,4864** (ensemble). L’écart absolu maximal sur les corrélations contrôlées est **0,02784**, sous la tolérance de **0,06**. Les contrôles distinguent compatibilité anatomique, couplage probabiliste et indépendance des demandes.

| Particularité | Demande | Projeté par le solveur |
| --- | ---: | ---: |
| Grain de beauté | 3 424 | 3 424 |
| Rousseur | 1 494 | 1 493 |
| Tache de naissance | 490 | 490 |
| Autre tache pigmentaire | 191 | 191 |
| Groupe pigmentaire | 99 | 99 |
| Cernes marqués | 1 193 | 1 193 |
| Poches marquées | 812 | 812 |
| Monosourcil | 375 | 373 après retrait des sourcils absents |
| Hétérochromie | 218 | 218 |
| Barbe H légère, moyenne, importante | 1 168 · 1 257 · 479 | 1 168 · 1 257 · 479 |

Zéro bascule centrale vers complète dans cet échantillon. Le comptage géométrique des marques constitue une mesure de projectabilité. L’occlusion et la perception à petite échelle se vérifient sur la planche et sur iPad. La première passe de vérification avait trouvé 124 valeurs `-0` converties par JSON en `0`. La correction représente le cran zéro par `0` au moment de l’arrondi et ne change ni intervalle, ni graine, ni probabilité. Les mêmes 10 000 graines, avec le premier manifeste conservé, passent après correction. [Contrat d’apparence et limites historiques](../bio-epure-03/CLOTURE.md)

## Rapport des 300 représentations

Les graines `BS03/R01/render/000` à `099` ont toutes produit portrait, pion et miniature. Le banc vérifie la peau de la fiche dans chacune des vues, la base du pion, les groupes nez/bouche, deux pupilles circulaires, les références d’instance et l’intégrité de la fiche avant et après rendu. Il parse le XML sérialisé depuis le DOM SVG effectivement utilisé par le navigateur. Le fragment HTML hérité contient des marqueurs thoraciques sans valeur explicite. Le parseur HTML les normalise pour l’affichage. Le format brut retourné par le moteur garde ce comportement historique, ce qui limite son emploi direct comme document XML autonome.

Mesures locales Node 24.22.3, contrôle DOM sous Chromium 151.0.7922.34. Les durées mesurent l’appel du moteur avec validation et construction de la chaîne, hors transfert et peinture. Premier trio **106,88 ms**. Les statistiques de temps couvrent les 99 appels suivants par vue. L’amplitude des tailles couvre les 100 vues par type.

| Vue | Médiane · P95 · max (ms) | Taille UTF-8 min · médiane · max (octets) |
| --- | --- | --- |
| Portrait | 7,36 · 11,88 · 18,25 | 42 179 · 69 974 · 126 727 |
| Pion | 6,53 · 10,76 · 12,72 | 42 131 · 70 406 · 126 671 |
| Miniature | 6,03 · 9,88 · 12,65 | 39 233 · 57 791 · 114 359 |

Recette de la planche réussie localement sous Chromium 151.0.7922.34 et WebKit 26.5 avec profil tactile iPad Mini. Par moteur, 12 entrées, reproduction de deux graines, trois vues restaurées en contexte neuf, erreur d’import conservant la dernière fiche valide, contrôles tactiles de 44 px et dispositions de 390/768/1 024 px. Ces temps et essais sont des mesures Linux. La recette Safari sur iPad physique et l’appréciation artistique restent à réaliser par le porteur.

## Répartition des fichiers

| Fichiers | Rôle |
| --- | --- |
| `bio-yeux-01/adult-generation-profile.mjs`, `adult-generator.mjs` | Profil figé, cascade de tirages, validation du registre et génération individuelle. |
| `bio-yeux-01/render.mjs` | Extraction de la seule expression de référence faciale utilisée par les solveurs. Même texte SVG produit par le compositeur. Aucun changement de règle graphique. |
| `bio-yeux-01/tests/adult-generator.test.mjs`, `adult-generation-statistics.mjs` | Contrôles de déterminisme, limites, persistance et statistiques prémanifestées. |
| `preview/bio-socle-03-r01/` | Planche locale, tests navigateur et build statique avec empreintes. |
| `.github/workflows/bio-yeux-01.yml` | Ajout de la recette statistique et graphique. Conservation de toutes les étapes existantes et du plafond établi. |
| `docs/ai/bio-socle-03/RAPPORT_DEV_R01.md` | Résultats, limites, procédure physique. |

## Reproduction et recette physique

```sh
npm ci
npx playwright install chromium webkit
node --test bio-yeux-01/tests/adult-generator.test.mjs
node bio-yeux-01/tests/adult-generation-statistics.mjs /tmp/microcosme-statistiques.json
node preview/bio-socle-03-r01/build.mjs /tmp/microcosme-adultes
PREVIEW_DIR=/tmp/microcosme-adultes node preview/bio-socle-03-r01/browser.test.cjs
```

1. Ouvrir la preview Safari avec l’iPad physique et générer avec `BS03/R01/iPad`. Comparer les douze adultes, les trois vues et les traits. Noter modèle, iPadOS, orientation et versions.
2. Rejouer la même graine, puis `BS03/R01/iPad-2`. Utiliser **Nouvelle graine**, noter la valeur affichée et la rejouer. Vérifier la reconnaissance de chaque visage et la diversité sans quota.
3. Exporter une fiche, fermer l’onglet, rouvrir et la restaurer. Comparer identité et trois vues. Tester un JSON corrompu sur une copie et vérifier la conservation de la dernière fiche.
4. Repasser en paysage. Signaler les écarts d’équilibre, d’anatomie ou de visibilité avec graine, position, vue et capture. Chronométrer seulement si souhaité, avec contexte de mesure. Consigner la décision artistique. [Protocole physique complet](PROTOCOLE_RECETTE_R01.md#4-recette-sur-safari-ipad-physique)
