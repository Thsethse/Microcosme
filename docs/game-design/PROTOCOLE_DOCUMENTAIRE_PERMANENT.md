# Microcosme — Protocole documentaire permanent
Statut : pérennisation de la méthode demandée par le porteur après GAME-DESIGN-04. Applicable aux futurs chantiers de conception et de production.
1. Ouvrir un document directeur évolutif dès le début du chantier.
2. Identifier et numéroter les propositions et arbitrages ; conserver les matrices, justifications, exemples utiles et sources.
3. Après chaque retour, enregistrer les formulations validées et les remarques originales du porteur dans le document individuel ; distinguer décisions, propositions ouvertes, engagements différés et fonctionnalités attestées.
4. Conserver les révisions et identifier explicitement les formulations remplacées et finales. Ne jamais rouvrir silencieusement un arbitrage validé.
5. Actualiser le directeur après chaque retour ; relire les deux documents depuis GitHub et vérifier leur concordance avant de poursuivre. Ne pas condenser au détriment de la précision.
6. À la clôture, produire synthèse, rapport de conformité (comparaison aux sources originales, lacunes explicites) et dossier de migration. Distinguer conformité structurelle et fidélité exhaustive ; ne jamais certifier sans preuve.
7. À la reprise, consulter les sources GitHub et les réserves héritées avant toute nouvelle proposition. Maintenir les engagements différés et garanties de préservation.
GitHub constitue la mémoire documentaire de référence ; les conversations restent les espaces de réflexion. Les autorisations de développement, Codex et fusion restent distinctes. Aucun développement autorisé par ce protocole.

## Publication des previews de recette physique
Règle validée par le porteur dans MP03-PUBLICATION-01 : toute livraison nécessitant une recette physique sur iPad doit fournir une preview GitHub Pages indépendante de la fusion de la PR technique, accompagnée d'un manifeste de provenance.
- Préparer un paquet de publication isolé issu du commit exact livré, avec toutes ses dépendances et ressources ; préserver le comportement fonctionnel et les previews historiques. Le manifeste identifie le commit source, les fichiers et leurs empreintes vérifiables.
- Publier par commit distinct limité au paquet de preview sur main, conformément aux précédents BIO-SOCLE-03 et BIO-SOCLE-04, sans modifier la source GitHub Pages ni fusionner la PR technique. Autorisation de publication distincte requise.
- Vérifier la fidélité du paquet, la résolution des dépendances, GitHub Actions, le déploiement et l'accessibilité réelle avant de présenter la preview comme prête. La recette Safari iPad physique et l'autorisation de fusion restent distinctes. Si la fidélité ne peut être établie, arrêter avant publication et signaler le blocage.
- Aucun développement fonctionnel ni lancement Codex n'est autorisé par cette règle.

## Révision PPLE-01 · Previews de missions autorisées

PPLE-01 remplace, pour les previews jouables de missions fonctionnelles ou correctives autorisées, la demande d’autorisation séparée de publication ci-dessus. La recette physique, la fusion, la clôture et la publication de production conservent leurs décisions propres. Enregistrer l’identité de chaque livraison et exiger la vérification CI/Pages de son SHA avant d’annoncer un lien jouable. [Protocole PPLE-01 validé](https://github.com/Thsethse/Microcosme/blob/06e49db375e7c6c9e22743d6abed2cdfa1d1ef96/docs/game-design/PRODUCTION_PROTOCOLE_PPLE-01.md) · [Instructions d’exploitation et missions Codex](PRODUCTION_PPLE_EXPLOITATION.md)
