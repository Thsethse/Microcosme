# CL-01.02.02 — La Vision et la rencontre de gratitude

**Livraison pour recette Safari iPad.** La recette physique reste à faire par le porteur. La PR doit rester ouverte jusqu’à sa validation et à son autorisation explicite de fusion. Son compte rendu complète ce rapport avec le SHA effectivement testé, les résultats des suites intégrales, les liens CI et PPLE-02 et le contrôle de la version servie.

## Périmètre et références

La base vérifiée avant réalisation est `main` à `27f315a776642045fb7d41501879452f34c01810`, issue de la PR #115. Le [dossier documentaire de référence](https://github.com/Thsethse/Microcosme/tree/5ef909a7bdb78cf875795489967d3de87467dbb9/docs/game-design) est celui de `docs/cl-01` à `5ef909a7bdb78cf875795489967d3de87467dbb9`. Il regroupe les décisions D01–D10, le contrat C01–C10, la grille R01–R12, la mission et la migration CL-01. Les références antérieures ciblées concernent le Signe, les prières et les correctifs R02/R03.

### L01 · D01–D06 et C01–C06

La nouvelle entrée [La Vision](../../preview/cl-01-vision/index.html) utilise le bandeau, le sélecteur d’habitant, les fenêtres et la pause du [Signe](../../preview/cl-01-signe/signs.mjs). La prière fournit déjà le destinataire. Sur la carte, [la rosace](../../preview/cl-01-vision/vision.mjs) suit la projection du repère, y compris au zoom. Elle propose les huit directions du moteur. Seuls les repères renvoyés par `landmarks` sont activés. Retoucher le centre désélectionne le repère. La Vision ne trace ni destination finale ni itinéraire.

Le devis réutilise `limits` et `quote`. Seule la confirmation crée une intervention. Toucher le symbole ◉ de l’habitant ouvre une consultation sans retrait. Le temps restant provient de la durée programmée moins les minutes de marche directionnelle comptées par le moteur. Approche, suspension, réception et échéance sont distinctes. Les règles de décision, déplacement, nuit, obstacle, découverte, abandon et expiration restent celles de R02.

### L02 · D07–D10 et C07–C10

La [rencontre](../../preview/cl-01-vision/gratitude.mjs) appelle la scène des prières avec le bénéficiaire de la preuve et sa position réelle. Une reconnaissance de Signe peut ainsi concerner un autre habitant que le destinataire. Le texte dépend du fait attesté. La création ou la réception seule ne suffit jamais.

Le [registre](../../preview/cl-01/register.mjs) conserve la reconnaissance au moment du bénéfice. Dans cette édition, une preuve d’intervention en attente porte `collectedAt: null`. Elle ne compte pas encore dans la puissance totale. La collecte valide la première preuve en attente et inscrit son identifiant dans le journal. Ce contrôle s’applique aussi à la restauration. Le total est calculé à partir des reconnaissances elles-mêmes. Une répétition ne peut donc pas ajouter une seconde unité. La foi, la maîtrise, les gels et les récompenses historiques de projets gardent leurs propres règles.

L’[horloge](../../preview/j01/stage.mjs) termine la minute de tous les acteurs et suspend les pas suivants. La prière, la composition et la gratitude partagent la même fenêtre modale ou se passent la main. Le bouton unique recueille +1 et ferme la rencontre. Si une autre preuve attend, la fenêtre reste ouverte avec le nouveau bénéficiaire et un court délai contre le double appui. L’état de pause et la vitesse antérieurs sont conservés.

## Contrôles techniques

Les commandes sont `npm test`, `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'` et `npm run test:browser`. Les preuves ciblées se trouvent dans [les 11 tests du moteur](../../tests/cl-01-vision.test.mjs) et [le parcours tactile](../../tests/cl-01-vision-browser.cjs), intégré aux parcours historiques de [Chromium et WebKit](../../tests/browser.cjs). Les résultats ci-dessous concernent les scénarios exécutés. Ils ne mesurent pas la fréquence de ces cas en partie libre.

