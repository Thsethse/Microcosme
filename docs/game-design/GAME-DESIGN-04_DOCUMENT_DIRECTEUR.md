# GAME-DESIGN-04 — Document directeur évolutif
Statut : étapes 01–08 intégralement validées (112 arbitrages acquis). Clôture conceptuelle acquise ; documents de clôture préparés, branche non fusionnée. GD05 à préparer sans développement.
## Protocole documentaire permanent
À chaque retour d'arbitrage, enregistrer les décisions, remarques originales, propositions ouvertes et révisions dans le document individuel, puis actualiser ce document directeur avant de passer à l'étape suivante. Conserver les sources détaillées et leur historique Git ; ne jamais remplacer une décision validée par une synthèse ambiguë. Distinguer proposition, validation, engagement différé et fonctionnalité attestée. En cas de divergence, vérifier la source et le retour original du porteur. À la clôture, contrôler la conformité et les références. Ce document est un point d'entrée de reprise, non un substitut aux sources. 
## Cadre
PR #93 fusionnée ; dossier de migration GAME-DESIGN-04_DOSSIER_MIGRATION.md et synthèse stratégique GD03 font autorité pour les contraintes héritées. Préserver P1–P5, F00, PL1–PL4, B00, garanties G01–06 et réserves documentaires GD02. Aucun développement ni mission Codex autorisés. 
## Suivi
| Étape | Statut | Source |
|---|---|---|
| GD-04.01 | Validé 10/10 | [Document](GD-04.01-R01_PROMESSE_LUDIQUE.md) |
| GD-04.02 | Validé 12/12 | [Document](GD-04.02-R01_COMMENCEMENT.md) |
| GD-04.03 | Validé 13/13 | [Document](GD-04.03-R01_PREMIERES_MINUTES.md) |
| GD-04.04 | Validé 13/13 | [Document](GD-04.04-R01_PREMIERES_HISTOIRES.md) |
| GD-04.05 Première relation divine | Validé 18/18 | [Document](GD-04.05-R01_RELATION_DIVINE.md) |
| GD-04.06 Progression | Validé 15/15 | [Document](GD-04.06-R01_PROGRESSION.md) |
| GD-04.07 Périmètre jouable | Validé 16/16 | [Document](GD-04.07-R01_PERIMETRE_JOUABLE.md) |
| GD-04.08 Critères de réussite | Validé 15/15 | [Document](GD-04.08-R01_CRITERES_REUSSITE.md) |
## Engagements différés obligatoires
- GD-04.02 A02-R02 : générateur de monde obligatoire, monde préparé provisoire, compatibilité future préservée, inscription GD05.
- GD-04.02 A04-R02 : conserver la matière originelle dans l'identité persistante ; effets réels futurs obligatoires, nature et transmission à arbitrer ; inscription GD05.
- Biologie approfondie et générateur de monde restent suspendus en réalisation.
## Corpus consolidé
Les sections suivantes reproduisent les documents individuels tels que lus lors de cette consolidation, y compris les historiques explicitement signalés. Les sources liées restent les références détaillées.

---

Source : [GD-04.01-R01_PROMESSE_LUDIQUE.md](GD-04.01-R01_PROMESSE_LUDIQUE.md) ; blob bd6ab85f0a4cf0a9d182d5d12de34f38e1a422b6

# GD-04.01-R01 — Promesse ludique
Statut : validation intégrale du porteur, 10/10. A09 validé ultérieurement selon option B. GD-04.02 autorisé en conception uniquement.
Sources : GAME-DESIGN-04_DOSSIER_MIGRATION.md, GAME-DESIGN-03_SYNTHESE_STRATEGIQUE.md, référentiel GD02 caf837ffe5ab1c0e775eab10f8022130d0fcaf95. PR #93 fusionnée aa59f3d426631a268b251f097e9f171722c243a1.
## Arbitrages validés
- A01 Fidélité identitaire : la première expérience constitue une expression miniature du jeu final, sans chercher à en reproduire toute l'étendue.
- A02 Six ressentis : création, curiosité, attachement, compréhension, influence et projection.
- A03 Attachement individuel : l'intérêt porté au devenir des habitants est un moteur central de l'engagement.
- A04 Émergence réelle : les histoires résultent de mécanismes effectifs et de décisions autonomes, non de scénarios imposés.
- A05 Boucle émotionnelle : conserver B00 et retenir sa lecture émotionnelle comme outil de conception. Observer (curiosité), comprendre (satisfaction), décider (intention), agir ou non (influence), attendre (anticipation), découvrir (surprise), puis observer. L'attachement au peuple et à son histoire donne du sens à la répétition.
- A06 Quatre piliers : préserver PL1–4 sans exiger une profondeur équivalente dès la première expérience. PL1 vie autonome intelligible ; PL2 intérêt pour le devenir individuel ; PL3 conséquences des interventions ; PL4 raison de réfléchir avant d'intervenir. F00 demeure indispensable.
- A07 Réciprocité divine : faire entrevoir une relation entre le dieu et ses habitants, sans foi transactionnelle. Le dieu influence les circonstances ; les habitants vivent, décident, expérimentent et interprètent.
- A08 Projection : donner envie de découvrir l'avenir du peuple et du dieu, sans rendre nécessaire l'incarnation effective.
- A10 Promesse ludique : retenir la formulation suivante comme référence de GD04, non comme texte marketing définitif.
## Promesse validée
**Donnez-leur la vie. Découvrez leur histoire. Trouvez votre place parmi eux.**

Donnez naissance à vos premiers habitants et observez-les prendre possession de leur monde.

Découvrez leurs singularités, leurs choix et les relations qu'ils construisent librement.

Accompagnez ceux auxquels vous vous attachez, influencez les circonstances de leur existence et découvrez comment vos interventions peuvent transformer leur histoire.

