# GAME-DESIGN-05 — Document directeur évolutif
Statut : méthode validée, GD05.01 suspendue jusqu'au traitement des vigilances. Base GD04 7268f14896da2be85c292671b1973a1d0a8c89f4.
Sources : [migration GD05](GAME-DESIGN-05_DOSSIER_MIGRATION.md), [directeur GD04](GAME-DESIGN-04_DOCUMENT_DIRECTEUR.md), [protocole permanent](PROTOCOLE_DOCUMENTAIRE_PERMANENT.md), [synthèse GD03](GAME-DESIGN-03_SYNTHESE_STRATEGIQUE.md).
Préserver 112 arbitrages GD04, P1–P5, F00, PL1–4, B00, G01–06, engagements différés et réserves GD02. Biologie approfondie et générateur de monde suspendus. Aucun développement, Codex ou fusion.
## Suivi
GD05.00 : 12/12 validés. [Source](GD-05.00-R01_METHODE.md).
GD05.01–07 : à traiter selon méthode ci-dessous.
## Vigilances
PR94 ouverte sans fusion. PR92 non fusionnée ; réserves historiques maintenues. [Rapport](GD-05.00-R01_VIGILANCES.md).
## Corpus
# GD-05.00-R01 — Méthode de travail
Statut : A01–A12 intégralement validés par le porteur. Demande complémentaire : traiter les points de vigilance avant GD-05.01.
- A01 Finalité : feuille de route sans redéfinir GD04.
- A02 Organisation : sept étapes GD05.01–07.
- A03 Capitalisation : réutilisation et adaptation pertinentes et attestées.
- A04 Dépendances : fondations avant ordre de production.
- A05 Profondeur suffisante : limiter aux besoins de l'expérience.
- A06 Tranches jouables : expériences progressivement intégrées plutôt que domaines isolés.
- A07 Engagements différés : registre permanent.
- A08 Recettes : critères GD04.
- A09 Documentation : protocole permanent, directeur évolutif dès ouverture.
- A10 Codex : niveau adapté à chaque future mission, économie de crédits.
- A11 Autorisations : conception, développement, Codex et fusion distincts.
- A12 Continuité Git : branche issue de GD04 vérifiée, sans fusion implicite.
## Étapes et livrables
01 Cartographie besoins/acquis : FJ01–08, preuves, écarts, réutilisation/adaptation/référence/création/report (conserver U1–4 et E/N distincts).
02 Fondations : dépendances, questions techniques, risques.
03 Profondeur : contrats minimaux et limites, sans seuils arbitraires.
04 Tranches jouables : objectifs ludiques, dépendances, conditions de passage.
05 Production : missions futures, prérequis, exclusions, recettes, non-régression, complexité relative et niveau Codex.
06 Validation : couverture FJ01–08, CR01–10, REC01–07, G01–06, iPad physique et recette extérieure.
07 Clôture : synthèse, conformité, migration, première mission proposée sans exécution.
## Retour original
« Je,valide les arbitrages. Pourquoi gd04 n’est pas clos? Traite maintenant les points de vigilance avant de continuer »
## Réserves
GD04 conceptuellement clos ; PR #94 ouverte, fusion non autorisée, CI à vérifier. GD02 PR #92 brouillon ; matrices originales GD02.03/10 et correspondances R/Q non certifiées. Ne pas inventer. Aucun développement ni Codex. Niveau actuel : aucun.

## Régularisation du 2 décembre 2026
REG-01 : « J'accepte les limites de restitution historique de GD02. Prépare sa clôture documentaire et vérifie les conditions de fusion de la PR #92. » Acceptation enregistrée dans les trois documents GD02 ; PR92 sortie du brouillon, mergeable=true, cinq Markdown exclusivement, tête 132e172e0b20971f628b0cc6cdf48a4787046e3d. CI de l'ancienne tête réussie, nouvelle tête non encore attestée. Fusion non autorisée. Réserves de preuve maintenues.
REG-02 : « J'autorise la fusion de la PR #94 après réussite de tous les contrôles. » CI #46765345661 success, diff 13 Markdown, mergeable=true, fusion confirmée dc1a5ab31726ed9e37c42484a0e6d69aa253e3f1 ; documents vérifiés dans main. GD04 clos.
GD05.01 reste suspendue jusqu'à régularisation technique GD02. Aucun développement ni Codex.

## REG-03 — Autorisation conditionnelle GD02
Le porteur autorise la fusion PR92 après réussite de tous les contrôles. Aucun contrôle n'était associé à 132e172e0b20971f628b0cc6cdf48a4787046e3d ; autorisation enregistrée dans le rapport GD02, nouvelle tête 76052e994249a6fb77fdd0094a1535e7b42c5870. Fusion non effectuée à ce contrôle. Continuité GD05 : base commune 7268f14896da2be85c292671b1973a1d0a8c89f4, main dc1a5ab31726ed9e37c42484a0e6d69aa253e3f1 ; 3 fichiers GD05 ajoutés exclusivement, aucun code. GD02 non intégré ; GD05.01 suspendue jusqu'à clôture.

---