| Contrôle | Résultat et observation reproductible |
|---|---|
| T01 | Réussi. Sélection sur carte et par portrait, absence de repère signalée, Aube préidentifiée depuis sa prière, annulation puis confirmation et retour à la réaction en pause. |
| T02 | Réussi. Ensemble des repères affichés comparé à celui d’Éloïse. Un repère connu d’Aube est refusé pour Alix sur la graine 2. |
| T03 | Réussi. Huit boutons touchés, une seule sélection visible. Centre mesuré après glissement et zoom, avec pincement supplémentaire sous Chromium. |
| T04 | Réussi. Remplacement du repère et de la direction, 1 h pour 5 puis 2 h pour 10, retour à 1 h, annulation sans gel. Au niveau 3, le devis de 2 h vaut 8. Rejouer la même commande ne crée qu’un ordre. |
| T05 | Réussi. Approche avec 2 h restantes, puis 17 min de marche et 1 h 43 restantes. L’urgence interrompt la progression. Indicateur et menu ne proposent aucun retrait de Vision. |
| T06 | Réussi. Graine 2, comparaison de la partie complète avec R02 après 80 min initiales et 160 min supplémentaires, hors champs et écritures de collecte. Refus et abandon sur graine 1. Urgence maintenue artificiellement jusqu’à 1 440 min pour éprouver l’expiration, sans gain ni gel résiduel. |
| T07 | Réussi. Bénéfices produits par la simulation après 25 min pour le Signe, 100 pour la Vision, 13 pour le Don et 5 pour l’Exaltation de vitesse. Vérification du bon bénéficiaire, du dessin vectoriel et du terrain dans les quatre rencontres. |
| T08 | Réussi. Total de 100 avant le clic puis de 101. Double clic, commande répétée, collecte hors ordre, statut falsifié et écriture dupliquée contrôlés. Aucun second crédit. |
| T09 | Réussi. Six reconnaissances à la même minute, puis cas distinct de deux preuves simultanées pour le même habitant. Dans les deux navigateurs, Alix puis Aube, pause continue, prière de Basile toujours disponible après la dernière collecte. |
| T10 | Réussi. Rechargement puis Reprendre avant la première collecte, entre les deux et après la dernière. Totaux observés de 100, 101 et 102. Les formats R02 et Vision se refusent mutuellement. |
| T11 | Réussi sur les parcours ciblés. Accès au Signe, prières, menu, portraits et commandes. Les suites historiques conservent leurs entrées et assertions. |
| T12 | Réussi en émulation tactile. Portrait 820 × 1180 et paysage 1180 × 820. À ×1 et ×10, pause entre rencontres, vitesse conservée et reprise constatée. Une partie déjà en pause le reste après reprise. |

Les exécutions locales ont donné 148 tests Node réussis et 18 tests PPLE réussis. Les deux parcours ciblés ont réussi sous Chromium et WebKit. Un premier scénario à ×10 pouvait se terminer avant le toucher car Éloïse était déjà à la source. Le test utilise désormais Aube, dont le besoin persiste. Deux exécutions locales du contrôle historique d’isolation IndexedDB sous WebKit ont lu une valeur historique au lieu de celle de la version A. Ce contrôle a réussi à la relance après arrêt du serveur local sur le même port, sans modification du test ni du script PPLE. La cause n’est pas établie.

## Sauvegardes et limites

- Le schéma `microcosme.cl-01.vision.v1` et la base de cette édition isolent la nouvelle règle de collecte. PPLE-02 sépare également les versions par PR et SHA. Ouvrir les anciennes parties dans leur édition d’origine. Aucune conversion ni réécriture des sauvegardes historiques.
- Les trois emplacements manuels restent disponibles. Une copie de reprise distincte est enregistrée automatiquement à l’ouverture de la première gratitude et après chaque collecte. Attendre l’activation du bouton ou le retour au monde avant de recharger. **Reprendre** ouvre la copie valide la plus récente. Cette copie ponctuelle ne sauvegarde pas en continu la suite de la partie.
- La reprise automatique exige qu’IndexedDB accepte l’écriture. Une erreur de quota, d’accès ou de conflit est signalée. Ne pas compter sur la reprise automatique après une erreur. Les tests de reprise portent sur des écritures terminées.
- Les réserves de CL-01.01 et du Signe restent ouvertes, dont O10/O12, O13 différée, O15 rare, R10 historique de CL-01.01 non testé physiquement, MP06, viabilité au-delà de J+7 et transfert physique des anciennes sauvegardes. O16 et O17 restent reportées. Rêve et balises inchangés. Aucun rééquilibrage, refonte propre du Don ou de l’Exaltation, chantier démographique ou travail J04–J06.

## Grille de recette physique Safari iPad

**R01–R12 non exécutés physiquement.** Ouvrir la preview au SHA de la PR. Noter modèle, version d’iPadOS, orientation, vitesse et circonstances. Renseigner chaque résultat par OK, KO ou non testé. Si R10 ou R11 ne se présente pas, conserver la mention non testé.

| Repère | Geste et résultat à observer | Résultat physique |
|---|---|---|
| R01 | Activer Vision et choisir un habitant comme pour le Signe. | Non testé |
| R02 | Vérifier les repères connus en surbrillance et en toucher un sur le territoire. | Non testé |
| R03 | Toucher plusieurs directions autour du repère et vérifier la sélection. | Non testé |
| R04 | Déplacer et zoomer la carte. Vérifier que la rosace reste centrée sur le repère. | Non testé |
| R05 | Modifier la durée, vérifier le coût, changer de repère et de direction. | Non testé |
| R06 | Annuler, puis confirmer une autre Vision. Vérifier gel et reprise du temps. | Non testé |
| R07 | Suivre l’habitant et consulter le symbole ◉ pour lire l’état et la marche restante. | Non testé |
| R08 | Obtenir un bénéfice réel et constater la rencontre automatique avec le bénéficiaire. | Non testé |
| R09 | Observer le total avant le clic, recueillir +1 et vérifier le retour au territoire. | Non testé |
| R10 | En cas de bénéfices simultanés, vérifier les rencontres individuelles et la pause jusqu’à la dernière. | Non testé |
| R11 | Si possible, recharger après la sauvegarde automatique en attente, reprendre, collecter, puis recharger et contrôler l’unicité. | Non testé |
| R12 | Utiliser le Signe, ouvrir une prière, naviguer à ×10 et vérifier les acquis. | Non testé |

Consigner aussi la facilité du geste par rapport au Signe, la compréhension de ce que fait l’habitant, la satisfaction à la collecte et l’effet des interruptions sur le rythme à ×10.
