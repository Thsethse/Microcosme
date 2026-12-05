# Matrice de conformité et preuves MP07
T désigne un contrôle technique, E une observation autonome et R une observation physique. La mention « implémenté » désigne une vérification par lecture ciblée et référence de code. Les lignes marquées « partiel » indiquent le point restant. Les décisions de préparation et de consolidation C01–D06 figurent en fin de matrice.

- [Tests V01–V12](../../tests/mp07.test.mjs) · [Parcours tactile Chromium et WebKit Linux](../../tests/mp07-browser.cjs)
- [E01, traces par graine](mp07-r01/E01.json) · [Script de reproduction](../../tests/mp07-replay.mjs)
- [Implémentation et paramètres de chaque lot](mp07-r01/LIVRAISON.md) · [Recette Safari iPad à exécuter](mp07-r01/RECETTE.md)

V01 — Individualité : différences causales, préférences et dispositions évolutives. T ; E/R selon manifestation.

V02 — Cognition : localité, provenance, incertitude, confidentialité, non-synchronisation. T ; E/R selon manifestation.

V03 — Communication : transmission acquise et réutilisée. T ; E/R selon manifestation.

V04 — Relations : quatre dimensions indépendantes, asymétrie, évolution, inconnu/neutre. T ; E/R selon manifestation.

V05 — Autonomie : acceptation/refus/report/interruption, protections vitales, délais. T ; E/R selon manifestation.

V06 — Entraide : résultat effectif, spontanéité, coûts. T ; E/R selon manifestation.

V07 — Ressources : transfert unique, stock, consommation distincte, concurrence. T ; E/R selon manifestation.

V08 — Coordination : co-présence distincte, déplacement réel, départ libre. T ; E/R selon manifestation.

V09 — Mémoire : vécu distinct, sélection, révision, influence ultérieure, consolidation. T ; E/R selon manifestation.

V10 — Persistance : RNG, identité, interactions en cours, effets uniques, reprise. T ; E/R selon manifestation.

V11 — Émergence : trajectoires et interactions spontanées, diversité, absence de scénario. E obligatoire.

V12 — Observation : signaux, rôles, causalité, fiches, tactile, non-régression. T + R.

## Traçabilité individuelle