Assistez aux prémices d'une relation entre un peuple et son dieu.
## Arbitrage A09 — Validé (option B)
Reporter plutôt qu'écarter : concentrer la production sur les besoins de la première expérience jouable, tout en préservant les acquis et les ambitions futures. Autoriser les fondations indirectement nécessaires à cette expérience. Cette décision remplace la proposition initiale laissée en attente lors de la validation des neuf autres arbitrages. Les garanties G01–06 restent inchangées. Aucun développement autorisé.
## Illustration non prescriptive
Alix et John : le joueur découvre une proximité née d'expériences positives, puis choisit ou non de favoriser des retrouvailles en modifiant les circonstances, sans imposer leurs sentiments. Il découvre les conséquences et une éventuelle interprétation divine. Exemple fictif, ni scénario à programmer ni preuve d'implémentation.
## Limites
Matrices originales GD02.03 et GD02.10 non certifiées ; correspondances R/Q réservées. Aucun choix technique, nombre définitif d'habitants, catalogue de pouvoirs ou durée de jeu arrêté. Préserver les acquis et les principes antérieurs. Biologie approfondie et générateur de monde suspendus. Aucun développement ni mission Codex ; niveau Codex : aucun.


---

Source : [GD-04.02-R01_COMMENCEMENT.md](GD-04.02-R01_COMMENCEMENT.md) ; blob 33c9b864ae04f3ef1db6821d4dcbc7d098db39e2

# GD-04.02-R01 — Commencement de la partie
Statut : 12/12 validés. A02, A04 et A07 validés en R02 sans remarque. GD-04.03 autorisé en conception uniquement. Référence : GD-04.01-R01, commit 9e48801bb8d88d5a8541dc8cc338b5d11f92e416.
## Arbitrages validés
- A01 Monde préexistant : le monde existe avant la naissance du premier peuple.
- A03 Lieu de naissance : le joueur choisit un lieu dont les caractéristiques peuvent influencer la vie future.
- A05 Première souche : retenir six habitants pour la première expérience jouable, sans fixer définitivement cette quantité pour le jeu final.
- A06 Modes de création : autoriser la création manuelle, procédurale et mixte.
- A08 Identité nominale : permettre au joueur de choisir ou de générer les noms des habitants.
- A09 Autonomie intérieure : ne pas imposer les personnalités complètes, les relations, les sentiments ou les destins individuels.
- A10 Premier souffle : matérialiser le passage de la création à la vie autonome par un acte fondateur explicite.
- A11 Mémoire originelle : prévoir une trace de l'éveil chez les premiers habitants, sans garantir une foi permanente. Approfondissement en GD-04.05.
- A12 Liberté de rythme : permettre une création approfondie ou rapide, sans imposer une durée de personnalisation.
## Historique des arbitrages ouverts en R01 — résolus en R02
- A02 Monde préparé : réutiliser un monde préparé pour la première expérience, sans exiger le générateur de monde. En attente. Le porteur accepte le principe sous réserve de ne pas oublier que le monde devra être généré ultérieurement.
- A04 Matière originelle : conserver le geste de création à partir de matières, avec une portée initialement symbolique. Reporter les effets biologiques et mythologiques approfondis. En attente. Le porteur exige un impact ultérieur de la matière lorsque les habitants seront fixés ; nature exacte et échéance à clarifier, ne pas inventer.
- A07 Préservation artistique : réutiliser les acquis de l'atelier physique sans perdre les possibilités validées. À modifier : le porteur indique ne pas comprendre cette formulation. Clarification requise, aucune modification des garanties antérieures autorisée.
## Retour original du porteur
« Pour A02 je suis ok pour validé, mais je ne veux pas qu’au fur et à mesure du développement on oublie qu’on devra générer le monde. Pour A04 idem je veux que cela est un impact plus tard quand les habitants seront fixé. A07 c’est simplement que je ne comprend pas »
## Déroulement de référence proposé (non-validation autonome des détails)
Découvrir le monde, choisir le lieu de naissance, modeler les six fondateurs, contempler et ajuster la souche, donner vie par le premier souffle, observer les habitants autonomes. Le joueur choisit ou génère apparence et nom ; dispositions et préférences peuvent être générées puis évoluer avec l'expérience ; relations, sentiments et croyances émergent. La trace d'éveil ne garantit pas la foi. Aucun temps de personnalisation imposé.
## Réserves
Les illustrations et le nom premier souffle sont conceptuels. Les fonctionnalités nouvelles ne sont pas attestées opérationnelles. Garanties G01–06 et réserves documentaires GD02 maintenues. Biologie approfondie et générateur de monde restent suspendus en réalisation. Aucun développement ni mission Codex. Niveau Codex : aucun.

## Arbitrages complémentaires R02 — intégralement validés
### A02 — Générateur de monde
Le générateur de monde est un objectif obligatoire du projet. La première expérience jouable peut utiliser un monde préparé. Les futures décisions techniques devront préserver la possibilité de remplacer ce monde par un monde généré. Le générateur devra figurer explicitement dans la feuille de route GAME-DESIGN-05. Sa réalisation reste suspendue jusqu'à autorisation.
### A04 — Matière originelle
La matière originelle constitue une véritable caractéristique fondatrice de l'habitant. Son origine devra être conservée dans son identité persistante. Elle pourra avoir une portée uniquement symbolique dans la première expérience jouable. Elle devra acquérir des conséquences effectives lorsque les caractéristiques des habitants auront été suffisamment définies. La nature des effets, leur intensité et leur éventuelle transmission aux descendants seront arbitrées ultérieurement. Cette évolution devra être inscrite dans la feuille de route. Les exemples de matières et d'effets ne constituent pas un catalogue validé.
### A07 — Création physique
Le joueur doit pouvoir bénéficier des possibilités de personnalisation physique et de génération procédurale déjà validées dans Microcosme. L'interface de création intégrée au jeu pourra être réorganisée pour améliorer l'expérience du joueur, sans supprimer les acquis artistiques et techniques. L'atelier de conception restera disponible pour poursuivre les travaux futurs. L'organisation exacte de l'interface n'est pas décidée.
## Clôture
Les formulations R02 remplacent les propositions ouvertes R01, conservées ci-dessus à titre historique. Les neuf autres arbitrages restent inchangés. Les engagements différés A02 et A04 devront être repris dans GD05 ; aucun développement ni mission Codex autorisé. Niveau Codex : aucun.