# GD-05.01-R01 — Cartographie des acquis et besoins
Statut : 11/11 validés par le porteur. Ouverture parallèle à la régularisation GD02 autorisée. Aucun développement ni Codex.
Sources : [audit GD03](GD-03-AUDIT-01-R01_RAPPORT.md), [acquis](GD-03.05-R01_ACQUIS_REUTILISABLES.md), [écarts](GD-03.04-R01_ECARTS_DEPENDANCES_RISQUES.md), [périmètre](GD-04.07-R01_PERIMETRE_JOUABLE.md), [recette](GD-04.08-R01_CRITERES_REUSSITE.md). Comparaison 2ae0e897c7fc12bb103f720e8977a61e2f53057c → main dc1a5ab31726ed9e37c42484a0e6d69aa253e3f1 : 20 fichiers documentaires exclusivement. Audit réutilisé, pas de nouvelle recette. 35 capacités : 22 E4, 1 E2, 12 E1, aucun E5. E/N et U1–U4 conservés.
## Matrice
| FJ | Acquis / preuve GD03 | Écart | Orientation proposée | Recette |
|---|---|---|---|---|
| FJ01 | AC01/03 VIL, ÎLE, V4 : terrains, ressources, régions, caméra | Monde commun agents/ressources, lieu de naissance | Raccorder territoire préparé, préserver générateur futur | REC01/02/04 |
| FJ02 | AC04/05/06 AT, GÉN, POP : atelier adulte, génération, identité, population isolée | Six fondateurs, choix manuel/procédural/mixte, nom, matière persistante, premier souffle | Raccorder création et agent vivant ; créer parcours | REC01/07 |
| FJ03 | AC01/02 VIL/I1/V1 : besoins, perception, mémoire, intentions, actions, apprentissage | Convergence M1–6, diversité, nouveaux habitants | Exploiter et raccorder, approfondir seulement selon besoin | REC02/03 |
| FJ04 | AC01/02 : partage, traits, mémoire | Préférences, expériences communes, relations évolutives influençant décisions | Approfondir sans scripts | REC02/03 |
| FJ05 | AC01/02/07 : inspection, raisons, temps, historique partiel | Trois niveaux, suivi, journal et causalité | Adapter inspection en outil de jeu | REC02/03/04/05 |
| FJ06 | AC01/02 : cognition, mémoire, événements | Représentation du dieu, croyances, interprétations, prières motivées | Créer relation causale, pas simple jauge | REC05/06 |
| FJ07 | AC01/02 : transformations, ressources, transactions | Eau, abondance locale, signe (faisabilité ouverte), réserve distincte foi/puissance, coûts/récupération | Raccorder transformations et créer économie/feedback | REC04/05/06 |
| FJ08 | AC07 : sauvegardes spécialisées | Persistance intégrée, reconnaissance divine multistratégique, fondation historique, capacité durable, feuille de route, poursuite | Raccorder sauvegardes et créer progression | REC06/07 |
AC08 transversal : tests, previews, recettes iPad, non-régression ; adapter aux systèmes réunis. CR01–10 tous requis >=2/3, aucune compensation ; recettes technique, fonctionnelle et ludique distinctes. Les liens REC sont proposés, non exhaustifs.
## Arbitrages proposés
A01 Réutiliser audit GD03 à révision technique inchangée, sans assimiler preuve isolée à intégration.
A02 Retenir matrice FJ01–08 comme cartographie fonctionnelle, non lots ni ordre de production.
A03 Exploiter, raccorder, approfondir, créer, reporter comme catégories de travail complémentaires à E/N et U.
A04 Retenir orientations FJ01–02 : territoire préparé et genèse intégrée, sans imposer architecture.
A05 Retenir orientations FJ03–04 : noyau M1–6 et histoires causales, profondeur suffisante.
A06 Retenir FJ05 : inspection transformée en omniscience jouable.
A07 Retenir FJ06–07 : relation divine causale et économie distincte, faisabilité des trois pouvoirs à établir.
A08 Retenir FJ08 : persistance intégrée et première progression durable.
A09 AC08 et garanties G01–06 transversales ; CR/REC obligatoires.
A10 Préserver engagements différés : générateur de monde obligatoire à terme, biologie approfondie suspendue, effets futurs de matière, reproduction/généalogie, âges, civilisations, religions organisées, dons héréditaires, arbre complet, planète approfondie, incarnation. Aucun abandon.
A11 Reporter choix architecture, contrats, seuils et ordre à GD05.02–05 ; aucune mission Codex.
## Vigilance
PR92 ouverte, tête 76052e994249a6fb77fdd0094a1535e7b42c5870 ; fermeture/réouverture tentée pour événement pull_request reopened, aucun run attesté au contrôle, fusion non effectuée. Connecteur sans dispatch direct, workflow tests.yml sans workflow_dispatch. Cause exacte inconnue. GD05 autorisé en parallèle. Réserves historiques acceptées, non reconstruites.

## Validation du porteur
A01 à A11 : validés individuellement, sans remarque. GD-05.02 autorisé en conception uniquement. Aucun développement ni mission Codex.

---