Arbitrage | Contrat | Contrôle | Résultat et réserve
--- | --- | --- | ---
MP07.00.A01 | Transversal | V11 | E observé · E01, trois graines autonomes, six fondateurs et aucun quota.
MP07.00.A02 | Transversal | V05 | T/E · V05, refus et interruption vitale avec libération des engagements.
MP07.00.A03 | Transversal | V05 | Implémenté · extensions M2/M4/M5 dans cognition.mjs et world.mjs de MP05.
MP07.00.A04 | Transversal | V01, V09 | T · V01 et V09, état personnel, relation, acquis et épisode séparés.
MP07.00.A05 | Transversal | V01, V09 | T · V01, deux tirages distincts dans une même genèse, capacités P01 communes.
MP07.00.A06 | Transversal | V04 | T/E · V04, confiance du bénéficiaire différente de celle de l'initiateur.
MP07.00.A07 | Transversal | V04 | T partiel · V01/V04/V09, contributions séparées. Effet de l'attachement à revoir sur plus de trajectoires.
MP07.00.A08 | Transversal | V02 | T · V02/V03, perception locale, identité acquise et transmission personnelle.
MP07.00.A09 | Transversal | V03, V06, V07 | T/E · V06/V07, accès attesté et transfert d'un prélèvement réel.
MP07.00.A10 | Transversal | V05 | T · V05, le filtre vital de P01 prime sur le candidat social.
MP07.00.A11 | Transversal | V11 | E · E01, circulation réelle et histoires distinctes. V07 utilise sa fixture séparée.
MP07.00.A12 | Transversal | V12 | T partiel · V12 Linux, carte, inspection, fiche. R07 physique en attente.
MP07.00.A13 | Transversal | V10 | T · V07/V10, snapshot, historique social sans apprentissage répété.
MP07.00.A14 | Transversal | V10, V11, V12 | Implémenté · sept lots et recette dédiée. Publication liée au SHA par la PR.
MP07.01.A01 | C01 | V01 | T · V01, mêmes réserves initiales, dispositions distinctes.
MP07.01.A02 | C01 | V01 | T · V01, score de curiosité, sociabilité, prudence, altruisme et stabilité.
MP07.01.A03 | C01 | V01 | Implémenté · tirages différenciés par dimension dans profile.mjs.
MP07.01.A04 | C01 | V01 | Implémenté · P01-S, bornes 0–100 et arrondi reproductible.
MP07.01.A05 | C01 | V01, V10 | T · V01/V10, reproductibilité du tirage et migration.
MP07.01.A06 | C01 | V01, V12 | T · V01 et V12, curseur, valeur personnalisée, restauration du tirage.
MP07.01.A07 | C01 | V01, V09 | T · V09, trace du point d'altruisme d'un accompagnement utile.
MP07.01.A08 | C01 | V01 | T · V01, affectation au score dans M4 et arbitrage contre P01.
MP07.01.A09 | C01 | V05 | T · V05/V08, interruption vitale d'une coordination.
MP07.01.A10 | C01 | V01 | T partiel · V01/V04, préférence de lieu et affinité. Effet fonctionnel à mesurer en jeu.
MP07.01.A11 | C01 | V01, V09 | T · V01, préférences après résultats d'exploration, aucune à la naissance.
MP07.01.A12 | C01 | V01, V09 | Implémenté · learnPreference, révisions et retour possible à zéro. Durée d'adaptation à mesurer.
MP07.01.A13 | C01 | V01, V04 | T partiel · V04, affinité séparée des autres dimensions, sans duplication d'une note sociale.
MP07.01.A14 | C01 | V09, V12 | T · V09, fenêtre d'agrégation et mémoire sélective. OBS02 en recette.
MP07.01.A15 | C01 | V01, V05 | T · V01/V05, influences bornées et stabilité dans M4.
MP07.01.A16 | C01 | V12 | T partiel · V12, détail qualitatif et valeurs de disposition sur Linux. R01/R02 ouverts.
MP07.01.A17 | C01 | V10 | T · V01/V07/V10, dispositions et causes sauvegardées.
MP07.01.A18 | C01 | V01, V11 | T/E · V01/V05/V09, comparaisons de score et trajectoires E01. Part causale par trait à approfondir.
MP07.02.A01 | C02 | V02 | Implémenté · M2 appelle perceive depuis chaque relevé MP05.
MP07.02.A02 | C02 | V02 | T · V02/V03, reconnaissance, identité et connaissance transmissible.
MP07.02.A03 | C02 | V02 | Implémenté · appearance locale, signes de besoin, acquis et données privées ont des accès distincts.
MP07.02.A04 | C02 | V02 | T · V02, comparaison du premier relevé avec visibleCells.
MP07.02.A05 | C02 | V02 | Implémenté · perception toutes les minutes dans world.mjs et actualisation sur échange.
MP07.02.A06 | C02 | V02, V10 | T · V02/V10, même identifiant stable et trace de reconnaissance.
MP07.02.A07 | C02 | V02, V11 | T · V02/V10, identité et relations vierges avant une rencontre.
MP07.02.A08 | C02 | V02 | T · V02, nom acquis après présentation et jamais diffusé aux tiers.
MP07.02.A09 | C02 | V02 | T partiel · V02/V03, visites locales et origine d'information. Lecture privée exclue de candidates.
MP07.02.A10 | C02 | V02, V03 | Implémenté · manifestation se fonde sur un état effectivement simulé.
MP07.02.A11 | C02 | V02 | T · V01/V09, dispositions personnelles et évaluations différentes.
MP07.02.A12 | C02 | V02 | T · V03, information non confirmée puis observation sur place.
MP07.02.A13 | C02 | V03 | T · V03/V05, champs de ressource et réponse, sans texte interprété en entrée.
MP07.02.A14 | C02 | V02, V03 | T partiel · V03, origine perceptive et provenance transmise. La déduction de risque reste minimale.
MP07.02.A15 | C02 | V02 | T · V02/V03, tiers sans copie automatique de l'information.
MP07.02.A16 | C02 | V09 | Implémenté · un relevé de transmission par source, confirmation datée et révision locale.
MP07.02.A17 | C02 | V12 | T partiel · V12, connaissances et facteurs consultables sur Linux. R06/R07 ouverts.
MP07.02.A18 | C02 | V02, V03, V10 | T · V03/V10, réemploi contrôlé et restauration des connaissances. Réemploi direct non observé en E01.
MP07.03.A01 | C03 | V04 | T · V04, données de liaison rattachées à l'habitant.
MP07.03.A02 | C03 | V04 | T · V04/V09, deux vécus et confiance asymétrique.
MP07.03.A03 | C03 | V04 | T · V04/V12, quatre dimensions et détail consultable.
MP07.03.A04 | C03 | V04 | T · V02/V09, reconnaissance +5, fréquentation agrégée.
MP07.03.A05 | C03 | V04, V03 | T · V04/V06, confiance gagnée par le bénéficiaire d'une aide.
MP07.03.A06 | C03 | V04, V01 | T · V04/V12, affinité de compagnie et relation orientée distincte.
MP07.03.A07 | C03 | V04, V06 | Implémenté · lien d'attachement dans l'aide et la recherche d'un proche. Son poids en E01 reste peu documenté.
MP07.03.A08 | C03 | V04 | T · V02/V04, aucun lien avant reconnaissance, confiance neutre après reconnaissance.
MP07.03.A09 | C03 | V04, V11 | T · V02/V10, aucune histoire initiale ou migrée.
MP07.03.A10 | C03 | V04 | T · V02, création lors de la première perception locale.
MP07.03.A11 | C03 | V04, V09 | T/E · V04/V09 et E01, changements rattachés à des résultats sociaux.
MP07.03.A12 | C03 | V04 | T · V04/V09, la confiance du bénéficiaire évolue sans réciprocité.
MP07.03.A13 | C03 | V04, V09 | T · V05/V09, temporisation et fenêtre de consolidation. OBS02 en recette.
MP07.03.A14 | C03 | V04 | Implémenté · aucune décroissance périodique, attachement de faible amplitude.
MP07.03.A15 | C03 | V04, V05 | T partiel · V09, référence d'acquis dans un score ultérieur. Influence de chaque dimension en recette.
MP07.03.A16 | C03 | V04, V11 | E partiel · E01, refus et appréciations défavorables. Évitement durable non isolé.
MP07.03.A17 | C03 | V04, V12 | Implémenté · qualification dérivée dans observation.mjs.
MP07.03.A18 | C03 | V04, V10 | Implémenté · aucune sollicitation exécutable avec un défunt. Pas de décès dans E01.
MP07.03.A19 | C03 | V10, V04 | T · V07/V10, rejeu identique sans double évolution.
MP07.03.A20 | C03 | V04, V11 | T/E partiel · V04/V09/V10, scores et liens orientés. R04 et trajectoires longues à établir.
MP07.04.A01 | C04 | V03, V05, V06, V07, V08 | T/E partiel · les six familles sont présentes dans les candidats, quatre observées spontanément.
MP07.04.A02 | C04 | V05 | Implémenté · M4 et M5 utilisent choose, select, planMovement, act et finish de MP05.
MP07.04.A03 | C04 | V01, V05 | T/E · V05/V06 et E01, besoins, aide et compagnie ont des facteurs identifiés.
MP07.04.A04 | C04 | V01, V11 | E · E01, compagnie sans besoin biologique, trajets attestés.
MP07.04.A05 | C04 | V02, V05 | Implémenté · approche et recherche bornée au dernier lieu reconnu. Recherche de proche non isolée dans E01.
MP07.04.A06 | C04 | V02, V05 | T · V02/V05, portée locale et sollicitation distincte de la perception.
MP07.04.A07 | C04 | V05 | T · V05/V10, deux intentions et état en attente.
MP07.04.A08 | C04 | V05 | T partiel · V05, acceptation/refus et délai intégrés. Report vérifié à l'évaluation, pas dans E01.
MP07.04.A09 | C04 | V03 | T · V03/V05, contenus de lieu, besoin et réponse structurés.
MP07.04.A10 | C04 | V03 | T · V03, réemploi contrôlé et confirmation locale d'une transmission.
MP07.04.A11 | C04 | V06 | Implémenté · candidat en cas de difficulté sans solution connue. Demande explicite non observée en E01.
MP07.04.A12 | C04 | V06, V11 | E · E01, cinq propositions d'aide depuis contexte local et deux aides effectives sur graine 1984.
MP07.04.A13 | C04 | V06 | T/E · V06 et E01, sollicitation, réponse et arrivée jusqu'à une ressource disponible.
MP07.04.A14 | C04 | V07 | T · V07, portion du stock MP05 et consommation distincte après reprise.
MP07.04.A15 | C04 | V08 | T/E · V08/E01, trajet et arrivée coordonnés au-delà de la co-présence.
MP07.04.A16 | C04 | V08 | T/E · V08/E01, déplacement MP05 et destination commune du parcours.
MP07.04.A17 | C04 | V08, V05 | T · V05/V08, abandon d'un engagement par priorité vitale.
MP07.04.A18 | C04 | V05, V06, V08 | T · V05/V06/V08, délais et durée d'accompagnement. Coûts d'inactivité et marche hérités de P01.
MP07.04.A19 | C04 | V05 | T · V05, délai de réponse et temporisation après refus.
MP07.04.A20 | C04 | V04, V09 | T · V04/V09, interprétations du même résultat et changement sélectif.
MP07.04.A21 | C04 | V09 | T/E · V04/V09 et E01, aide utile, stratégie et trace personnelle.
MP07.04.A22 | C04 | V12 | T partiel · V12, rôles, stade et intention en inspection Linux. R07 ouvert.
MP07.04.A23 | C04 | V10, V07 | T · V07/V10, autorité et garde d'une portion, épisode actif restauré.
MP07.04.A24 | C04 | V03, V05, V06, V07, V08, V09, V11 | T/E partiel · V03–V08, contrôles et E01 distincts. Partage et demande explicite non observés dans E01.
MP07.05.A01 | C05 | V09 | Implémenté · M6 appelé par les issues de M5, mémoire propre à chaque habitant.
MP07.05.A02 | C05 | V09 | T · V09, résultat, rôle, souvenir et stratégie causale séparés.
MP07.05.A03 | C05 | V09 | T · V04/V09, événement commun et deux évaluations.
MP07.05.A04 | C05 | V02, V09 | T partiel · V02/V09, rôle et visibilité locale. Témoignage approfondi à vérifier en recette.
MP07.05.A05 | C05 | V09 | T · V09, fiabilité interprétée du point de vue du bénéficiaire.
MP07.05.A06 | C05 | V09 | T · V09 et E01, agrégation des rencontres, épisodes retenus individuellement.
MP07.05.A07 | C05 | V09 | Implémenté · profil d'importance ordinaire, significative et marquante.
MP07.05.A08 | C05 | V09 | T partiel · V09, usage de conséquence, continuité et pertinence. Variété des expériences marquantes à mesurer.
MP07.05.A09 | C05 | V09, V10 | T · V09/V10, rôle, effet, cause et ID d'événement stables.
MP07.05.A10 | C05 | V09 | T · V09 et E01, mesure des souvenirs et agrégation. OBS02 physique ouverte.
MP07.05.A11 | C05 | V03, V09 | T/E · V09 et E01, stratégies référencées dans des décisions ultérieures.
MP07.05.A12 | C05 | V04, V09 | T · V01/V04/V09, changements liés au résultat.
MP07.05.A13 | C05 | V01, V09 | T · V09/V10, point d'évolution d'altruisme et conservation de l'initial.
MP07.05.A14 | C05 | V09 | Implémenté · stratégie de famille révisable, confiance du bénéficiaire selon résultat. Éventail d'échecs en recette.
MP07.05.A15 | C05 | V02, V09 | T · V03, transmission confirmée ou corrigée par relevé MP05.
MP07.05.A16 | C05 | V09 | T/E · V09/E01, agrégats consultés lors du choix et preuves d'influence.
MP07.05.A17 | C05 | V09, V12 | Implémenté · fenêtre d'événements MP05 et traces significatives par individu.
MP07.05.A18 | C05 | V09, V10 | Implémenté · aucune purge au décès, relations et souvenirs conservés. Aucun décès E01.
MP07.05.A19 | C05 | V12, V09 | T partiel · V09/V12, facteur direct et contribution historiques distincts. R06 ouvert.
MP07.05.A20 | C05 | V10 | T · V07/V10, garde et acquis cohérents à la restauration, sans nouvelle application.
MP07.05.A21 | C05 | V09, V11 | T/E partiel · V09/V10/E01, trajectoires, chaîne d'effet et réemploi. Réemploi direct autonome non observé.
MP07.06.A01 | C06 | V12 | T partiel · V12, signes reliés aux épisodes. R03/R07 ouverts.
MP07.06.A02 | C06 | V12 | T · V12, carte, inspection et consultation dans la fiche.
MP07.06.A03 | C06 | V12 | Implémenté · six glyphes dans observation.mjs. Lisibilité et usage en R07.
MP07.06.A04 | C06 | V12 | T · V12, inspection d'un épisode en attente de réponse reconnu.
MP07.06.A05 | C06 | V12 | T · V12, participant et rôle issus de l'épisode.
MP07.06.A06 | C06 | V12 | T partiel · V12, réemploi de la limite MP06 des marqueurs. OBS05/06/15 en recette.
MP07.06.A07 | C06 | V05, V12 | T · V05/V12, alerte vitale prioritaire sur le signe social.
MP07.06.A08 | C06 | V12 | T partiel · V12, suivi et zoom tactiles Linux. OBS01/13 physiques ouvertes.
MP07.06.A09 | C06 | V12 | T · V12, conservation et enrichissement des quatre rubriques.
MP07.06.A10 | C06 | V01, V12 | T · V01/V12, cinq qualificatifs et valeurs facultatives.
MP07.06.A11 | C06 | V02, V04, V12 | T · V02/V04/V12, reconnaissance, connaissances et lien orienté séparés.
MP07.06.A12 | C06 | V04, V12 | T · V12, détail des dispositions et dimensions dans une section repliable.
MP07.06.A13 | C06 | V04, V12 | T · V04/V12, orientation explicitement affichée.
MP07.06.A14 | C06 | V09, V12 | T partiel · V09/V12, expériences dans la fiche. R06 ouvert.
MP07.06.A15 | C06 | V12 | T · V12, stade et facteurs correspondants à la décision attestée.
MP07.06.A16 | C06 | V09, V12 | T partiel · V09/V12, origine directe et référence d'acquis distinctes. Compréhension physique à noter.
MP07.06.A17 | C06 | V09, V12 | Implémenté · marqueurs de carte bornés et agrégats de fréquentation. OBS02 ouvert.
MP07.06.A18 | C06 | V08, V12 | Provisoire · 5 min/case et protocole de comparaison 2,5/1 dans R09.
MP07.06.A19 | C06 | V05, V10, V12 | T partiel · non-régression Node/Chromium, réserves héritées maintenues.
MP07.06.A20 | C06 | V12, V11 | R en attente · R01–R10, CR01–07 et QT06 physique.
MP07.06.A21 | C06 | V12 | Implémenté · expérience consultable dans la fiche individuelle.
MP07.06.A22 | C06 | V12 | T partiel · V12 Linux, détails, suivi et causalité. Recette sur appareil ouverte.