---

Source : [GD-04.03-R01_PREMIERES_MINUTES.md](GD-04.03-R01_PREMIERES_MINUTES.md) ; blob bc1b720c9feb0e3a07626cb8fea86e17f46e5abf

# GD-04.03-R01 — Les premières minutes
Statut : 13/13 validés par le porteur. GD-04.04 autorisé en conception uniquement. Référence GD-04.02, commit 0f66c5b281dc9f692918b21525badfbf5c8a29e5.
## Arbitrages validés
- A01 Éveil autonome : les habitants commencent à vivre et à prendre des initiatives sans attendre les instructions du joueur.
- A02 État initial viable : les fondateurs disposent de conditions initiales viables et de capacités élémentaires, sans détresse artificiellement imposée ni civilisation préconstituée.
- A03 Découverte progressive : retenir les cinq découvertes D01 à D05 comme objectifs d'expérience, sans les transformer en missions obligatoires.
- A04 Différenciation individuelle : permettre au joueur d'observer des réactions différentes entre habitants placés dans des circonstances similaires.
- A05 Profondeur d'information : organiser l'information selon trois niveaux conceptuels : observer, comprendre et approfondir.
- A06 Explications authentiques : les explications des comportements doivent provenir des mécanismes réels de simulation, sans justification fictive ajoutée après coup.
- A07 Émergence des situations : créer les conditions d'apparition naturelle des premiers événements intéressants, sans imposer leur ordre ni leur occurrence individuelle.
- A08 Attention du joueur : prévoir l'observation libre, le suivi individuel et le signalement des événements significatifs.
- A09 Mémoire des événements : permettre au joueur de retrouver les événements significatifs sans transformer le journal en flux exhaustif de données techniques.
- A10 Maîtrise du temps : prévoir la pause, la vitesse normale et l'accélération, sans altérer arbitrairement les règles de simulation.
- A11 Intervention facultative : rendre possible une première intervention divine, sans imposer son utilisation ni provoquer artificiellement une difficulté pour la justifier.
- A12 Accompagnement discret : préférer des indications contextuelles à un tutoriel linéaire obligatoire.
- A13 Seuil qualitatif : évaluer les premières minutes par les découvertes et l'engagement du joueur plutôt que par une durée fixe.
## Découvertes D01–D05
D01 Ils sont vivants : déplacements, perceptions et initiatives autonomes.
D02 Ils sont différents : réactions individuelles distinctes dans des circonstances similaires.
D03 Ils sont compréhensibles : accès aux raisons des comportements.
D04 Ils construisent des relations : interactions et expériences communes.
D05 Je peux influencer leur existence : intervention sur le monde et observation des conséquences.
## Remarque originale du porteur
« J’attire l’attention sur la qualité de la formulation et la compréhension. Par exemple explore est trés brute comme information. Met proposer, cherche de l’eau est immédiatement compréhensible. Si on cherche à comprendre pourquoi,on va apprendre que l’habitant a soif ou qu’un autre a soif etc.. et on approfondis d’avantage, l’habitant a observé que l’eau réduisais la soif par exemple. »
## Exigence transversale de lisibilité — précision A05/A06
Privilégier une formulation intelligible et porteuse de sens plutôt qu'un libellé mécanique générique. Niveau 1 : intention concrète (cherche de l'eau plutôt qu'explore, si l'intention est connue). Niveau 2 : motivation réelle (sa propre soif ou celle d'un autre, selon la simulation). Niveau 3 : origine de la décision, perceptions, connaissances acquises, souvenirs et autres facteurs réellement pertinents (a observé que l'eau étanche la soif). Ne jamais inventer une intention, une motivation, un souvenir ou une connaissance absents de la simulation. Les trois niveaux sont conceptuels, non une spécification d'interface. Exemple illustratif : Alix cherche de l'eau pour John, souhaite l'aider car il a soif, et mobilise une connaissance acquise sur l'eau ; uniquement si ces éléments sont attestés par la simulation.
## Conditions et déroulement de référence
Six fondateurs viables, besoins évolutifs, connaissance initiale limitée, capacités élémentaires, relations non prédéterminées, trace de l'éveil, aucune civilisation préconstituée, destins ouverts. Distinguer capacités innées et connaissances acquises. Situations possibles : besoin, découverte de ressource, rencontre, convoitise commune, éloignement, difficulté ; aucune séquence imposée. Observation libre, suivi individuel, journal sélectif et retrouvable. Pause, vitesse normale et accélération sans perte arbitraire de cohérence ou de lisibilité. Intervention libre ou abstention, puis découverte des conséquences selon B00. Indications contextuelles sans tutoriel linéaire obligatoire.
## Seuil qualitatif
Le joueur sait observer, comprend au moins certaines actions, commence à distinguer les individus, sait comment influencer leur existence et souhaite connaître la suite. Aucune durée fixe.
## Réserves
Les exemples, valeurs, maquettes et situations sont illustratifs, non des spécifications techniques ni des fonctionnalités attestées. Pouvoirs, coûts, conséquences religieuses et vitesses exactes restent à arbitrer. Garanties G01–06 et réserves GD02 préservées. Engagements différés GD04.02 A02/A04 à reprendre en GD05. Biologie approfondie et générateur de monde suspendus. Aucun développement ni mission Codex. Niveau Codex : aucun.


---

Source : [GD-04.04-R01_PREMIERES_HISTOIRES.md](GD-04.04-R01_PREMIERES_HISTOIRES.md) ; blob d833ee2e8f70d51a3d5f024575486b016e479873

