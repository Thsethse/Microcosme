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

## Exploration 08 — Amorçage, investissement et balises

### Expression originale du porteur

Pour commencer. Les premiers habitants ont une foi très forte. Ils sont les plus proches de leurs créateurs. Donc par la prière ils vont donner des raisons au dieu de pouvoir gagner,de la;puissance. Pour répondre à leurs prière le dieu doit pouvoir toujours avoir à porté de main au moins un puis potable qu’il peut déjà améliorer en la bénissant. À chaque fois que les habitants irons boire ils pourrons en fonctions de leurs capacités et interprétation y voir la marque du divin. Ont peut imaginer que le dieu place une quantité de puissance dna sla source et choisis une évolution possible. Tous les X temps la jauge de progression augmente de la puissance investie dedans. Quand elle arrive à terme elle gagne l’évolution. Pour maintenir l’évolution il faut laisser un seuil de puissance déterminé par l’évolution au début.  Cela dit, on arrive à stabiliser les première ressources de puissance. Maintenant comment les investire. La Sa dépend des choix du joueur. Est ce qu’il veut directement aller chercher un fragments? Est ce qu’il veut péréniser , sécuriser développer son peuple, est ce qu’il veut augmenter l’apport énergétique? On entre dans les manière d’influencer les habitants. On place des balises qui lorsqu’elles sont découvertes seront interprétées par les habitants. Le dieu choisis , en fonction de l’élément où il place la balise ce qu’il y a à comprendre de la situation . Ce peut être une propriété, ex: bois flotte, ou une expérience, le bois se casse ou se coupe et se serais bien de trouver le moyen de le couper, ce que ferons les habita,ts de cela reste à voir. Mais ce peut être plein de chose qui aiguille les informations qu’un habitant peut récolter et interpréter. Maintenant pour conduire aux balises. Ce que peut apporter une balise est prédéterminé par les informations de l’élément sélectionné. Chaque information à révéler coûte de la puissance, mais les habitants on une chance d’en apprendre ed’avantage avec leurs propre conception du monde bref. Et maintenant arrive le jeu de l’orientation et de l’influence. Alix est amicale avec Greg. Greg est très récéptif la nuit dans ses rêves à son dieu. La nuit je clique sur lui. Et je dépense de l’énergie pour avoir une vision, je choisis dans ma liste la balise que je souhaite qui soit découverte. Je sais qu’Alix va avoir plus de choses à apprendre que Greg là-bas. J’espère que Greg va parler de sa vision à Alix, sinon je devrait dépenser plus de puissance pour créer un chemin de signe directement adapté à Alix, en espérant qu’elle réussisse le jeu de piste que je lui prépare. Un truc du genre

### Synthèse exploratoire non arbitrée
Foi initiale forte des fondateurs, accès initial garanti à une eau potable améliorable, prières comme occasions de réponse, attribution subjective des bienfaits. Investissement de puissance par cycle dans une évolution, seuil de maintien après acquisition. Balises ancrées dans les informations réelles d'un élément, révélation payante, découverte et interprétation autonomes, apprentissage supplémentaire possible. Orientation directe ou indirecte par visions et signes adaptés, exemple Alix/Greg et transmission sociale non garantie. À préciser : amorçage sans blocage, distinction capacité mobilisable et énergie dépensable, retrait du maintien, durée et réutilisation des balises, coûts, visibilité des résultats, absence de foi automatique. Aucune modification normative ni production.

## Exploration 09 — Puissance non consommable et monde fonctionnel

### Expression originale du porteur

Non je pense que la puissance est disponible sans être consommée. Je pense garder le système d’investissement et de progression vers l’objectif par cycle. Plus on s’éparpille plus la puissance se dilue. Plus,on focalise, plus la puissance est forte. Le dernier points c’est l’investissement d’activation. On peut geler une partie de la puissance pour activer un effet. Donc plus on active d’effet, plus on gèle de la puissance et moins notre force de focalisation permet de mobiliser beaucoup de puissance. Pour augmenter notre pool de puissance, il faut répondre aux prières, obtenir des offrandes ou des constructions à notre gloire ou autres actes de fois. Enfin les fragments divins récupérés, nous permettent d’accéder à de meilleurs effets de balises, ou d’accéder à des évolutions plus puissantes en améliorant les éléments, ou détermine la puissance avec laquelle on peut influencer un habitant. Une dernière remarque le monde est presque totalement interactif par le dieu, il peut s’exprimer dans toute chose. Ce qui implique (même si la carte est réduite) que rien n’est vraiment illustrateur dans le monde. Tout dois servir une fonction.

### Orientations explicites de l'exploration
Puissance unique non consommée, allocation et progression par cycle, focalisation versus dispersion, gel pour activation des effets. Croissance du pool par réponses aux prières et actes de foi (offrandes, constructions, autres). Fragments comme accès à des effets, évolutions et degrés d'influence supérieurs, distincts du pool. Monde presque intégralement interactif par le dieu ; chaque élément représenté doit avoir une fonction, même sur une carte réduite. À préciser : règles de libération, interruption et maintien, calcul des gains, limites de focalisation, réaction planétaire, granularité des éléments et distinction entre rendu graphique et entité fonctionnelle. Aucun changement normatif ni production.

