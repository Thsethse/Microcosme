# MP08-R01 — Histoires émergentes

Livraison candidate pour la recette Safari iPad. La révision testée, les contrôles GitHub Actions et le manifeste public sont liés depuis la PR. La recette physique et les arbitrages du porteur restent ouverts.

- Base technique `22af17525c901b3408215feaab5fbf54c116a81e`, portée par `main` au démarrage. [Base technique](https://github.com/Thsethse/Microcosme/commit/22af17525c901b3408215feaab5fbf54c116a81e)
- Base documentaire `4b1dd99ef8c1da7f529190aab8b34bdd803593e7`, portée par `docs/mp08`. Les documents individuels MP08.00–.06 détaillent les arbitrages. [Document directeur](https://github.com/Thsethse/Microcosme/blob/4b1dd99ef8c1da7f529190aab8b34bdd803593e7/docs/game-design/PRODUCTION_MP08_DOCUMENT_DIRECTEUR.md)
- [Matrice des 62 preuves](MATRICE.md), [expériences et influence historique](EXPERIENCES.md), [recette physique R01 à R12 et CR03 à CR06](RECETTE_IPAD.md).

## Réalisation

Le patrimoine reçoit les faits émis par MP05 et MP07 avec leurs identifiants. Le premier souffle provient de la genèse MP04. Les seuils de privation et le retour de fruits après un épuisement sont relevés à partir des états et mutations du moteur. Les apprentissages et transformations gardent les références qu’autorise la conservation, avec les participants, le lieu et la minute simulée quand ces données existent.

Le journal commun s’ouvre pendant que les habitants vivent. Il offre une vue d’ensemble et des perspectives individuelles, relationnelles, collectives et environnementales, avec filtres temporels et d’importance. Le compteur regroupe les faits significatifs et marquants depuis la dernière consultation du journal. Les fiches et les détails approfondis utilisent la pause et la restauration de MP06. Les liens vers un habitant ou un lieu permettent de reprendre l’observation depuis le contexte choisi. Le statut expérimental de ×10 est conservé.

La fiche utilise les six entrées identité, état, intentions, savoirs, vécu et relations. Les portraits sont issus du rendu résident. Le journal intime présente les relations orientées et les souvenirs disponibles pour la personne consultée, tandis que son histoire rassemble les faits objectifs conservés. Une reconnaissance, une transmission et un souvenir ont chacun leur propre provenance. Les histoires rendent visibles des continuités factuelles, des différences de vécu et des périodes calmes.

Les trois profondeurs donnent accès au fait, au contexte attesté et aux liens explicatifs. Les facteurs de choix utilisent des données capturées au calcul. Une distance mémorisée est signalée comme mobilisée lorsqu’elle modifie l’effort du candidat retenu. Les facteurs MP07 tirés d’une relation, d’une stratégie ou d’une préférence utilisent la référence existante du moteur. Les changements d’acquis capturent leur valeur avant et après. Les liens de contribution sont distincts des causes directes et des antécédents chronologiques. La fiche signale une origine non conservée quand la référence subsiste sans son fait source.

## Conservation et sauvegarde

| Politique | Choix R01 |
|---|---|
| Cycle et capacité | Compactage toutes les 30 minutes simulées ou dès le dépassement de 1 680 faits. Cible de 1 600 après compactage. |
| Priorités | Premier souffle, décès, extinction. Ensuite origines d’acquis encore référencés, décisions en cours, connaissances identifiées et souvenirs récents, distribués entre habitants. |
| Consultation | Jusqu’à 120 ancrages marquants, 280 significatifs et 180 faits récents lors du compactage. Ces budgets de sélection partagent la capacité avec les faits liés. |
| Répétitions | Jusqu’à 96 groupes par acteur, action ou interaction, cible, résultat, contexte critique et jour simulé. Le groupe conserve le début, la fin et le nombre relevé durant sa période. Le détail montre le dernier fait. |
| Origines | Jusqu’à quatre antécédents par transformation, et exploration des liens utiles dans la capacité disponible. Les racines incluent les 18 préférences de lieu et 12 souvenirs sociaux les plus récents par habitant. |
| Chargement | Enveloppe MP08 et stockage de preview isolé. Le validateur MP07 charge la simulation, puis MP08 vérifie le patrimoine. La restauration garde les identifiants et les horodatages. L’import explicite accepte une copie MP08. |

Les seuils sont des paramètres d’implémentation éprouvés avec P01. La limite porte sur le patrimoine MP08. Le volume de la simulation et des mémoires MP05/07 relève des mécanismes hérités et est mesuré séparément. PPLE-02 utilise la déclaration de livraison `pple-preview.json` et le workflow de confiance de `main`.

## Limites et réserves

- La conservation réduit la profondeur disponible pour les anciennes actions ordinaires. Le comptage d’un groupe correspond à sa fenêtre de suivi. Une relation actuelle peut subsister quand une de ses traces anciennes a quitté le patrimoine.
- Les effets de la nourriture, de l’eau et du repos, les stratégies et les relations fournissent des chaînes attestées. Le rôle déterminant d’une expérience et la remobilisation d’une information reçue n’ont pas été établis dans les trajectoires retenues. Un décès a été vérifié en contrôle technique. La recette physique doit encore apprécier l’intelligibilité de ces liens.
- Les mesures Node et WebKit de bureau couvrent une partie des preuves de fluidité. QT06 physique, T02, les limites WebKit et le statut expérimental de ×10 restent ouverts.
- Les réserves de MP05 R05/R08, de compréhension et d’ergonomie MP06, ainsi que MP07 R06 et l’observation du décès inexpliqué près de nourriture connue restent ouvertes. Les observations MP08-OBS01 à 06 et les orientations de migration restent suivies par leurs documents. [Réserves MP06](https://github.com/Thsethse/Microcosme/tree/1911b8c96889b344e663ee11a9807ad6ff21dd40/docs/game-design) · [Dossier MP07](../mp07-r01/LIVRAISON.md) · [Registre MP08](https://github.com/Thsethse/Microcosme/blob/4b1dd99ef8c1da7f529190aab8b34bdd803593e7/docs/game-design/REGISTRE_PERMANENT_OBSERVATIONS_MP08_COMPLEMENT.md)