# GD-05.02-R01 — Fondations et dépendances
Statut : 12/12 validés par le porteur. GD05.01 validé 11/11 sans remarque, concordance vérifiée. Sources : GD-05.01-R01_CARTOGRAPHIE.md ; GD-03.04-R01_ECARTS_DEPENDANCES_RISQUES.md ; GD-03.05-R01_ACQUIS_REUTILISABLES.md ; GD-04.07-R01_PERIMETRE_JOUABLE.md ; GD-04.08-R01_CRITERES_REUSSITE.md. Aucun développement ni Codex.
## Fondations proposées
| ID | Fondation | Contrat fonctionnel | Acquis / convergence | Preuve future |
|---|---|---|---|---|
| FD01 | Identité persistante | Identifiant stable, nom, apparence, matière originelle, état simulé ; rattachement des relations, croyances et connaissances ; pas de structure unique imposée | AC01/04/05/06, C01/C02, QT02 | Même individu créé, simulé, observé, restauré |
| FD02 | Monde de référence | État commun à simulation, perception, représentation ; territoire préparé, ressources réelles, lieu de naissance ; compatibilité générateur futur | AC01/03, C04, QT04 | Transformation visible et réellement exploitable |
| FD03 | Temps et simulation | Référence temporelle commune, six moteurs M1–6, cohérence des actions et concurrence, apprentissage ; aucun ordonnancement imposé | AC01/02, C03, QT01/03 | Six fondateurs autonomes, actions cohérentes |
| FD04 | Événements et causalité | Événements significatifs, causes authentiques, distinction traces transitoires et durables ; supports de compréhension, histoires, croyances | AC01/02/07 | Expliquer une décision et ses conséquences sans récit inventé |
| FD05 | Intervention et conséquences | Intention → intervention → état réel → perception → interprétation et conséquences ; aucune foi automatique ; préparer économie et trois pouvoirs | AC01/02, FJ06/07 | Intervention effective, conséquences causales |
| FD06 | Persistance | Restaurer états significatifs des habitants, monde, joueur ; sauvegarde dès premières intégrations | AC07, C05, QT05 | Reprise cohérente, identité et histoire conservées |
| FD07 | Qualité et évolutivité | Non-régression, previews, performance, Safari iPad physique, préservation G01–06 ; recette ludique distincte | AC08, QT06 | Preuves techniques, fonctionnelles et ludiques distinctes |
Exemple illustratif non attesté : Alix créée avec nom, apparence, matière, explore, apprend, rencontre John, reçoit de la nourriture, sa relation évolue, prie ; à la reprise elle reste le même individu. Faim → perception → souvenir → intention → action → rencontre → expérience relationnelle. Pas de scénario imposé.
## Dépendances fonctionnelles (non ordre de production)
FD01 + FD02 + FD03 : socle de convergence ; dépendances réciproques à résoudre par contrat minimal, pas par achèvement séquentiel. FD04 accompagne dès les premiers comportements ; FD05 dépend d'un état réel modifiable et d'une causalité observable ; FD06 et FD07 transversales dès les premières intégrations. FJ01 FD02/03 ; FJ02 FD01/02/03 ; FJ03 FD01/02/03/04 ; FJ04 FD01/03/04 ; FJ05 FD01/02/03/04 ; FJ06 FD01/03/04/05 ; FJ07 FD02/03/04/05 ; FJ08 FD01/04/05/06 ; FD06/07 transversales à tous. Aucun choix d'architecture, format, seuil, ordre de lots ou faisabilité certifiée. QT01–06 restent ouvertes ; résolution ciblée avant ou pendant futures missions autorisées selon dépendances. GD05.03 fixe profondeur suffisante, GD05.04 tranches, GD05.05 missions.
## Arbitrages proposés
A01 Retenir FD01–07 comme fondations fonctionnelles, non modules imposés.
A02 Identité persistante commune, préserver données adultes et origine.
A03 Monde de référence commun, préparé et compatible avec futur générateur.
A04 Temps commun et noyau M1–6, capitaliser village et V1 sans choisir prématurément l'architecture.
A05 Traçabilité causale dès premiers comportements, conservation sélective.
A06 Intervention effective, perception et interprétation distinctes, aucune foi automatique.
A07 Persistance dès premières intégrations, état significatif restaurable.
A08 Qualité transversale, G01–06, iPad et recettes distinctes.
A09 Retenir matrice de dépendances fonctionnelles, sans ordre de production arrêté.
A10 Maintenir QT01–06 ouvertes, décisions techniques justifiées par besoins, aucune réécriture générale présumée.
A11 Préserver engagements différés ; aucune reprise biologie approfondie ou générateur de monde.
A12 Passer après validation à GD05.03 profondeur suffisante, sans développement ni Codex.
## Vigilance
PR92 tête 76052e994249a6fb77fdd0094a1535e7b42c5870, ouverte et fusionnable, aucun run associé au contrôle. Fusion non effectuée. GD05 parallèle autorisé.

## Validation du porteur
A01 à A12 validés individuellement. Remarque originale : « N’oublie pas de consigner les arbitrages et autres infos utiles comme on l’a fais jusque là si ça a du sens de le faire ».
Maintien du protocole permanent : matrices, justifications, exemples, dépendances, réserves et engagements utiles conservés. GD05.03 autorisé en conception uniquement.

---