# GD-04.04-R01 — Les premières histoires
Statut : 13/13 validés, sans modification de fond. Le porteur demande en outre un document directeur évolutif pour éviter les pertes d'information.
## Arbitrages
- A01 Continuité narrative : une histoire émerge lorsque des événements et leurs conséquences s'inscrivent dans une continuité.
- A02 Quatre degrés narratifs : retenir l'action, l'interaction, la continuité et l'histoire comme grille de lecture de la richesse narrative.
- A03 Six ingrédients : retenir l'individualité, les motivations, les interactions, la mémoire, les conséquences et l'évolution comme propriétés narratives, sans créer de nouveaux moteurs par principe.
- A04 Cinq familles d'histoires : retenir les histoires individuelles, relationnelles, collectives, environnementales et divines comme références de conception.
- A05 Mémoire influente : les expériences passées doivent pouvoir influencer les décisions présentes et futures.
- A06 Relations asymétriques : deux habitants peuvent éprouver et interpréter différemment leur relation.
- A07 Richesse relationnelle : ne pas réduire conceptuellement les relations à une appréciation positive ou négative unique, sans arrêter prématurément leur modèle technique.
- A08 Lisibilité narrative : présenter les relations et les histoires dans un langage compréhensible, avec accès progressif à leurs causes réelles.
- A09 Traçabilité historique : permettre de retrouver les événements significatifs qui expliquent une situation présente.
- A10 Influence sans scénario imposé : permettre au joueur de favoriser certaines évolutions sans imposer systématiquement leur résultat ni prédéterminer les destins.
- A11 Histoires ordinaires : reconnaître les habitudes, les préférences et leurs évolutions comme sources d'intérêt narratif, sans dépendre d'événements spectaculaires.
- A12 Émergence indépendante des quêtes : les histoires des habitants doivent pouvoir apparaître indépendamment des objectifs de progression du joueur.
- A13 Seuil narratif : la première expérience doit permettre au joueur de comprendre une évolution individuelle ou relationnelle et de former spontanément une attente concernant son avenir.
## Grilles de référence
Action : événement individuel compréhensible. Interaction : événement impliquant plusieurs individus. Continuité : expérience passée influençant une décision présente. Histoire : succession d'événements transformant durablement l'existence.
H01 individuelles : habitudes, connaissances, préférences. H02 relationnelles : rapprochement, entraide, évitement. H03 collectives : difficulté commune, découverte partagée, coordination spontanée. H04 environnementales : ressources, lieux, changements du milieu. H05 divines : intervention, conséquences et éventuelle interprétation. Familles non exclusives.
## Illustrations non prescriptives
Alix et John : rencontre, aide, souvenir, préférence, éventuelle réciprocité, nouvelle situation, avenir ouvert. Mila fréquente un lieu puis change d'habitude : le joueur s'interroge. Les relations peuvent différer selon les individus et leur nature (affection, confiance, intérêt, familiarité illustratifs uniquement). Le joueur peut favoriser des circonstances sans imposer un résultat. Aucun catalogue de variables ni scénario obligatoire.
## Seuil
Reconnaître des comportements individuels, comprendre l'origine d'une relation ou préférence, observer l'influence du passé, suivre une évolution impliquant plusieurs habitants, former une attente spontanée. Les explications doivent être authentiques conformément à GD-04.03 A05/A06.
## Réserves
Ne pas complexifier prématurément la psychologie. Grilles conceptuelles, non architecture technique. Pouvoirs et limites à arbitrer en GD-04.05. Garanties antérieures et engagements différés maintenus. Aucun développement ni Codex.


---

Source : [GD-04.05-R01_RELATION_DIVINE.md](GD-04.05-R01_RELATION_DIVINE.md), commit 897439d387b5d2ae2e380b12f8abbb564ea584e1