## Exploration 10 — Compensation, contreparties et climax planétaire

### Expression originale du porteur

La nature a à disposition initialement un équilibre de ressource native. Lorsque le;dieu modifie une ressource, la développe ou y installe sa divinité ( les balises) il corrompt l’équilibre natif du monde. Alors la planète tente de retrouver un nouvel équilibre. On a fait en sorte qu’une herbe puisse soigner d’une maladie, alors la terre développe une plante qui lui ressemble mais qui empoisonne. Si 5 zones d’herbes ont cette bénédiction, le monde modifie sur le total des zones d’herbes 5 zones d’herbes qui empoisonnent. Si une ressource est entièrement corrompu par le dieu, alors la planète déclenche l’apparition d’une nouvelle espèce aux effets opposées. C’est une première idée. 2eme idée : chaque à:Élio ration divine a une contre partie. Ex: comp d’amélioration de soin de herbe, tant que maintenue, +2 animaux dangereux autours, respawn tous les 20 jours, ou déclenche vents forts tous les x temps dans cette zone. En gros c’est la contrepartie d’une action divine. Aprés ont peut imaginer que si un fragment est découvert, le minde peut envoyer un petit défis aux peuples, dont la puissance dépend du nombre de fragments trouvés. Ce qui permet à chaque partie de créer un climax pour les derniers fragments et presser l’apparition du dieu sauveur. Imaginons que le dieu vient d’obtenir son 19 eme fragment sur 20. Le monde qui craint pour sa souveraineté, déclenche l’apparition d’un titan, et multiplie les tornades et éruptions. Le monde devient apocalyptique, trouver le dernier fragment est le dernier challenge

### Synthèse exploratoire non arbitrée
Équilibre natif perturbé par les interventions, y compris les balises ; première piste de compensation par ressources opposées et émergence d'espèces ; deuxième piste de contreparties liées aux améliorations maintenues ; troisième piste de défis croissants déclenchés par récupération des fragments, climax avant incarnation. La combinaison des trois niveaux est une proposition de l'assistant, non validée. À explorer : prévisibilité, réversibilité, proportionnalité, prévention des spirales punitives, capacité de réponse des habitants, nature de la volonté planétaire, conditions de défaite, périmètre minimal. Les nombres et exemples ne sont pas des paramètres validés. Aucune modification normative ni production.

## Exploration 11 — Défaite et panthéon interparties

### Expression originale du porteur

Je pense que oui, c’est un jeu qui doit avoir un début, une fin. On peut perdre. Si on a plus d’ouvrier on a perdu, on a plus d’emprise sur le monde. Le seul truc que j’aimerais faire c’est pouvoir sauvegarder dans un panthéon nos habitants coup de cœurs et les utiliser dans d’autres parties, pour débuter un nouveau monde avec toutes leurs constituantes. Mais un habitant d’un âge civilisationnel avancé ne pourrait peut être pas utiliser son plein potentiel au début. D’où l’importance de la descendance et des transmissions. Ont pourrait le faire à tout moment du jeu mais être limité avec le nombre d’habitant à ok a et dans le panthéon.

### Décision explicite et pistes
Partie finie, victoire et défaite possibles ; extinction des habitants = défaite et perte d'emprise. Panthéon interparties envisagé : sauvegarde à tout moment d'habitants favoris, réutilisation comme fondateurs avec leurs constituantes, potentiel limité par le contexte civilisationnel, importance de la descendance et des transmissions, capacité limitée. La formulation finale comporte une ambiguïté sur les limites exactes : nombre sauvegardable par partie et/ou nombre importable au départ, à clarifier avec le porteur. Âge, mémoire, relations, connaissances, identité de copie, conditions d'import et équilibre restent ouverts. Aucune modification normative ni production.

## Proposition REV-01 — Recentrage ludique

Suite à la demande « Continue », proposition de consolidation en quatre étapes : REV-01.01 identité ludique ; REV-01.02 confrontation ciblée des acquis ; REV-01.03 première partie jouable complète ; REV-01.04 réorganisation de production. Proposition non arbitrée : quatre piliers ludiques connaître, influencer, investir, préserver. Objectif : incarnation par fragments, défaite par extinction, monde fonctionnel généré, autonomie des habitants, puissance non consommable et opposition planétaire. Préserver la vision cible et différer le contenu non indispensable. Ce cadrage exploratoire ne remplace pas GD04/GD05, ne clôture pas MP09 et n'autorise aucun développement ni changement de feuille de route.

## REV-01.01 — Validation du porteur

Retour original :

Retour REV-01.01 :
A01 — Validé
A02 — Validé
A03 — Validé
A04 — Validé
A05 — Validé
A06 — Validé
Remarques : Aucune

Décisions validées : A01 stratégie indirecte fondée sur simulation de vie ; A02 incarnation par fragments et défaite par extinction ; A03 connaître, influencer, investir, préserver ; A04 autonomie non négociable ; A05 priorité à une première partie complète et ludique de périmètre réduit ; A06 conservation de la vision cible et réorganisation après confrontation technique. REV-01.01 validée sans réserve. REV-01.02 : confrontation ciblée des acquis, sans audit exhaustif. MP09 demeure suspendu ; aucune modification effective de feuille de route, aucun développement ni lancement Codex.