# GD-05.03-R01 — Profondeur suffisante
Statut : 14/14 validés par le porteur. GD05.02 validé 12/12, remarque originale conservée et concordance vérifiée. Sources : GD05.01/02 ; GD04.03–08 ; GD03.04/05. Aucun développement ni Codex.
## Principe
Profondeur suffisante = capacité à produire une situation vécue, compréhensible et susceptible d'influencer une décision ou une histoire. Ne pas confondre nombre de paramètres et intérêt. Les minima ci-dessous sont des propositions fonctionnelles, non modèles de données, valeurs équilibrées ou preuves de faisabilité. Préserver G01–06, FD01–07 et les engagements différés.
## Matrice de profondeur
| ID | Domaine | Minimum proposé | Limite/report | Preuve attendue |
|---|---|---|---|---|
| PS01 | Genèse et apparence | Six adultes viables, création manuelle/procédurale/mixte, nom, matière persistante, apparence canonique et premier souffle | Pas de nouvel atelier exhaustif ; effets approfondis matière, âges et généalogie reportés | REC01/07, CR01 |
| PS02 | Biologie fonctionnelle | Faim, soif, fatigue/repos comme candidats initiaux ; besoins évolutifs, effets réels de nourriture/eau/repos, capacités innées distinguées des savoirs ; état viable sans détresse artificielle | Pas de physiologie exhaustive, maladies complexes, reproduction ; seuils et mortalité à préciser avant production, sans invulnérabilité implicite | REC02/04, CR02/03 |
| PS03 | Individualité | Dispositions et préférences différenciant les choix en situation comparable, motivations réelles, évolution par expérience ; pas de destin prédéfini | Pas de catalogue exhaustif de traits, émotions ou personnalité ; dimensions exactes ouvertes | REC02/03, CR04/05 |
| PS04 | Cognition | M1–6 : besoin, perception locale, compréhension des effets, intention, action, apprentissage ; connaissances initiales limitées, mémoire réutilisable ; arbitrage d'actions cohérent | Pas d'intelligence générale, langage libre ni simulation mentale exhaustive | REC02/03, CR02/03 |
| PS05 | Relations et histoires | Rencontres, échanges, entraide, préférences, expériences communes ; relations asymétriques et non réductibles à un unique score conceptuel ; passé influençant décisions ; cinq familles H01–05 | Pas de romance scénarisée, institutions, reproduction ; dimensions relationnelles exactes ouvertes | REC03, CR04/05/06 |
| PS06 | Monde | Territoire préparé, plusieurs lieux distincts, choix naissance, ressources accessibles et exploitables, différences environnementales influentes, transformations persistantes | Pas de générateur maintenant, climat/écosystème/planète approfondis ; taille et règles de renouvellement ouvertes | REC01/02/04, CR02/07 |
| PS07 | Omniscience | Observer/comprendre/approfondir, suivi, journal sélectif, historique causal, pause/normal/accélération, indications contextuelles | Pas de flux technique exhaustif ; interface et vitesses exactes ouvertes | REC02/03/04/05, CR03/06/07 |
| PS08 | Relation divine | Trace de l'éveil, conviction/représentation/relation distinctes conceptuellement, interprétation subjective, prière motivée, réponse indirecte/directe ou abstention, évolution lisible ; maîtrise directe/stratégique/influence/émergence | Pas de foi automatique, cultes organisés, transmission intergénérationnelle ; transmission entre habitants à dimensionner selon nécessité, engagement conservé ; diversité future des prières | REC05/06, CR08/09 |
| PS09 | Pouvoirs et économie | Eau, abondance alimentaire locale, signe divin (cibles sous réserve faisabilité), effets directs prévisibles, conséquences indirectes expliquées, réserve unique récupérable distincte foi/puissance, coûts et choix concurrents | Pas d'arbre complet, dons héréditaires ; formules, coûts, récupération, limites ouverts | REC04/05/06, CR07/09 |
| PS10 | Progression et continuité | Reconnaissance divine par plusieurs stratégies, fondation historique + amélioration durable de capacité, conditions vivantes distinctes, feuille de route et objectifs libres, sauvegarde/reprise et poursuite | Pas d'incarnation effective, seuils exacts ouverts, pas de répétition artificielle récompensée | REC06/07, CR09/10 |
## Exemples et critères d'arrêt
Exemple non prescriptif : Alix cherche de l'eau pour John (observer), parce qu'il a soif et qu'elle souhaite l'aider (comprendre), car elle connaît l'effet de l'eau et se souvient d'une aide antérieure (approfondir), uniquement si attesté. Une préférence de lieu ou une entraide peut suffire à produire une histoire si elle modifie un choix futur. Une source créée garantit son effet direct autorisé, pas la croyance ; un témoin et un non-témoin peuvent interpréter différemment, le joueur anticipe et comprend. Aucune scène obligatoire.
Arrêt d'approfondissement : minimum fonctionnel démontré, interactions cohérentes, recette pertinente et absence de régression ; si CR insuffisant, diagnostiquer avant d'étendre. CR01–10 >=2/3 chacun pour expérience finale, REC01–07, recette iPad et extérieure ; pas de certification à ce stade. Aucun seuil arbitraire de nombre de traits ou de durée. 
## Arbitrages proposés
A01 Retenir profondeur suffisante et diagnostic avant extension.
A02 PS01 : genèse et apparence existante, six adultes, origine persistante.
A03 PS02 : faim/soif/fatigue-repos comme candidats de biologie minimale, effets réels, viabilité ; règles détaillées ouvertes.
A04 PS03 : individualité observable et évolutive sans psychologie exhaustive.
A05 PS04 : noyau M1–6, savoir acquis et mémoire influente.
A06 PS05 : relations asymétriques, multidimensionnelles conceptuellement et histoires émergentes.
A07 PS06 : territoire préparé fonctionnel et transformable, générateur différé.
A08 PS07 : omniscience à trois niveaux, langage intelligible et causes authentiques.
A09 PS08 : boucle divine subjective mais maîtrisable, trois composantes conceptuelles, prière autonome.
A10 PS09 : trois pouvoirs cibles et économie E03, choix et récupération ; faisabilité et équilibrage ouverts.
A11 PS10 : reconnaissance multistratégique, récompense durable, continuité et feuille de route.
A12 Retenir critères d'arrêt et preuves, sans substituer tests techniques au plaisir.
A13 Préserver engagements différés et garanties ; pas de nouveau chantier exhaustif.
A14 Après validation, GD05.04 tranches jouables ; aucun développement ni Codex.
## Vigilance
PR92 ouverte, fusionnable, tête 76052e994249a6fb77fdd0094a1535e7b42c5870 ; aucun run associé au contrôle. Pas de fusion. GD05 parallèle autorisé.

## Validation du porteur
A01 à A14 validés individuellement. Remarques : Aucune. GD05.04 autorisé en conception uniquement. Aucun développement ni Codex.

---