# GD-04.05-R01 — Première relation divine
Statut : 18/18 validés après R02. GD-04.06 autorisé en conception uniquement.
## Arbitrages validés
- A01 Réciprocité divine : la relation fonctionne dans les deux sens, interventions du dieu et initiatives, croyances et interprétations des habitants.
- A02 Trace originelle : l'éveil constitue une première expérience potentiellement associée au divin, sans déterminer définitivement la foi des fondateurs.
- A04 Interprétation subjective : les habitants interprètent les événements selon leurs perceptions, connaissances, souvenirs et expériences.
- A06 Prière autonome : la prière résulte d'une situation vécue et de la représentation du divin propre à l'habitant.
- A07 Diversité des prières : préserver les demandes matérielles, préoccupations personnelles, interrogations et expressions de gratitude comme possibilités futures.
- A08 Liberté de réponse : le joueur peut répondre, intervenir indirectement, attendre ou ne pas intervenir, sans obligation de satisfaire une prière.
- A11 Transmission des croyances : permettre à terme la transmission des croyances entre habitants et entre générations, sans garantir l'adhésion du destinataire.
- A13 Première intervention : privilégier une intervention environnementale observable pour la première expérience, sans arrêter le catalogue de pouvoirs.
- A14 Lisibilité religieuse : permettre de comprendre les croyances, leurs causes et leur évolution, en distinguant les faits des interprétations.
- A15 Seuil relationnel : la première expérience doit permettre l'émergence d'une boucle relationnelle divine complète, sans rendre nécessaire l'incarnation effective.
## Historique des propositions R01 remplacées par R02
- A03 Nature de la croyance : distinguer conceptuellement existence, attribution, confiance, représentation et relation, sans imposer cinq variables techniques.
- A05 Croyance et réalité : un habitant peut ne pas reconnaître une intervention divine réelle ou attribuer au dieu un événement naturel.
- A09 Conséquences non transactionnelles : les interventions et le silence influencent potentiellement les croyances par l'expérience et l'interprétation, sans récompense ou sanction religieuse automatique.
- A10 Foi et progression : préserver le rôle de la foi dans la progression divine et l'incarnation, sans la réduire à une monnaie obtenue en satisfaisant des demandes.
- A12 Familles de pouvoirs : retenir les interventions sur le monde, l'individu, la connaissance et les lignées comme familles conceptuelles à préserver.
## Retour original du porteur
« A03 je ne suis pas sûr de bien cerner la nature des croyances. A05, je suis ok dans le principe, mais je ne veux pas que le joueur IA la sensation que rien n’est maîtrisable. D’ailleurs cet arbitrage pose cette question, qu’est ce que le joueur peut maîtriser dans se jeu? Même si rien n’est arbitraire, puisqu’en cherchant le joueur va comprendre ce qu’il se passe, j’ai peur qu’en plus de le dés posséder des jetons, je le dépossède également de ses actions. C’est juste une remarque. A09, idem, je suis d’accord avec l’arbitrage, mais comment le joueur peut avoir conscience de ses actions, si rien n’est prévisible. A10 rejoins cette remarque.  Moment le joueur planifié sa condition de victoire, si ses actions n’ont pas de boucle de risque récompenses? Pourquoi un jouer répond aux prières, s’il n’espère rien en retour? A12, je suis ok dans le principe, mais il faudra que les familles de pouvoirs puissent s’enrichir en fonction des besoins ludiques. »
## Contexte de conception R01
Boucle relationnelle : situation vécue, initiative éventuelle de l'habitant, décision divine, expérience nouvelle, interprétation, évolution de la relation. Exemple illustratif : apparition d'eau, témoin direct, découverte indirecte, récit transmis. Prière authentiquement motivée, réponse directe ou indirecte, attente ou abstention. Distinguer faits et interprétations ; consultation de l'état, des causes et de l'historique. Une première prière simple et une intervention observable peuvent suffire ; diversité des cultes, autels, mythologies, dons individuels et de lignée, incarnation et transmission intergénérationnelle restent des ambitions. Aucun exemple n'est un scénario imposé ni une spécification technique.
## Historique des questions ouvertes en R01
Clarifier la nature des croyances, la maîtrise effective du joueur, la prévisibilité avant action, le retour causal après action, les risques et récompenses, la planification de la victoire et l'extensibilité des pouvoirs. Ne pas confondre autonomie et absence de maîtrise. Ces questions ont reçu les orientations R02 ci-dessous ; leurs modalités détaillées restent à concevoir. Ne pas rouvrir les dix validations.
## Contraintes
Garanties antérieures et engagements différés préservés. Aucun développement ni Codex.
## R02 — Arbitrages validés intégralement, sans remarque
- A03 Nature des croyances : distinguer la conviction, la représentation du divin et la relation au dieu. Les expériences et leurs interprétations peuvent modifier ces composantes.
- A05 Incertitude maîtrisable : préserver la subjectivité des croyances tout en donnant au joueur les informations et les moyens nécessaires pour anticiper et favoriser certaines conséquences.
- A09 Risque et récompense : les interventions doivent pouvoir produire des bénéfices concrets et des risques compréhensibles. Les conséquences religieuses restent liées aux expériences et interprétations des habitants.
- A10 Progression planifiable : la foi participe à une progression divine lisible et stratégiquement planifiable. Les objectifs, conditions et récompenses doivent être compréhensibles, sans réduire la croyance à une transaction automatique.
- A12 Pouvoirs extensibles : conserver les quatre familles initiales comme références ouvertes. Autoriser leur enrichissement et l'apparition de nouvelles familles selon les besoins ludiques.
- A16 Maîtrise effective du joueur : distinguer maîtrise directe, maîtrise stratégique, influence et émergence. Garantir au joueur de véritables domaines de contrôle.
- A17 Lisibilité des interventions : permettre au joueur d'anticiper les effets de ses actions, d'en constater les résultats et d'en comprendre les conséquences réelles, immédiates ou différées.
- A18 Économie divine ouverte : ne pas exclure les ressources, coûts, jauges et récompenses numériques. Étudier leur intérêt ludique dans GD-04.06 sans arrêter prématurément leur modèle.
## Précisions de conception R02
Conviction : ce que l'habitant tient pour vrai et sa certitude ; représentation : nature, pouvoirs et intentions supposés du dieu ; relation : sentiments et attentes envers lui. L'attribution est un mécanisme d'évolution, pas nécessairement une variable séparée. Maîtrise directe : effet autorisé garanti ; stratégique : conditions favorables ; influence : individus autonomes ; émergence : évolutions spontanées. Prévisions fondées sur les mécanismes réels, distinction entre effet certain et conséquences incertaines. Boucle objectif, compréhension, stratégie, engagement, résultat, récompense, apprentissage. Bénéfices matériels, relationnels, stratégiques, divins et émotionnels possibles ; risques de coûts, occasions manquées et effets environnementaux ou différés. Journal causal sans attribution artificielle. Familles initiales monde, individu, connaissance, lignée, extensibles. Progression historique (acquis potentiellement irréversibles) et vivante (conditions évolutives) proposées comme pistes pour GD04.06, non jalons validés. Économie divine ouverte : foi, énergie, temps ou autres ressources à étudier. Exemples, chiffres, maquettes, pouvoirs précis et conditions de victoire illustratifs, non spécifications. Les dix validations R01 restent inchangées ; les cinq formulations R02 remplacent les anciennes et A16–18 sont ajoutés. Aucun développement ni Codex.

---

Source : [GD-04.06-R01_PROGRESSION.md](GD-04.06-R01_PROGRESSION.md), commit e87e0ad8efb14b194cde3d8cb236cd1face2d97e