## Consolidation MP07.07

Décision | Résultat et référence
--- | ---
C01 | Implémenté · appels M2 à M6 du moteur MP05 et projection MP06. Voir LIVRAISON, L01–L06.
C02 | Implémenté · `preview/mp07-dev/profile.mjs`, complément P01-S.
C03 | T · V01, V04 et V05, échelles et durées. Comparaison de mobilité physique à effectuer.
C04 | T · V01/V05/V09, influences plafonnées et priorité vitale.
C05 | T/E · V09 et E01, surveillance du nombre de souvenirs, aucun seuil atteint.
C06 | Implémenté · périmètre individuel et observation dans les quatre rubriques MP06.
D01 | Sept lots livrés dans la PR intégrée MP07-R01.
D02 | 137 arbitrages renseignés ci-dessus, V01–V12 et E01 distincts de R.
D03 | E · 1984, 17 et 91, six habitants, sept jours chacun, rejeux identiques après reprise.
D04 | R en attente · protocole, 10 contrôles et sept critères à renseigner, cible 2/3.
D05 | PR à garder ouverte. Vérification CI et publication PPLE-02 attendue sur le SHA de la livraison.
D06 | Formalisation d'origine conservée au SHA documentaire. La mission actuelle autorise la réalisation et la PR.

## E01
Trois graines distinctes reproductibles, six fondateurs, Forêt des Sources, sept jours simulés chacune, aucune intervention divine, interaction imposée ou relation fictive. Fixer graines avant exécution, documenter état initial et version. Comptabiliser contacts spontanés, transmissions, demandes acceptées/refusées, aides effectives, activités communes, évolutions relationnelles, décisions influencées par passé. Traces causales et trajectoires distinctes ; signaler familles jamais apparues, décès, limites, sans quota ni substitution par fixture. Mesurer croissance mémoire, coûts et stabilité ; distinguer Linux et iPad. Les observations recueillies et les absences figurent dans [E01.json](mp07-r01/E01.json) et dans le [rapport](mp07-r01/LIVRAISON.md).