# GD-05.04-R01 — Tranches progressivement jouables
Statut : 14/14 validés par le porteur. GD05.03 validé 14/14 sans remarque ; 49 arbitrages cumulés GD05.00–03. Sources : GD05.01–03, GD04.02–08, GD03.04/05, protocole permanent. Aucun développement ni Codex.
## Stratégie
A : domaines isolés puis assemblage (risque incompatibilité tardive). B : construction intégrale simultanée (complexité, débogage, crédits). C recommandée : tranches cumulatives intégrées précédées d'une préparation ciblée. Chaque tranche accessible en preview, préserve les précédentes, éprouve une dimension ludique ; pas de calendrier ni découpage en missions encore.
## Tranches proposées
| ID | Expérience | Contenu et preuve attendue | Références |
|---|---|---|---|
| T00 | Préparer la convergence (jalon non jouable) | QT01 architecture d'accueil ; QT02 identité/apparence ; QT03 garanties V1 ; QT04 monde/simulation ; QT05 persistance ; QT06 performance. Décisions argumentées, contrats minimaux et preuves ciblées si nécessaires. Pas d'architecture exhaustive. | FD01–07, G01–06 |
| T01 | Je donne la vie | Territoire préparé, choix lieu, six fondateurs, création manuelle/procédurale/mixte, nom, matière persistante, premier souffle, initiatives élémentaires réelles, sauvegarde/reprise. Trace d'éveil conservée. Préserver possibilités atelier. | FJ01–03, PS01/06, REC01 et REC07 partielle, CR01 |
| T02 | Je les regarde vivre | Besoins candidats faim/soif/fatigue, ressources réelles, six moteurs, apprentissage, suivi, temps, premières explications authentiques, différences individuelles. Monde autonome sans intervention. | FJ01/03/05, PS02–04/06/07, REC02, CR02–04 |
| T03 | Je découvre leurs histoires | Préférences, interactions, entraide, relations asymétriques et riches, mémoire influente, journal et trois niveaux d'omniscience. H01–05 préservées, histoires divines complétées ensuite. | FJ04/05, PS03–05/07, REC03, CR03–06 |
| T04 | J'influence leur existence | Premier pouvoir proposé : eau, effet réel prévisible, conséquences indirectes observables, réserve limitée récupérable et coût initial, liberté d'abstention. Pas de détresse artificielle. | FJ05/07, PS06/07/09, FD05, REC04, CR07 |
| T05 | Ils découvrent leur dieu | Trace d'éveil, conviction/représentation/relation, prière autonome, réponse/abstention, interprétations et évolution lisibles. Ajouter abondance alimentaire et signe divin sous réserve faisabilité ; choix concurrents, E03, récupération. Pas de foi automatique. | FJ06/07, PS08/09, REC05, CR07–08 |
| T06 | Je trouve ma place parmi eux | Reconnaissance divine multistratégique, fondation historique + amélioration durable de capacité, conditions vivantes, feuille de route vers incarnation, objectifs libres, sauvegarde/reprise et poursuite. | FJ01–08, PS01–10, REC01–07, CR01–10 |
## Dépendances et critères de passage
T00 → T01 → T02 → T03 → T04 → T05 → T06, ordre de livraison proposé, non séquence imposée au joueur. FD06/07 transversales dès T01, FD04 dès premiers comportements. T00 ne présume pas réécriture ni résolution exhaustive de QT ; incertitudes bloquantes levées avant intégration, autres explicitement suivies. Chaque tranche : preview, non-régression, recette fonctionnelle ciblée, appréciation ludique des critères concernés, Safari iPad physique, sauvegarde des états significatifs présents. Critères non encore applicables = non évalués, jamais validés par anticipation. Insuffisance : diagnostic et correction ciblée avant extension ; pas de seuil numérique intermédiaire inventé. T06 : toutes conditions GD04.08 cumulatives, CR01–10 >=2/3 chacun, REC01–07, huit FJ interconnectés, recette extérieure et iPad. Aucun résultat attesté à ce stade.
Exemple T03 non prescriptif : John découvre nourriture, partage avec Alix, elle mémorise, relation évolue, choix futur éventuellement influencé. T04 : source créée réellement dans monde, habitants autonomes. Aucun scénario imposé. 
## Arbitrages proposés
A01 Retenir option C, tranches cumulatives plutôt que domaines isolés ou construction simultanée.
A02 Retenir T00 préparation ciblée non jouable, sans architecture exhaustive.
A03 Retenir T01 création et éveil autonome élémentaire, identité et sauvegarde.
A04 Retenir T02 autonomie, besoins, apprentissage et compréhension.
A05 Retenir T03 histoires, relations et omniscience approfondie.
A06 Retenir T04 intervention environnementale, eau en premier sous réserve faisabilité, économie initiale.
A07 Retenir T05 relation divine et extension aux trois pouvoirs cibles, choix concurrents.
A08 Retenir T06 première réalisation, récompense durable, continuité et recette complète.
A09 Retenir ordre cumulatif de livraison, distinct du parcours libre du joueur.
A10 Persistance, causalité, qualité et non-régression transversales ; preview et recette iPad à chaque tranche jouable.
A11 Retenir preuves intermédiaires ciblées, non évalué distinct de réussite ; diagnostic avant extension.
A12 Maintenir critères finaux GD04.08 sans réduction ni compensation.
A13 Préserver engagements différés : générateur obligatoire futur, effets réels futurs matière, biologie approfondie suspendue, autres réserves PS01–10 ; aucune incarnation effective.
A14 Reporter découpage des missions, effort Codex, contrats détaillés et estimations à GD05.05/06 ; aucun développement ni Codex.
## Vigilance
PR92 ouverte fusionnable, tête 76052e994249a6fb77fdd0094a1535e7b42c5870, aucun run associé ; fusion non effectuée. GD05 parallèle autorisé.

## Validation du porteur
« Ok je valide » : validation intégrale A01–A14, sans modification exprimée. GD05.05 en conception uniquement.

---

