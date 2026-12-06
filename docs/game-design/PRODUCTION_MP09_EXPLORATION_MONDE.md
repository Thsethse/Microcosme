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
