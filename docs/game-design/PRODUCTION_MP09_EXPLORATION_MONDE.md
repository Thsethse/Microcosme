# MP09 — Exploration stratégique du monde

## Expression originale du porteur

Alors plusieurs choses. Je le vois comme un outil graphique à usage procédural pour le monde d’une part, et pour le joueur d’autre part, utilisable en dehors du jeu, mais aussi en jeu au besoin. Mais presque j’irais plus loin. Les habitants pourraient aussi l’utiliser pour modifier le paysage. Aprés cet éditeur sera bien pour créer tous les détails, végétations arbres , et multitude de détails interactionnels avec les habitants. On verra ensemble ce qu’il faut pour construire le monde lui même, deblaniére dynamique et procédural et modifiable en jeu, donc évolutif. Aprés pour le monde, indépendamment des reliefs etc, il ya un sol. Le sol servira de zone pour tel,ou tel végétation par exemple, ou sera plus favorable pour telle forme de vie ou tel minéraux. On va encore explorer parce qu’il t’a beaucoup d’idée

## Pistes non arbitrées
- Socle commun de transformation exploitable par concepteur, génération naturelle, joueur et habitants, avec interfaces et contraintes distinctes.
- Sol comme support fonctionnel de compatibilité et de développement des formes de vie et ressources.
- Distinguer outil graphique, données du monde, règles de génération et évolution, actions des acteurs.
- Explorer librement avant découpage de production ; aucune propriété, architecture ou modification GD05 validée par ce document.

## Exploration 02 — Planisphère et chaîne environnementale

### Expression originale du porteur

Alors, le monde est une planisphére. Vu comme les villageois avancent dedans, je l’imagine trés grande. La planisphère possède une ligne équatorial, et des pôles. Le sol du,monde est composé de zones climatiques. Des zones déterminent le climat , chaud froid, sec humide, altitude qui sont soumis aux modifications des axes pôles et équatoriaux. Dans chaque zone il ya les sols. Les sols sont le revêtement de base. Ex: eau, roches pétrole, lave, nappe fréatique, gaz autres?. La composition des sols a le droit d’être enrichie, calcaire granit marbre charbon que sais -je, il faut le plus petit élément géologique qui,permette le plus d’interactions. Dessus on imagine le revêtement. Terre herbe eau roche mousse etc… on peut vraiment penser à beaucoup de revêtement. Les revêtement seront les conditions pour les détails, exemple émergence de vie animal et végétale. Ensuite dessus on pose les végétaux, minéraux, reliefs , routes chemins lac herbes que sais je. Avec tout cela on possède je crois une chaîne qui permet de singulariser nos régions. N’apparaît à l’écran que la dernière couche, mais il peut y avoir des indices pour les habitants sur ce qui se trouve en bas. Enfin c’est une idée

### Pistes de discussion non arbitrées

Planète → conditions climatiques → composition géologique → revêtement → éléments visibles. Rétroactions possibles. Distinguer matière, forme du terrain, état et représentation ; altitude et relief pourraient agir transversalement. Granularité géologique fonctionnelle plutôt qu'exhaustivité chimique. Indices perceptibles distincts de la réalité cachée. Taille, topologie, profondeur et modalités de simulation ouvertes.

## Exploration 03 — Origine du monde

Expression originale : « Non,on joue sur un monde généré. Pas besoin de génèse. »

Décision explicite : monde initial généré, aucune simulation de genèse planétaire requise. L'évolution dynamique en jeu reste distincte. Paramètres et modalités de génération non arbitrés.

## Exploration 04 — Progression divine par les éléments

### Expression originale du porteur

Alors on ne peut personnaliser le monde au moment de sa création. Mais le dieu peut l’enrichir en ajoutant et modifiant des choses avec ses pouvoirs divins. Enfin… si,un jour je veux pouvoir jouer au jeu, il va falloir revoir les ambitions à la baisse. Peut être que le dieu peut plutôt cliquer sur un élément et le faire évoluer. Par exemple accroître les bienfait énergétique d’une source, d’un lac, ou favoriser la production de poisson dans une zone aquatique? En fait chaque élément peut et(e modifié par le dieux comme si c’était des bâtiments d’un jeu de stratégie, avec des ressources à débloquer, des pré requis et des évolutions. Il ya un coût planétaire à prendre en compte. Lorsque le dieu évolue un élément la terre réagit. Le dieux modifie l’environnement avec les ressources sacrées que doivent trouver les habitants ( des traces du divins). Se faisant, le dieux peut modifier, bénir et autre action divine des éléments. Source d’eau, arbre, roche, animal,que sais-je

### Décision explicite
Pas de personnalisation du monde à sa création par le joueur.

### Orientation exploratoire, non arbitrée
Réduire le périmètre pour atteindre un jeu jouable ; progression divine contextualisée sur les éléments existants, analogue aux améliorations de stratégie ; prérequis, ressources sacrées découvertes par les habitants, coût planétaire et réaction du monde. Distinguer coût divin et conséquence planétaire ; préserver autonomie et absence de foi automatique. Modalités d'acquisition, évolutions, réversibilité et éventuelle création directe ouvertes. Confrontation GD04/GD05 et MP09/MP10 nécessaire avant modification normative.

## Exploration 05 — Orbes, incarnation et boucle de progression

### Expression originale du porteur

Au,moment de la création des premiers habitants, il;pourrait y avoir des preuves du divins ( petites orbes de lumières) qui,tombent dans le monde. Retrouver toutes les orbes permet de se matérialiser dans le monde ( condition de victoire);il faut donc que les habitants réussissent à toutes les trouver de manière plus,ou moins fortuite. Probléme : une orbe est tombé au,pôle nord, il faut traverser la mer et survivre au froid pour la récupérer, il faudra que les peuples progressent pour,y,arriver. Donc le jeu porte sur le fait d’aider les peuples à réussir à retrouver toutes les orbes. Pour se faire le dieux va devoir entretenir la foi,avec ses peuples. Pour aider ses peuples ou les contraintes, le dieu va devoir entretenir avec eux un rapport d’ouvriers. Les peuples en plus de vivre leurs vie vont avoir comme objectif secondaire d’accroître la puissance de leurs dieu. Plus,un dieu,est puissant plus il peut modifier l’environnement pour favoriser ses peuples à se développer. Mais le monde va les mettre au défis. Comment les habitants augmentent la,puissance du dieu. Offrandes, rituels, découvertes du sacré dans les éléments modifiés par lui, réponses au prières, découvertes et interprétation des signes, construction pour le dieu. Plus,un dieu,réuni de,fragments grâce aux habitants, plus;il augmente la puissance de ses actes ( ou les morceaux sont comme des clés pour des pré requis) ont peut se dire que bénir une montagne, ou une région nécessite plus de puissance que de venir ou modifier une herbe.) mais pour compenser cette montée vertueuse, la planète réagit plus fort à mesure que le dieu monte en puissance, et il ya toujours la notion de choix. Investir sa puissance ne permet pas de couvrir tous les aspects du jeu. Il faut investir intelligemment. Je me demande, si tout cela est ludique. Avec en plus les habitants qui,ont leurs richesse intérieur , c’est à voir