# GD-05.05-R01 — Organisation des missions de production
Statut : 12/12 validés par le porteur. GD05.04 validé 14/14 (« Ok je valide »), 63 arbitrages cumulés. Sources : GD05.01–04, GD04.02–08, GD03.04/05, protocole permanent. Aucun développement ni mission Codex lancée.
## Organisation
Catalogue prévisionnel de 14 missions, deux par jalon/tranche. Identifiants MP01–14, pas des PR ni autorisations. Chaque mission dépend de la précédente par défaut ; regroupement ou subdivision motivés possibles après arbitrage, sans multiplier les audits. Effort Codex indicatif : moyen pour travaux circonscrits, élevé pour convergence et causalité complexes ; faible pour correction locale documentée seulement ; extra élevé exceptionnel sur justification. Aucun budget ni durée garantis.
| ID | Tranche | Objectif et livrable | Prérequis / preuve de sortie | Effort proposé |
|---|---|---|---|---|
| MP01 | T00 | Diagnostic comparatif ciblé des architectures existantes, décision argumentée QT01–06, inventaire interfaces et risques | GD05 clos, autorisation distincte ; références code, choix et alternatives, incertitudes bloquantes identifiées ; aucun code | Élevé |
| MP02 | T00 | Contrats minimaux identité, monde, temps, événements, persistance, qualité ; preuve technique ciblée si autorisée | MP01 validée ; contrats et plan de migration, compatibilité atelier/générateur, tests définis ; aucune réécriture générale | Élevé |
| MP03 | T01 | Raccorder territoire préparé, identité adulte, rendu et état simulé | MP02 ; même individu dans monde et inspection, ressources et positions cohérentes, aller-retour sauvegarde | Élevé |
| MP04 | T01 | Parcours six fondateurs, lieu, nom, matière, modes manuel/procédural/mixte, premier souffle, trace d'éveil, autonomie élémentaire | MP03 ; REC01, REC07 partielle, CR01, preview iPad | Élevé |
| MP05 | T02 | Besoins fonctionnels, ressources, temps et M1–6, apprentissage | MP04 ; règles privation/mortalité arbitrées avant code ; monde autonome, actions concurrentes cohérentes, mémoire influente | Élevé |
| MP06 | T02 | Suivi, contrôle du temps, explications authentiques, différences individuelles | MP05 ; REC02, CR02–04, preview iPad | Moyen |
| MP07 | T03 | Dispositions, préférences, interactions, relations asymétriques, expériences communes | MP06 ; dimensions arbitrées avant code ; passé modifie choix réel, sans scénario | Élevé |
| MP08 | T03 | Journal sélectif, trois niveaux d'omniscience, histoires émergentes | MP07 ; REC03, CR03–06, causalité vérifiable, preview iPad | Élevé |
| MP09 | T04 | Contrat d'intervention et premier pouvoir eau sous réserve faisabilité | MP08 ; effet réel prévisible, perception et conséquences observables, pas de foi automatique | Élevé |
| MP10 | T04 | Réserve récupérable, coût, retour joueur, abstention | MP09 ; règles E03 arbitrées, REC04, CR07, preview iPad | Moyen |
| MP11 | T05 | Croyances, trace d'éveil, prières motivées, interprétations, réponse/abstention | MP10 ; conviction/représentation/relation distinctes, causes réelles, pas de foi automatique | Élevé |
| MP12 | T05 | Abondance et signe sous réserve faisabilité, économie à trois pouvoirs, choix concurrents | MP11 ; REC05, CR07–08, effets et coûts lisibles, preview iPad | Élevé |
| MP13 | T06 | Reconnaissance multistratégique, fondation historique, capacité durable, feuille de route, continuité | MP12 ; REC06/07, CR09/10, reprise complète, aucune incarnation effective | Élevé |
| MP14 | T06 | Recette intégrée et corrections ciblées, bilan final | MP13 ; FJ01–08, REC01–07, CR01–10 chacun >=2, iPad physique et recette extérieure ; aucune compensation | Moyen (élevé si diagnostic complexe) |
## Contrat permanent de mission
Avant autorisation : ID, révision de référence, objectif, prérequis, périmètre et exclusions, acquis à préserver, décisions ouvertes à arbitrer, livrables, tests ciblés et non-régression, recette humaine, niveau Codex et justification. Après livraison : PR/commit, résultats et limites, preview si applicable, recette porteur, conformité, CI et fusion uniquement autorisée. Pas de nouvelle mission tant que preuve bloquante non levée. FD04/06/07 transversales ; tests techniques distincts des preuves fonctionnelles et ludiques. Les missions intermédiaires peuvent livrer des composants intégrés non encore complets ; la fin de chaque tranche impose la preview et recette iPad. Ne pas répéter systématiquement un audit exhaustif ; utiliser preuves existantes et diff, suites pertinentes, CI requise. Pas de suppression des tests pour économiser les crédits.
## Exclusions communes
Biologie approfondie, générateur de monde (obligatoire futur), effets approfondis matière (obligatoires futurs), reproduction, généalogie, âges, civilisations, religions organisées, dons héréditaires, arbre complet, planète approfondie, incarnation effective. Préserver G01–06 et registre à consolider GD05.06. Aucun choix technique final ni estimation de durée à ce stade.
## Arbitrages proposés
A01 Catalogue prévisionnel MP01–14, deux missions par jalon/tranche, adaptable sur justification.
A02 T00 MP01–02 : diagnostic puis contrats minimaux, sans réécriture présumée.
A03 T01 MP03–04 : convergence puis genèse jouable.
A04 T02 MP05–06 : autonomie puis compréhension.
A05 T03 MP07–08 : relations puis histoires lisibles.
A06 T04 MP09–10 : intervention puis économie initiale.
A07 T05 MP11–12 : relation divine puis pouvoirs et choix complets.
A08 T06 MP13–14 : progression puis recette intégrée.
A09 Contrat permanent de mission, autorisation distincte, preuves et clôture.
A10 Effort Codex proportionné, niveaux indicatifs du tableau, réévaluation avant lancement.
A11 Préserver tests, limiter audits redondants, correction ciblée avant extension.
A12 Maintenir exclusions et engagements différés ; aucune mission lancée ; GD05.06 après validation.
## Vigilance
PR92 tête 76052e994249a6fb77fdd0094a1535e7b42c5870 fusionnable, aucun run associé, non fusionnée. GD05 parallèle autorisé.

## Validation du porteur
A01 à A12 validés individuellement. Remarques : Aucune. GD05.06 autorisé en conception uniquement. Aucun développement ni Codex.

---