# GD-04.06-R01 — La progression de l'expérience
Statut : 15/15 validés sans remarque. GD-04.07 autorisé en conception uniquement.
## Arbitrages validés
- A01 Quatre progressions : retenir la progression du peuple, la progression divine, la progression personnelle du joueur et la progression vers l'incarnation.
- A02 Boucle de progression : relier observation, objectif, action, résultat, bénéfice et élargissement des possibilités, en complément de B00.
- A03 Feuille de route : prévoir une progression vers l'incarnation consultable, compréhensible et stratégiquement planifiable.
- A04 Fondations historiques : prévoir des réalisations durables pouvant constituer des acquis irréversibles de la progression.
- A05 Conditions vivantes : distinguer les acquis historiques des conditions actuelles du peuple, susceptibles d'évoluer favorablement ou défavorablement.
- A06 Progression non linéaire : permettre plusieurs stratégies pour progresser, sans imposer une succession unique de missions.
- A07 Liberté du style divin : permettre au joueur de développer et de faire évoluer sa propre manière d'être un dieu, sans classes obligatoires.
- A08 Modèle économique E03 : retenir comme orientation une distinction entre la foi des habitants, la puissance divine et la capacité d'action disponible, sans fixer leurs formules ni leurs modalités exactes.
- A09 Arbitrages économiques : prévoir de véritables choix d'utilisation des capacités divines, avec coûts, priorités et occasions concurrentes.
- A10 Enrichissement des pouvoirs : retenir la diversité, l'intensité, la précision et l'efficacité comme axes possibles de progression des pouvoirs.
- A11 Récompenses : distinguer les bénéfices immédiats des récompenses durables de progression et rendre les deux compréhensibles.
- A12 Cohérence des récompenses : éviter que la répétition mécanique ou la fabrication artificielle de problèmes permette une progression sans évolution significative.
- A13 Objectifs personnels : préserver la possibilité pour le joueur de poursuivre des ambitions libres, indépendamment de la feuille de route officielle.
- A14 Première progression jouable : permettre au joueur d'expérimenter au moins une boucle stratégique complète et une récompense durable dans la première expérience.
- A15 Projection vers la victoire : rendre perceptible le chemin vers l'incarnation dès la première expérience, sans exiger que celle-ci soit effectivement accessible.
## Références de conception
PR01 peuple (connaissances, relations, société), PR02 divine (capacités), PR03 joueur (expertise), PR04 incarnation (objectifs). Progressions non nécessairement synchrones. Boucle : observer, identifier un objectif, agir ou non conformément à B00, découvrir les résultats, obtenir des bénéfices, élargir les possibilités. Feuille de route : objectifs fondateurs, conditions vivantes, objectifs personnels libres ; les deux premiers participent à la victoire. Exemples non prescriptifs de styles : protecteur, instructeur, créateur, dieu des épreuves ; ni classes ni spécialisations obligatoires.
## Économie
E01 pouvoirs illimités, E02 foi consommable, E03 foi et capacité distinctes. E03 retenu comme orientation : foi relationnelle pouvant contribuer à la puissance, capacité d'action distincte limitée permettant des arbitrages ; aucune formule, régénération, plafond ou unité validés. Exemple fictif : réserve 100, source 40, protection 25, enrichissement territorial 60. Ces valeurs et pouvoirs ne sont pas des spécifications. Axes possibles : diversité, intensité, précision, efficacité. Récompenses immédiates (besoin satisfait, transformation, relation) et durables (fondation, pouvoir, capacité, connaissance stratégique). Éviter l'exploitation répétitive sans évolution significative ; ne pas interdire les épreuves ayant un sens ludique.
## Première expérience
Créer six fondateurs, découvrir leurs histoires, se fixer un objectif, utiliser ses capacités, observer le résultat, constater un bénéfice et une progression durable, souhaiter poursuivre. Au moins une boucle stratégique complète et une récompense durable ; nature exacte à arbitrer en GD04.07. Incarnation perceptible mais non nécessairement accessible. Exemples de jalons (première reconnaissance, prière, pratique collective, lieu consacré) illustratifs, non conditions de victoire validées.
## Réserves
Aucun équilibrage ni faisabilité technique attestés. B00, garanties G01–06, engagements différés GD04.02 et réserves GD02 préservés. Biologie approfondie et générateur de monde suspendus. Aucun développement ni Codex.

---

Source : [GD-04.07-R01_PERIMETRE_JOUABLE.md](GD-04.07-R01_PERIMETRE_JOUABLE.md), commit 2203e83d87f6c2743be922c4a38f2e22699f6900

