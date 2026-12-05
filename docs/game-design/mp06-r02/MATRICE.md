# Matrice de traçabilité MP06-R02

Les 61 arbitrages proviennent de la matrice documentaire figée. La colonne « Recette » renvoie aux identifiants de la recette corrective. Les preuves techniques portent sur le code et son comportement observable. La recette physique reste à effectuer. [Matrice source](https://github.com/Thsethse/Microcosme/blob/533183c67c95e2629c888a6e3f33f66cfa9ee052/docs/game-design/PRODUCTION_MP06_R02_MATRICE_TRACABILITE.md)

| ID | Arbitrage | Lot | Recette | Preuve et portée |
| --- | --- | --- | --- | --- |
| R02.01.A01 | Le jeu occupe toute la surface disponible dans Safari, sans défilement de la page principale. | L02 | R01 | N1 · dimensions et rotation |
| R02.01.A02 | Le monde reste au premier plan. Les interfaces se superposent à la carte. | L02 | R01,R02 | N1 · carte et contrôles superposés |
| R02.01.A03 | Une barre supérieure compacte regroupe le lieu, le temps, les vitesses et le menu général. | L02 | R02,R17 | N1 · heure, vitesse et menu |
| R02.01.A04 | La barre inférieure des portraits reste défilante horizontalement et entièrement rétractable. | L02 | R02,R03,R18 | N1 · portraits masqués, affichés et touchés |
| R02.01.A05 | Les panneaux d'inspection et de suivi sont contextuels, compacts et refermables. | L02 | R02,R03 | N1 · inspection et suivi refermables |
| R02.01.A06 | L'habitant suivi reste visible grâce à une transparence locale du décor qui le masque. | L03 | R04 | N2 · passage derrière l’arbre et instantané identique |
| R02.02.A01 | Distinguer visuellement intention, exécution et résultat. | L04 | R05 | T1, N3 · action, intention et résultat |
| R02.02.A02 | Utiliser un vocabulaire commun d'icônes et de couleurs par famille d'actions. | L04 | R05 | N3 · glyphes et familles visuelles |
| R02.02.A03 | Afficher la progression réelle de l'action au-dessus de l'habitant. | L04 | R06 | T1, N3 · progression attestée et jauge à l’écran |
| R02.02.A04 | Afficher un retour temporaire et animé à la fin de l'action, descriptif et éventuellement chiffré. | L04 | R07 | T1, T2, N3 · résultats et effets attestés |
| R02.02.A05 | Garantir la lisibilité des indications quel que soit le zoom, sans masquer les habitants. | L04 | R05,R06 | N1, N2 · projection et cadre, confort Safari à vérifier |
| R02.02.A06 | Adapter la quantité d'informations au mode d'observation. | L04 | R05,R18 | N1 · filtre de suivi et contemplation |
| R02.02.A07 | Préserver les notifications critiques, même hors suivi individuel. | L04 | R16 | N1 · soif critique d’un autre habitant |
| R02.02.A08 | Représenter progressivement le cycle jour/nuit par les variations lumineuses du monde. | L07 | R13 | T4 · continuité aux transitions |
| R02.02.A09 | Garantir une lisibilité suffisante du monde pendant la nuit. | L07 | R13 | T4 · nuit et plancher de rendu, confort Safari à vérifier |
| R02.02.A10 | Fonder chaque indication sur un état ou un événement réel de la simulation, sans inventer de résultat. | L04 | R05–R07 | T1, T2, R/V · fidélité et non-mutation |
| R02.03.A01 | Privilégier un langage naturel décrivant le vécu plutôt que les calculs du moteur. | L05 | R07,R08 | T1, T2 · résultats en langage courant |
| R02.03.A02 | Conserver les données techniques dans un niveau de lecture secondaire. | L05 | R08 | N1 · détails causaux et réserves |
| R02.03.A03 | Présenter l'habitant en pied dans sa fiche, avec son apparence réelle. | L05 | R08 | N1 · fiche et dessin du résident par la projection existante |
| R02.03.A04 | Présenter les besoins physiologiques par des jauges et des qualificatifs compréhensibles. | L05 | R08 | N1 · quatre jauges réelles |
| R02.03.A05 | Organiser la fiche autour de quatre catégories : État, Aptitudes, Savoir et Vécu. | L05 | R08 | N1 · accès aux quatre catégories |
| R02.03.A06 | Ne présenter aucune aptitude ou caractéristique individuelle fictive. | L05 | R08 | T1, N1 · données simulées et capacité P01 |
| R02.03.A07 | Préserver la pause du monde pendant la consultation de la fiche et restaurer le contexte à sa fermeture. | L05 | R08,R17 | N1 · ouverture au repos puis en cours de jeu |
| R02.03.A08 | Distinguer découverte, expérimentation, apprentissage, réutilisation et confirmation. | L05 | R09 | T1 · découverte, expérience, acquisition, réutilisation et confirmation |
| R02.03.A09 | Ne pas présenter chaque répétition d'une action comme un nouvel apprentissage. | L05 | R10 | D, T1 · références et comptes avant/après |
| R02.03.A10 | Vérifier l'origine technique des apprentissages répétitifs avant toute modification du moteur cognitif. | L01 | R10 | D · diagnostic R01 préalable |
| R02.03.A11 | Introduire une chronique personnelle limitée aux expériences significatives. | L05 | R11 | T5, N1 · jalons bornés et reprise |
| R02.03.A12 | Construire les descriptions et la chronique à partir des événements réels, sans inventer de pensées ou d'émotions non simulées. | L05 | R07,R11 | T1, T2, T5 · faits, causes et effets |
| R02.03.A13 | Concevoir la fiche pour qu'elle puisse s'enrichir progressivement au cours de la production. | L05 | R08 | Diff · rubriques réutilisables et jauges dérivées |
| R02.04.A01 | Autoriser les déplacements multidirectionnels, notamment diagonaux. | L06 | R12 | T3, R/V · diagonale réelle |
| R02.04.A02 | Fluidifier les trajectoires et les changements de direction à l'écran. | L06 | R12 | T3, N1 · interpolation et suivi aux deux orientations |
| R02.04.A03 | Préserver la cohérence des distances, durées, efforts et obstacles. | L06 | R12 | T3 · distance, durée, régulation, flanc bloqué et reprise |
| R02.04.A04 | Conserver la structure technique du territoire tant qu'elle reste compatible avec ces objectifs. | L06 | R12 | Diff, T3 · grille et obstacles existants |
| R02.04.A05 | Distinguer conceptuellement repos, sommeil et réveil. | L01 | R14 | D, T2 · phase de récupération attestée, OBS10 ouverte |
| R02.04.A06 | Diagnostiquer les récupérations courtes et répétitives actuellement observées. | L01 | R14 | D, T2 · durées libres et interruption vitale |
| R02.04.A07 | Employer des formulations correspondant à la nature réelle de la récupération. | L04,L08 | R07,R14 | T1, T2 · libellés et effet effectif de la récupération |
| R02.04.A08 | Reporter la conception complète du sommeil biologique à un chantier dédié, sans abandonner OBS10. | Report | Report OBS10 | Registre · OBS10 ouverte |
| R02.04.A09 | Faire émerger à terme les rythmes biologiques plutôt qu'imposer un horaire universel. | Report | Report OBS10 | Registre · rythme biologique futur dans OBS10 |
| R02.04.A10 | Rendre le ×10 accessible expérimentalement dans la prochaine preview. | L09 | R15 | T5, N1 · sélecteur ×10 et fonctionnement Linux |
| R02.04.A11 | Garantir la fidélité de la simulation à toutes les vitesses. | L09,L10 | R15,R17 | T5, R/V · 1 440 pas et mêmes traces à chaque cadence |
| R02.04.A12 | Conditionner la validation définitive du ×10 aux performances et à la recette physique iPad. | L09,L10 | R15,QT06 | Recette · QT06 physique et validation du ×10 à effectuer |
| R02.04.A13 | Diagnostiquer les apprentissages répétitifs avant de choisir la correction. | L01 | R10 | D · reproduction R01 sur trois graines |
| R02.04.A14 | Limiter les modifications du moteur aux corrections justifiées, avec vérification de non-régression MP05. | L08,L10 | R10,R12,R14,R17 | D, T1–T5 et suite MP05 |
| R02.05.A01 | Ne plus considérer le pixel art du décor comme la direction artistique définitive. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A02 | Rechercher une cohérence entre le sanctuaire, les habitants, le territoire et l'interface. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A03 | Explorer prioritairement une esthétique vectorielle, organique et synthétique, sans la figer. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A04 | Rechercher une sensation de contemplation d'un petit monde vivant. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A05 | Préserver la lisibilité des habitants et des éléments interactifs. | L02,L04 | R02,R05; futur DA | N1, N2 · portraits, suivi et inspection tactile |
| R02.05.A06 | Concevoir une représentation compatible avec les transformations futures du monde. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A07 | Préserver la fluidité sur iPad comme contrainte artistique et technique. | L10 | QT06; futur DA | N1 · mesures Linux de référence dans le journal CI, QT06 physique à faire |
| R02.05.A08 | Reporter la refonte graphique complète à un chantier artistique dédié. | Report | Report OBS07 | Diff et registre · chantier OBS07 différé |
| R02.05.A09 | Maintenir OBS07 ouverte jusqu'à la validation physique de la nouvelle direction artistique. | Report | Report OBS07 | Registre · OBS07 ouverte |
| R02.05.A10 | Ne pas imposer de nouveaux éléments graphiques définitifs dans la mission corrective MP06-R02. | L10 | Diff périmètre | Diff · rendu et actifs existants |
| R02.06.C01 | Intégrer les 53 arbitrages correctifs dans un contrat consolidé MP06-R02. | Documentaire | Contrat | Contrat documentaire de référence, 53 arbitrages et 8 consolidations |
| R02.06.C02 | Confier leur implémentation à une seule mission Codex, organisée en dix lots internes. | L01–L10 | Mission | Rapport · L01–L10 |
| R02.06.C03 | Limiter les modifications du moteur aux besoins démontrés par les diagnostics. | L01,L08 | Rapport diagnostic | D · causes et limites des modifications ciblées |
| R02.06.C04 | Préserver les fondations MP05 et les acquis fonctionnels MP06-R01. | L10 | T/R/V | T1–T5, R/V, N1–N3 et suite MP05 |
| R02.06.C05 | Maintenir OBS07 et OBS10 ouvertes dans le registre permanent. | Registre | Registre | Registre · OBS07 et OBS10 ouvertes |
| R02.06.C06 | Publier une preview isolée via PPLE-01 après les contrôles techniques et l'autorisation requise, sans fusion fonctionnelle préalable. | PPLE-01 | Manifeste/Pages | P · paquet local préparé, publication et vérification Pages en attente d’autorisation |
| R02.06.C07 | Soumettre la livraison à la recette physique iPad avant toute validation définitive. | Recette | R01–R18 + recette R01 historique | Recette physique à effectuer avec REC02, CR02–CR04 et QT06 |
| R02.06.C08 | Ne pas engager MP07 avant la clôture de MP06. | Clôture | Contrôle clôture | Diff · périmètre MP06-R02 |

## Index des preuves

- D · [Diagnostic et commandes](DIAGNOSTIC.md).
- T1–T5 · Tests Node R02, dans l’ordre du fichier. T5 compare le rejeu de référence, graine 1984, et les deux variantes libres, graines 710 et 19, sous les quatre cadences. [Suite R02](../../../tests/mp06-r02.test.mjs) · [Suite MP05](../../../tests/mp05.test.mjs)
- N1–N3 · Parcours intégré Chromium et WebKit Linux, occultation derrière un arbre, jauge et retour d’une action réelle. Les captures de métriques sont dans les journaux navigateur. [Suite navigateur](../../../tests/mp06-browser.cjs)
- P · Construction et contrôles d’intégrité du paquet local depuis les blobs Git, puis démarrage sur un chemin imbriqué. Les preuves GitHub Actions et le SHA sont dans la description de la PR. [PPLE-01](../PRODUCTION_PPLE_EXPLOITATION.md)
- Recette · [Consignes Safari iPad](RECETTE_IPAD.md).