# GD-05.06-R01 — Consolidation de la feuille de route
Statut : 10/10 validés par le porteur. GD05.05 validé 12/12 sans remarque ; 75 arbitrages cumulés. Sources GD04.01–08 (112 arbitrages), GD03.04/05, GD05.00–05. Aucun développement ni Codex.
## Feuille de route de référence
T00 MP01–02 diagnostic et contrats ; T01 MP03–04 genèse ; T02 MP05–06 autonomie ; T03 MP07–08 histoires ; T04 MP09–10 intervention ; T05 MP11–12 réciprocité ; T06 MP13–14 progression et recette. Ordre cumulatif validé, pas parcours imposé. Contrats MP et niveaux Codex dans GD05.05. Pas de calendrier ni budget inventé.
## Matrice de traçabilité GD04
112 identifiants uniques vérifiés dans les huit sources ; destinations proposées ci-dessous. Couverture documentaire de planification, pas certification de faisabilité ni preuve de réalisation. Les textes sources et R02 font autorité. Les destinations multiples et registre indiquent contribution ou préservation, pas validation anticipée.
| Arbitrage | Source | Destination |
|---|---|---|
| GD04.01.A01 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T06 |
| GD04.01.A02 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T01–06 |
| GD04.01.A03 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T03 |
| GD04.01.A04 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T02–05 |
| GD04.01.A05 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T02–06 |
| GD04.01.A06 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T01–06 |
| GD04.01.A07 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T05 |
| GD04.01.A08 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T06 |
| GD04.01.A09 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T00–06 / registre |
| GD04.01.A10 | [Source](GD-04.01-R01_PROMESSE_LUDIQUE.md) | T01–06 |
| GD04.02.A01 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A02 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T00–01 / ED01 |
| GD04.02.A03 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A04 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 / ED02 |
| GD04.02.A05 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A06 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A07 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 / G02 |
| GD04.02.A08 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A09 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01–03 |
| GD04.02.A10 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.02.A11 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01/05 |
| GD04.02.A12 | [Source](GD-04.02-R01_COMMENCEMENT.md) | T01 |
| GD04.03.A01 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T01–02 |
| GD04.03.A02 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T01–02 |
| GD04.03.A03 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–04 |
| GD04.03.A04 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–03 |
| GD04.03.A05 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–03 |
| GD04.03.A06 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–06 |
| GD04.03.A07 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–03 |
| GD04.03.A08 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–03 |
| GD04.03.A09 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T03 |
| GD04.03.A10 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02 |
| GD04.03.A11 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T04 |
| GD04.03.A12 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T01–06 |
| GD04.03.A13 | [Source](GD-04.03-R01_PREMIERES_MINUTES.md) | T02–04 |
| GD04.04.A01 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A02 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A03 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A04 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03/05 |
| GD04.04.A05 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T02–03 |
| GD04.04.A06 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A07 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A08 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A09 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A10 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T04–05 |
| GD04.04.A11 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A12 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.04.A13 | [Source](GD-04.04-R01_PREMIERES_HISTOIRES.md) | T03 |
| GD04.05.A01 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A02 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T01/05 |
| GD04.05.A03 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A04 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A05 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–05 |
| GD04.05.A06 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A07 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 / ED14 |
| GD04.05.A08 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A09 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–06 |
| GD04.05.A10 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05–06 |
| GD04.05.A11 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | ED13 |
| GD04.05.A12 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–05 / ED15 |
| GD04.05.A13 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04 |
| GD04.05.A14 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A15 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T05 |
| GD04.05.A16 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–06 |
| GD04.05.A17 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–06 |
| GD04.05.A18 | [Source](GD-04.05-R01_RELATION_DIVINE.md) | T04–06 |
| GD04.06.A01 | [Source](GD-04.06-R01_PROGRESSION.md) | T02–06 |
| GD04.06.A02 | [Source](GD-04.06-R01_PROGRESSION.md) | T04–06 |
| GD04.06.A03 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A04 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A05 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A06 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A07 | [Source](GD-04.06-R01_PROGRESSION.md) | T04–06 |
| GD04.06.A08 | [Source](GD-04.06-R01_PROGRESSION.md) | T04–06 |
| GD04.06.A09 | [Source](GD-04.06-R01_PROGRESSION.md) | T04–05 |
| GD04.06.A10 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 / ED15 |
| GD04.06.A11 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A12 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A13 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A14 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 |
| GD04.06.A15 | [Source](GD-04.06-R01_PROGRESSION.md) | T06 / ED11 |
| GD04.07.A01 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T06 |
| GD04.07.A02 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T01–02 / ED01 |
| GD04.07.A03 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T01 |
| GD04.07.A04 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T02 |
| GD04.07.A05 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T03 |
| GD04.07.A06 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T02–03 |
| GD04.07.A07 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T05 |
| GD04.07.A08 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T04–05 |
| GD04.07.A09 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T04–05 |
| GD04.07.A10 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T04–05 |
| GD04.07.A11 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T06 |
| GD04.07.A12 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T06 |
| GD04.07.A13 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T06 |
| GD04.07.A14 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | T01–06 |
| GD04.07.A15 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | registre ED |
| GD04.07.A16 | [Source](GD-04.07-R01_PERIMETRE_JOUABLE.md) | GD05.01–05 |
| GD04.08.A01 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T01–06 |
| GD04.08.A02 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A03 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A04 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A05 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A06 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A07 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A08 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T02–06 |
| GD04.08.A09 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T00–06 |
| GD04.08.A10 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T01–06 |
| GD04.08.A11 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A12 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A13 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T01–06 |
| GD04.08.A14 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | T06 |
| GD04.08.A15 | [Source](GD-04.08-R01_CRITERES_REUSSITE.md) | GD05.06 |
## Couverture de recette
| Tranche | FJ principaux | REC | CR ciblés |
|---|---|---|---|
| T01 | 01–03 | 01, 07 partiel | 01 |
| T02 | 01,03,05 | 02 | 02–04 |
| T03 | 04,05 | 03 | 03–06 |
| T04 | 05,07 | 04 | 07 |
| T05 | 06,07 | 05 | 07–08 |
| T06 | 01–08 | 01–07 | 01–10 |
FD06/07 et G01–06 transversales : identité, possibilités physiques, autonomie, intégrité/restauration, preuves/archives/tests, réversibilité/références. CR chacun >=2/3, aucune compensation ; non évalué distinct de 0 ; recette technique, fonctionnelle et ludique, iPad physique et extérieure (3–5 indicatif), interactions FJ, diversité stratégique et causalité. Aucun résultat attesté.
## Risques et décisions ouvertes
GD03-R01–10 conservés : prototypes séparés (MP01–03), approfondissement prématuré (PS et contrats), opacité (MP06/08/11), combinatoire (périmètre), iPad (chaque tranche), incompatibilité données (MP01–03), perte vision (CR), perte arbitrages (protocole), crédits (effort ciblé), fonctionnement confondu avec plaisir (recettes). QT01–06 diagnostic MP01, contrats MP02, preuves au raccordement ; pas de résolution prétendue. Besoins/privation/mortalité avant MP05 ; dimensions individuelles et relationnelles avant MP07 ; pouvoirs et faisabilité avant MP09/12 ; coûts/récupération avant MP10/12 ; critères reconnaissance avant MP13. Valeurs et seuils techniques ouverts.
## Conditions de lancement
GD05.07 : synthèse, conformité des sources et décisions, registre, dossier migration MP01, diff documentaire et CI de tête finale, autorisation distincte de fusion GD05. PR92 non fusionnée : tête 76052e994249a6fb77fdd0094a1535e7b42c5870 fusionnable, aucun run associé ; autorisation conditionnelle maintenue. Avant production, régulariser CI ou obtenir décision explicite sur une procédure alternative, sans présenter absence de CI comme réussite. Vérifier continuité main/GD05 et référence GD02 acceptée ; aucune fusion implicite. MP01 diagnostic sans code, effort élevé prévisionnel, lancement distinct après clôture ; MP02 et développement non autorisés.
## Arbitrages proposés
A01 Retenir T00–06 et MP01–14 comme feuille de route de référence, adaptable sur justification.
A02 Retenir matrice de traçabilité 112 arbitrages GD04, sources prioritaires, couverture documentaire distincte de preuve.
A03 Retenir couverture FJ/REC/CR et garanties G01–06, critères finaux inchangés.
A04 Adopter registre ED01–16 évolutif ; déclencheurs de réexamen sans autorisation implicite.
A05 Confirmer générateur obligatoire futur et effets réels matière obligatoires ; préserver dès T00/T01.
A06 Maintenir risques GD03-R01–10 et questions QT01–06, décisions détaillées avant missions concernées.
A07 Maintenir absence de calendrier/budget arbitraire ; effort Codex réévalué avant chaque mission.
A08 Conditionner lancement à clôture documentaire, continuité Git et traitement explicite CI PR92, aucune fusion anticipée.
A09 Première mission MP01 diagnostic sans code, autorisation distincte, niveau élevé prévisionnel.
A10 Après validation passer à GD05.07, sans développement ni Codex.