# GD-04.07-R01 — Le premier périmètre jouable
Statut : 16/16 validés sans remarque. GD-04.08 autorisé en conception uniquement.
## Arbitrages validés
- A01 Périmètre B : retenir une première expérience divine complète à petite échelle, plutôt qu'une simple simulation observable ou une civilisation approfondie.
- A02 Monde habitable : prévoir un territoire préparé, plusieurs lieux distincts, des ressources et un choix de lieu de naissance, en préservant la future génération du monde.
- A03 Première souche : intégrer la création des six fondateurs, les modes de personnalisation validés, les noms, la matière originelle et le premier souffle.
- A04 Vie autonome minimale : retenir un noyau fonctionnel des six moteurs universels permettant une vie autonome intelligible, sans exiger la biologie exhaustive.
- A05 Histoires émergentes : permettre des interactions, expériences communes, préférences et évolutions relationnelles authentiques.
- A06 Omniscience jouable : intégrer les niveaux d'information, le suivi individuel, le journal, l'historique et la maîtrise du temps nécessaires à la compréhension.
- A07 Relation divine minimale : permettre des croyances évolutives, des interprétations, des prières motivées et des conséquences relationnelles compréhensibles.
- A08 Trois pouvoirs initiaux : retenir comme périmètre cible l'apparition d'eau, l'abondance alimentaire locale et le signe divin, sous réserve de faisabilité et de définition détaillée.
- A09 Économie minimale : prévoir une réserve unique de capacité divine, distincte de la foi et de la puissance, avec des coûts compréhensibles et des choix concurrents.
- A10 Récupération de capacité : prévoir un mécanisme de récupération évitant le blocage définitif du joueur après ses premières interventions.
- A11 Première récompense durable : retenir une fondation historique accompagnée d'une amélioration durable de la capacité divine comme récompense cible.
- A12 Première réalisation : retenir la reconnaissance divine comme premier objectif officiel proposé, accessible par plusieurs stratégies. Ses critères exacts restent à définir.
- A13 Feuille de route initiale : rendre consultables la première réalisation, les acquis et les perspectives de progression vers l'incarnation.
- A14 Continuité de la partie : permettre la sauvegarde, la reprise et la poursuite du monde après la première réalisation, avec préservation des états significatifs.
- A15 Périmètre différé : reporter les fonctionnalités non indispensables identifiées dans la section 9 de la proposition, sans abandonner les engagements ni supprimer les acquis.
- A16 Transition vers la production : utiliser les huit ensembles FJ01–FJ08 comme références fonctionnelles pour GAME-DESIGN-05, sans les considérer comme des lots techniques déjà définis.
## Parcours cible
Nom de travail provisoire : La première souche. Découvrir un territoire inhabité, choisir le lieu de naissance, modeler six fondateurs (matière, apparence, nom), premier souffle, découverte de leurs besoins et apprentissages, histoires émergentes, décisions divines, première réalisation durable. Parcours d'expérience, non séquence de missions imposée. La vie continue après la réalisation.
## Référentiel fonctionnel
| Ensemble | Périmètre |
|---|---|
| FJ01 Monde habitable | Territoire préparé, lieux distincts, ressources exploitables, caractéristiques environnementales influentes, choix du lieu de naissance. |
| FJ02 Première souche | Six fondateurs, création manuelle/procédurale/mixte, noms, matière persistante, premier souffle, réutilisation des acquis de l'atelier. |
| FJ03 Vie autonome | M1 régulation des besoins, M2 perception, M3 compréhension des effets des ressources, M4 choix d'intentions, M5 déplacement/exploration/utilisation/interactions, M6 apprentissage et réutilisation des expériences. Besoins et actions exacts à définir. |
| FJ04 Relations et histoires | Rencontres, échanges, entraide, préférences, expériences communes et évolution réelle des relations. |
| FJ05 Omniscience | Observer/comprendre/approfondir, explications authentiques, observation libre, suivi individuel, journal et historique, maîtrise du temps. |
| FJ06 Relation divine | Représentation élémentaire du dieu, interprétations, prières motivées, évolution relationnelle et causes lisibles. |
| FJ07 Pouvoirs et économie | Trois pouvoirs cibles, réserve unique, coûts, choix concurrents, récupération, anticipation et retour causal. |
| FJ08 Progression et continuité | Récompense durable, feuille de route, sauvegarde/reprise des identités, apparences, connaissances, relations, croyances et transformations significatives effectivement présentes. |
## Pouvoirs et économie
POU-V1-01 faire apparaître de l'eau : créer une ressource répondant à un besoin. POU-V1-02 favoriser l'abondance : augmenter localement une ressource alimentaire existante. POU-V1-03 produire un signe divin : manifestation perceptible destinée à attirer l'attention ou favoriser la reconnaissance, sans imposer la croyance. Effets précis, limites, coûts, activation, faisabilité et équilibrage ouverts. E03 conservé ; réserve unique récupérable, distincte de la foi et de la puissance. Illustration non normative : réserve 100, coûts 40/35/20.
## Réalisation et récompenses
Options R01 fondation historique, R02 amélioration de capacité divine, R03 nouveau pouvoir. R01+R02 retenues comme cible ; R03 reportée. Première réalisation : reconnaissance divine, une partie du peuple reconnaît l'existence du dieu et établit une première relation significative. Plusieurs stratégies possibles, seuils et critères exacts ouverts, pas de nombre arbitraire de croyants. Feuille de route consultable, incarnation perceptible mais non effective.
## Périmètre différé (section 9)
Générateur de monde obligatoire à terme ; biologie approfondie au-delà des besoins indispensables ; reproduction et généalogie ; enfance et vieillissement complet ; effets approfondis des matières originelles (origine persistante) ; civilisations complexes ; religions organisées ; dons héréditaires ; arbre complet de pouvoirs ; simulation planétaire approfondie ; incarnation effective. Également exploration planétaire étendue, écosystèmes approfondis, climat complexe, diversité exhaustive des biotopes. Préserver les acquis et la compatibilité future.
## Comparaison des périmètres
A simulation observable : insuffisant pour tester relation divine et stratégie. B première expérience divine : retenu. C première civilisation avec générations et cultes : reporté. FJ01–08 ne sont pas des lots techniques. Garanties G01–06, engagements différés GD04.02 et réserves GD02 préservés. Aucun développement ni Codex.

---

Source : [GD-04.08-R01_CRITERES_REUSSITE.md](GD-04.08-R01_CRITERES_REUSSITE.md), commit b7899facf67775b788eeac9c7d96dbc4a74bbce4