## Référentiel
Base technique 9c35ff00431c7a9ac0d89aac518425f3fc606a0f ; documentation docs/mp06 à 1911b8c96889b344e663ee11a9807ad6ff21dd40 ; contrat MP05 sur docs/mp05. MP02, GD04/GD05, directeur MP07 et documents individuels normatifs. Les 137 arbitrages et 12 décisions de consolidation sont applicables. Réserves MP06 et registre OBS01–15 conservés par référence, aucune clôture implicite. PPLE-02 opérationnel selon clôture MP06, pas de réaudit. Dossier préparé, aucun lancement autorisé.

- [PRODUCTION_MP07.07-R01_CONSOLIDATION.md](PRODUCTION_MP07.07-R01_CONSOLIDATION.md)
- [PRODUCTION_MP07_CONTRAT_MAITRE_R01.md](PRODUCTION_MP07_CONTRAT_MAITRE_R01.md)
- [PRODUCTION_MP07_PROFIL_P01-S.md](PRODUCTION_MP07_PROFIL_P01-S.md)
- [PRODUCTION_MP07_MATRICE_PREUVES.md](PRODUCTION_MP07_MATRICE_PREUVES.md)
- [PRODUCTION_MP07_RECETTE_IPAD_R01.md](PRODUCTION_MP07_RECETTE_IPAD_R01.md)
- [PRODUCTION_MP07_MISSION_CODEX_R01.md](PRODUCTION_MP07_MISSION_CODEX_R01.md)