## Validation du porteur
GD05.06 A01–A10 validés individuellement, remarques : Aucune. Registre ED01–16 adopté. GD05.07 autorisé ; aucune fusion supplémentaire, développement ou mission Codex.

---

# GAME-DESIGN-05 — Registre des engagements différés
Statut : registre adopté par le porteur en GD05.06, sans réouverture des engagements antérieurs. Aucun développement. Les échéances sont des déclencheurs de réexamen, pas des dates ni des autorisations.
| ID | Engagement / source | Préservation immédiate | Réexamen proposé |
|---|---|---|---|
| ED01 | Générateur de monde obligatoire, GD04.02 A02 R02 | T00 contrat monde compatible, T01 monde préparé provisoire | Après T06 ou nécessité démontrée et autorisation |
| ED02 | Effets réels matière originelle obligatoires, GD04.02 A04 R02 | T01 origine persistante, pas de formule inventée | Lorsque caractéristiques habitants suffisamment définies ; nature/intensité/transmission à arbitrer |
| ED03 | Biologie approfondie suspendue, GD03.04/GD04.07 | PS02 minimum seulement | Après T06 ou besoin bloquant justifié |
| ED04 | Reproduction et généalogie | Identités stables et continuité | Après T06, chantier autorisé |
| ED05 | Enfance et vieillissement | Préserver patrimoine adulte et extensibilité | Après T06 |
| ED06 | Civilisations complexes | Autonomie et interactions | Après T06 |
| ED07 | Religions organisées, autels, mythologies | Relation divine non transactionnelle | Après T06 |
| ED08 | Dons héréditaires | Famille lignée préservée conceptuellement | Après T06 |
| ED09 | Arbre complet de pouvoirs | E03, trois pouvoirs cibles | Après T06 |
| ED10 | Simulation planétaire, exploration étendue, écosystèmes, climat, biotopes exhaustifs | Monde de référence extensible | Après T06 |
| ED11 | Incarnation effective | T06 feuille de route et fondations historiques | Après T06, conditions de victoire à définir |
| ED12 | Nouveau pouvoir comme récompense R03, GD04.07 | Récompense initiale R01+R02 | Après T06 |
| ED13 | Transmission croyances entre habitants et générations, GD04.05 A11 | T05 dimensionnement interindividuel selon besoin ; pas d'adhésion garantie | T05 pour minimum ; générations après T06 |
| ED14 | Diversité prières, GD04.05 A07 | Prière motivée, préserver demandes matérielles/personnelles, interrogations, gratitude | T05 minimum ; enrichissement ultérieur |
| ED15 | Familles extensibles monde/individu/connaissance/lignée et axes diversité/intensité/précision/efficacité, GD04.05 A12, GD04.06 A10 | T04–06 ne pas fermer extension | Selon besoins après T06 |
| ED16 | Atelier de conception et acquis artistiques, GD04.02 A07, G02/G05 | Conserver atelier et archives, interface jeu réorganisable | T00–01 puis futurs travaux autorisés |
Sources : GD04.02 R02, GD04.05, GD04.06, GD04.07 section 9, GD03.05, GD05.03–05. Les réserves historiques GD02 ne sont pas des fonctionnalités différées : elles restent limites de preuve acceptées. Registre évolutif, non exhaustivité historique prétendue. Aucun engagement ne vaut autorisation de développement.

## Validation du porteur
GD05.06 A01–A10 validés individuellement, remarques : Aucune. Registre ED01–16 adopté. GD05.07 autorisé ; aucune fusion supplémentaire, développement ou mission Codex.

## GD05.07 — Clôture préparée
85 arbitrages validés ; GD05.06 et registre adoptés. [Synthèse](GAME-DESIGN-05_SYNTHESE_CLOTURE.md), [rapport](GAME-DESIGN-05_RAPPORT_CONFORMITE.md), [migration MP01](PRODUCTION_MP01_DOSSIER_MIGRATION.md). Clôture Git et production conditionnelles ; PR92 sans CI, aucune fusion supplémentaire ni Codex.
