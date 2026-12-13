# CL-01.02.04 — L’Exaltation

Base technique `e3d198bb2ac84e0284b001f055eac1f42959b912`. Les six références de [docs/cl-01](https://github.com/Thsethse/Microcosme/tree/bb9f656a28c4cc97408ef011c7051a7d1b51844d/docs/game-design) ont été lues à la révision demandée. La PR porte les résultats de CI et de publication du candidat.

## Parcours et portée

La [nouvelle édition](../../preview/cl-01-exaltation/index.html) réutilise le [parcours commun](../../preview/cl-01-signe/signs.mjs), la caméra, l’horloge, les pas de réglage, le devis, la confirmation avec clé unique, la réception depuis une prière et la rencontre de gratitude. **Valider** fixe le destinataire. Seul **Confirmer** engage la puissance. En réponse à une prière, le destinataire est déjà fixé. L’annulation revient à la prière ou au monde. La reconnaissance reste conditionnée au bénéfice attesté.

Les [trois pictogrammes](../../preview/cl-01-exaltation/exaltation.mjs) sont partagés entre les choix et les jauges. Le pas de 10 s’applique à l’intensité en pourcentage. La durée avance heure par heure dans les bornes du moteur. L’ancien formulaire transmettait aussi le pas de 10 à la durée. La liste **Partie → Interventions** précise la capacité pour permettre un retrait ciblé dans cette édition.

Chaque ligne suit le personnage et affiche `(until - world.state.time) / duration`. La fin d’un ordre enlève sa ligne. Aucun état de jauge n’est enregistré. Ni la simulation ni le registre ne changent. Le schéma `microcosme.cl-01.exaltation.v1`, le stockage de l’édition et l’isolation PPLE par PR et SHA excluent toute migration automatique.

## Preuves techniques

Les [tests navigateur](../../tests/cl-01-exaltation-browser.cjs) et les [tests de simulation](../../tests/cl-01-exaltation.test.mjs) complètent les suites existantes. Après installation des dépendances et des navigateurs Playwright, exécuter `npm test`, `npm run test:browser`, `python3 -B -m unittest discover -s scripts/pple -p 'test_*.py'`.

| Contrôle | Vérification |
|---|---|
| T01–T02 | Sélection sur carte, centrage et zoom, destinataire de prière, annulation, double appui, réception, pause et reprise. |
| T03–T04 | Identité des tracés entre composition et territoire, rapport exact au temps affiché à ×1 et ×10, stabilité en pause. |
| T05–T06 | Trois lignes indépendantes, refus du cumul, retrait ciblé, expiration, décès, une seule restitution par ordre, y compris après reprise. |
| T07 | Devis aux quatre paliers, effets fonctionnels, trajectoire comparée au Don, preuve de marche, rencontre, collecte et maîtrise uniques. |
| T08 | Emplacement manuel rechargé avec deux effets, reprise avant et après collecte, rejet des modifications de durée, échéance, coût et journal, refus croisé des sauvegardes du Don. |
| T09 | Suites historiques et parcours Chromium/WebKit, dont Signe, Vision, Don et prières. |

## Recette Safari iPad à réaliser par le porteur

Ouvrir la preview PPLE de la PR, démarrer une partie dédiée et garder le même lien pour recharger. Consigner **OK**, **échec** ou **non réalisé** pour chaque point du [protocole validé](https://github.com/Thsethse/Microcosme/blob/bb9f656a28c4cc97408ef011c7051a7d1b51844d/docs/game-design/PRODUCTION_CL-01.02.04_RECETTE_PROTOCOLE.md).

1. **R01** Toucher Exaltation puis directement un habitant sur le territoire.
2. **R02** Vérifier centrage, zoom, pause et accès aux réglages après validation du destinataire.
3. **R03** Modifier capacité, intensité et durée. Vérifier le devis, annuler sans gel, puis recommencer et confirmer une fois.
4. **R04** Repérer sous le personnage les empreintes de marche, l’oreille de réceptivité ou la flamme de persévérance et leur jauge.
5. **R05** Comparer la décroissance à ×1 et ×10. En pause, vérifier que les jauges restent fixes.
6. **R06** Choisir plusieurs capacités sur le même habitant avec des durées différentes, par exemple 1 h, 2 h et 3 h. Vérifier les lignes et le blocage du doublon.
7. **R07** Laisser expirer la plus courte et retirer une autre via **Partie → Interventions**. Vérifier les gels et le maintien de la dernière ligne.
8. **R08** Observer plusieurs habitants proches, à différents zooms. Signaler les confusions éventuelles.
9. **R09** Ouvrir une prière, choisir Exaltation, annuler puis confirmer. Observer la réception et, si un bénéfice est attesté, recueillir la gratitude une fois.
10. **R10** Sauvegarder en pause avec des effets actifs. Recharger la page et la partie. Comparer lignes, proportions, gels et reprise du temps.
11. **R11** Vérifier le Signe, la Vision avec un repère connu et le Don.

**P01** L’utilisation est-elle aussi naturelle que celle des autres pouvoirs ? **P02** Les habitants exaltés et les effets se reconnaissent-ils immédiatement ? **P03** La durée se lit-elle intuitivement sans encombrement ?

La proximité peut entraîner des recouvrements. Aucun placement complexe n’est ajouté. Les réserves antérieures restent applicables, notamment IndexedDB et reprise conditionnée aux écritures, transfert des anciennes parties, contrôles physiques antérieurs non réalisés, O10/O12/O13/O15/O16–O19, MP06, économie et viabilité durable. La révision du Signe reste suspendue. Tout point physique non réalisé nécessite acceptation explicite à la clôture. Aucune fusion avant recette et autorisation distincte.