### Pistes non arbitrées
Orbes dispersées lors de la création des fondateurs ; récupération par les habitants et incarnation comme victoire proposée. Obstacles géographiques et progression civilisationnelle. Foi et pratiques comme contributions possibles, autonomie et pluralité des motivations à préserver. Distinguer fragments uniques, puissance dépensable et foi ; arbitrer leur articulation. Réaction planétaire croissante et choix d'investissement. Risques : attente passive, blocage procédural, accumulation dominante, instrumentalisation des habitants, périmètre trop vaste. Tester une boucle minimale avant expansion. Confrontation normative ultérieure ; aucune modification GD05 ni lancement de production.

## Exploration 06 — Influence individualisée et tension dieu/habitants

### Expression originale du porteur

Il ya une relation qui,me plaît, c’est que le dieu veut utiliser les pions pour s’incarner. Mais ses ouvriers, peuvent l’oublier, peuvent prioriser d’autres choses. Donc le dieu doit tout le temps les guider par des signes adapté a l’habitant qu’il souhaite voir faire quelque chose en particulier. (Peut être qu’il faut voir ce qu’il aime, ou s’il est plus récéptif lors de ses rêves, ou il n’écoute que tel ou tel habitant) il ya un jeu de manipulation de la part du dieu, et d’interprétation de la part de l’habitant,  ou  les préserver en protégeant son « troupeau » contre les évènements de la planète le climat la faune, les accidents etc, tout ce qui,peut tuer les habitants, ou les influencer par des,visions des rêves, des révélations, pour les faire progresser ou leurs donner des priorités. Bref le dieu aurait plusieurs moyens d’aiguiller les habitants, mais ceux là doivent quoi qu’il en soit répondre à leurs besoins propres, et donc ils peuvent se détourner. Plus un habitant a de fois plus il priorise l’action de son dieu en priorité. Il faut donc monter la,foi d’un habitant pour l’influencer plus éfficacment. Une fois un habitant dévoué, il faut choisir entre le guider jusqu’à un fragment, ou lui insuffler des idées pour apporter des améliorations sécuritaire ou confort ou autre aux autres habitants,ts, pour garder des habitants en vie, ou le guider à construire des choses qui augmente la foi des autres,et la puissance du dieu, par exemple des autels, des cérémonies , des rites etc. Mais il ya toujours se jeu entre un dieu immortel qui veut atteindre son objectif, et ses pions mortels, qui doivent survivre avant tout, répondre à leurs besoins, et accomplir la tâche du dieu.

### Synthèse exploratoire non arbitrée
Stratégie indirecte : divergence des intérêts et temporalités ; influence adaptée aux individus et à leurs relations, signes/rêves/visions/révélations, interprétation autonome, foi comme facteur de priorité sans contrôle absolu, besoins propres et mortalité. Choix entre recherche de fragments, développement matériel et sécurité, développement religieux et puissance. Protection contre les risques du monde. À explorer : lisibilité de la chaîne intention-perception-interprétation-décision-action, coût et fréquence des signes, persistance des intentions, transmission, prévention du micromanagement et des boucles dominantes. Aucune modification normative ni production.

## Exploration 07 — Localisation des fragments

Expression originale : « Je dirais A, les objectifs doivent être évident pour le joueur, d’autant que pour y arriver le chemin va être sinueux. La difficulté est vraiment la pas dans localiser les orbes. »

Décision explicite : option A, le dieu connaît la localisation des fragments. Le défi porte sur leur récupération par les habitants, non leur localisation par le joueur. Les modalités de représentation, la connaissance du territoire environnant et la transmission aux habitants restent ouvertes. Aucune modification de feuille de route.