# GD-04.08-R01 — Critères de réussite
Statut : 15/15 validés sans remarque. Conception GD04 intégralement validée.
## Arbitrages
- A01 Trois niveaux de réussite : distinguer réussite technique, fonctionnelle et ludique. Aucune ne peut se substituer aux autres.
- A02 Dix critères ludiques : retenir les critères CR01 à CR10 comme référentiel d'évaluation de la première expérience.
- A03 Échelle d'évaluation : retenir une échelle qualitative de 0 à 3, fondée sur des observations et des preuves.
- A04 Seuil ludique : viser au minimum le niveau 2 pour chacun des dix critères, sans compensation par une moyenne générale.
- A05 Recette fonctionnelle : vérifier individuellement les huit ensembles FJ01–FJ08 et leurs interactions.
- A06 Scénarios de recette : retenir les sept situations REC01–REC07 comme références de vérification, sans en faire des scénarios imposés dans le jeu.
- A07 Diversité stratégique : vérifier que plusieurs approches permettent de progresser vers la première réalisation.
- A08 Authenticité causale : vérifier que les histoires, comportements, croyances et conséquences proviennent des mécanismes réels de simulation.
- A09 Garanties techniques : préserver les acquis, la stabilité, les identités, les sauvegardes, la traçabilité et la qualité d'utilisation sur iPad.
- A10 Validation physique : maintenir une recette du porteur sur Safari iPad, distincte des tests automatisés et simulés.
- A11 Recette extérieure : prévoir une première expérimentation auprès de personnes étrangères à la conception du jeu.
- A12 Évaluation qualitative : privilégier les questions ouvertes, l'observation des comportements du joueur et la confrontation des retours aux faits.
- A13 Amélioration ciblée : en cas d'insuffisance ludique, identifier les causes avant d'élargir le périmètre fonctionnel.
- A14 Conditions de réussite : conditionner la validation de la première expérience à la satisfaction des exigences techniques, fonctionnelles et ludiques définies.
- A15 Transition vers GAME-DESIGN-05 : utiliser les critères de réussite comme références obligatoires de la future feuille de route, sans autoriser de développement à ce stade.
## Critères ludiques et preuves
| ID | Critère | Indicateur |
|---|---|---|
| CR01 | Sentiment de création | Reconnaît ses fondateurs, se souvient de ses choix, considère le peuple comme sien. |
| CR02 | Illusion de la vie | Observe sans intervenir des initiatives autonomes cohérentes et intéressantes. |
| CR03 | Compréhension | Explique pourquoi un habitant agit et comment il a décidé. |
| CR04 | Individualité | Reconnaît les habitants par comportements, préférences ou relations, pas seulement apparence. |
| CR05 | Attachement | Suit spontanément un habitant, s'inquiète ou souhaite une évolution favorable. |
| CR06 | Émergence narrative | Raconte une histoire reliant événements et conséquences. |
| CR07 | Maîtrise divine | Fixe un objectif, choisit une intervention adaptée, constate un effet correspondant au moins partiellement à son intention. |
| CR08 | Réciprocité divine | Observe prière, interprétation ou évolution de croyance authentiquement liée aux expériences. |
| CR09 | Progression stratégique | Arbitre entre possibilités, obtient un bénéfice et constate une progression durable. |
| CR10 | Envie de poursuivre | Après la première réalisation, conserve des questions, projets ou ambitions propres. |
Échelle : 0 absent ; 1 fragile (difficile ou assistance importante) ; 2 convaincant (naturel, remplit son rôle) ; 3 marquant (véritable plaisir). Non évalué distinct de 0. Minimum 2 pour chaque critère, aucune compensation par moyenne.
## Recette fonctionnelle
FJ01 territoire habitable et influence réelle ; FJ02 six fondateurs créés/personnalisés/introduits ; FJ03 six moteurs et autonomie cohérente ; FJ04 expériences modifiant relations et décisions ; FJ05 explications causalement exactes ; FJ06 croyances, prières, interprétations évolutives ; FJ07 pouvoirs, coûts, effets, récupération ; FJ08 réalisation, récompense, sauvegarde et reprise. Vérifier interactions.
## Scénarios
- REC01 Une naissance : créer six fondateurs, choisir lieu, éveil autonome.
- REC02 Monde sans intervention : initiatives, apprentissages et interactions sans assistance divine.
- REC03 Histoire émergente : évolution individuelle/relationnelle et causes historiques.
- REC04 Intervention intentionnelle : objectif, pouvoir, effet direct et conséquences indirectes.
- REC05 Relation divine : prière motivée, réponse ou abstention, évolution relationnelle.
- REC06 Première réalisation : reconnaissance divine par stratégie compréhensible, récompense durable ; plusieurs approches.
- REC07 Monde retrouvé : sauvegarder, fermer, reprendre, retrouver habitants, histoire et acquis.
Protocoles de test, non scripts de jeu. Exemple Alix aide John : vérifier perception, connaissance, motivation et décision réelles, pas événement préprogrammé.
## Qualité technique
Références locales GD04.08/QT01–06 (ne remplacent pas les questions QT de GD03) : non-régression ; identité/apparence persistantes ; sauvegardes ; stabilité simulation ; fluidité et utilisabilité Safari iPad ; traçabilité. Seuils chiffrés et architecture à définir. Distinguer tests automatisés/simulés et iPad physique.
## Recette humaine
Recette technique, porteur sur iPad, extérieure sans connaissance préalable des documents. Groupe indicatif 3–5 personnes, non représentatif statistiquement. Questions ouvertes : qu'as-tu eu l'impression de faire ? Un habitant mémorable ? Une histoire ? Comportements incompris ? Objectif souhaité ? Importance des décisions ? Frustration/ennui ? Que ferais-tu ensuite ? Confronter déclarations aux comportements.
## Diagnostic avant extension
Ennui : rythme, événements, actions ; absence d'attachement : individualité, continuité, relations ; incompréhension : lisibilité et causalité ; impuissance : maîtrise, prévisibilité, choix ; absence de direction : objectifs, accompagnement, feuille de route ; absence d'envie de poursuivre : récompenses, perspectives, histoires.
## Conditions cumulatives
Huit ensembles opérationnels et interconnectés ; garanties techniques et non-régression ; sept scénarios validés ; dix critères au seuil ; recette physique iPad ; première recette extérieure réalisée ; engagements différés et acquis préservés. Aucune recette réelle attestée à ce stade. Aucun développement ni Codex.

## Documents de clôture
- [GAME-DESIGN-04_SYNTHESE_CLOTURE.md](GAME-DESIGN-04_SYNTHESE_CLOTURE.md)
- [GAME-DESIGN-04_RAPPORT_CONFORMITE.md](GAME-DESIGN-04_RAPPORT_CONFORMITE.md)
- [GAME-DESIGN-05_DOSSIER_MIGRATION.md](GAME-DESIGN-05_DOSSIER_MIGRATION.md)

## Protocole permanent du projet
Appliquer le [protocole documentaire permanent](PROTOCOLE_DOCUMENTAIRE_PERMANENT.md) à chaque futur chantier, conformément à la demande du porteur. Il pérennise la méthode GD04 et ne remplace aucun arbitrage validé.
