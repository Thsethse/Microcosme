# Livraison MP06-R03

La PR de livraison cible `main`. Sa description porte le SHA de tête effectivement testé, le run Non-régression et le résultat PPLE-02. La mission reste ouverte jusqu’à la recette physique et à l’arbitrage sur la mobilité.

## Base effective

Le commit documentaire `a82936939bd0773558264f03e203fd49c9c52e4d` correspond à la tête de `docs/mp06` au démarrage. La référence jouable est la tête exacte de la PR #106, `5c1f12c6ce7ab2647e0f536cea832ac7d474eacc`. Les historiques divergeaient depuis `43ae29d262d593fccecd38b55656f41506075165`. La branche de livraison part de `main` à `5c1d4b266889643e9719cd69b60a53925ce600b1` et y reprend la référence R02 dans un commit à deux parents sur la branche dédiée. Les arbres jouables de ce commit et de la référence R02 étaient identiques. La définition CI et l’infrastructure PPLE-02 proviennent de `main` sans diff. [Directeur MP06](https://github.com/Thsethse/Microcosme/blob/a82936939bd0773558264f03e203fd49c9c52e4d/docs/game-design/PRODUCTION_MP06_DOCUMENT_DIRECTEUR.md) · [PR #106](https://github.com/Thsethse/Microcosme/pull/106) · [Base main](https://github.com/Thsethse/Microcosme/commit/5c1d4b266889643e9719cd69b60a53925ce600b1)

## Sept lots

| Lot | Livraison |
|---|---|
| L01 | Neuf parcours contrôlés avec 5, 2,5 et 1 min/case et deux horizons. P01, perception et état initial constants. Profil jouable de 5 min/case, choix définitif ouvert. [Rapport](MOBILITE.md) · [Mesures](MOBILITE_MESURES.json) |
| L02 | Carte et mouvements en premier, événements significatifs locaux et bornés, contemplation, intention tactile et alertes critiques. Inspection objective et brouillard cognitif conservés. |
| L03 | L’intention active ouvre un motif daté. Les facteurs sont facultatifs. Action, résultat, apprentissage et réorientation sont affichés depuis les traces existantes. L’origine non disponible est signalée. |
| L04 | Scène en pause, identité et apparence persistantes, État/Aptitudes/Savoir/Vécu. Valeurs physiologiques à la demande. Éléments identifiés et effets expérimentés, ancienneté, incertitude et chronique bornée. |
| L05 | Palette lumineuse progressive, aube et crépuscule distincts, nuit à contraste borné, préférence de vitesse validée, notifications en temps réel. Temps et physiologie inchangés. [Diagnostic des repos](REPOS.md) |
| L06 | Minicarte en portrait et paysage, commandes tactiles, alertes consultables sans recentrage avant action explicite, continuité du suivi et restitution de la scène, dégagement local progressif du décor. |
| L07 | Matrice des 97 arbitrages, recette P01–P09 cadrée, non-régression Node et navigateur Linux, preuves MP05 et comparaisons R02, déclaration native de paquet `pple-preview.json`. [Matrice](MATRICE.md) |

## Non-régression

- `npm test` couvre les règles P01, la provenance des décisions, la découverte individuelle, le brouillard, la reprise, les diagonales, la progression, les fenêtres de notification et la lumière. La comparaison R02 à durée simulée égale utilise trois graines de 1 440 pas et les quatre cadences ×1/2/4/10. États et événements y sont identiques, avec respectivement 738, 751 et 779 événements.
- `node tests/mp05-replay.mjs` produit le rejeu R de sept jours (graine 1984, identique lors de sa répétition) et cinq variantes V de trois jours. Les instantanés initiaux et finaux, les métriques et chaînes causales hors chronométrage ont la même valeur sur R02 et sur la branche de livraison. Les tests T de la suite Node contrôlent les cas limites qui ne sont pas forcément observés en partie libre.
- `python3 -m unittest discover -s scripts/pple -p 'test_*.py'` contrôle le packager et l’admission.
- `npm run test:browser` inclut les parcours historiques, la séparation du stockage PPLE-02 et la suite MP06. Les données de performance du banc six habitants portent sur des intervalles d’image et des pas au cours de fenêtres courtes, en Linux. Voir les résultats de la CI et le relevé attachés à la PR pour le SHA de livraison.

| Rejeu MP05 | Graine | Durée | SHA-256 final commun à R02 et R03 |
|---|---:|---:|---|
| R | 1984 | 7 j | `80c027e8736b497a42f1daac27dbea332561a6085168c0372272f2a3364f40bf` |
| V1 | 17 | 3 j | `47dd0c586cc7136ed612e1955b39bb671ebd34a2a8be15388469c55ea2cf2dab` |
| V2 | 91 | 3 j | `7039d32588506b260a5caaf9b536a44569020e92676c445583513d44e82367b5` |
| V3 | 305 | 3 j | `6bf23866a0d4dfb4ccb666c77cfd563c36ec3c9592c5451a7c7a524cd98c32c2` |
| V4 | 7945 | 3 j | `c468c11f337ae8984ad66afae7a9598da707744b9bf96814673774199983d73d` |
| V5 | 31957 | 3 j | `eb1744f3de109a61097c385983198ed8e50aab34cfc5dbe3e9b958893a2fd880` |

Le paquet PPLE-02 utilise un espace de stockage propre à son identité PR/SHA. Pour utiliser dans cette preview un état déjà expérimenté dans R02, exporter la copie JSON depuis R02 et l’importer depuis le menu de cette livraison. Le test MP06 exerce cette compatibilité en important un état MP05, puis compare l’instantané, sauvegarde et recharge avec le monde et la cible attestés. [Contrat de publication](https://github.com/Thsethse/Microcosme/blob/5c1d4b266889643e9719cd69b60a53925ce600b1/docs/pple-02/PPLE-02.05-EXPLOITATION-R01.md)

## Contrôles sur iPad physique

Tous les résultats physiques sont **non testés pour ce SHA**. Relever modèle, iPadOS, Safari, date, orientation, DPR, six fondateurs, graine, sauvegarde initiale et vitesses. Exécuter P01–P09, les 18 contrôles R02 et les 12 contrôles historiques. Retester en particulier le cycle jour/nuit R02 R13, les alertes R02 R16, les reprises R02 R17, la sauvegarde historique R10 et la cotation ludique historique R12.

| Parcours | Couverture reproductible sous Linux | À relever sur l’iPad |
|---|---|---|
| P01 | Empreinte de carte, portraits, minicarte, touchers et gestes simulés, marqueurs filtrés par l’état d’observation. | Lisibilité et fatigue visuelle, avec les deux orientations et sans défilement de la page. |
| P02 | Sélection, intention interactive, facteurs facultatifs, progression chronométrée et résultat réel. | Compréhension spontanée des deux premiers niveaux, changement d’objectif et échec si observés. |
| P03 | Stock et échéance vérifiés, distinction du relevé individuel, inspection sans mutation ni perte de suivi, brouillard individuel/union. | Ressource inconnue et inspection en contexte, distinction perçue entre état du monde et savoir. |
| P04 | Fiche avec quatre rubriques, apparence issue du résident, jauges, détail secondaire, contexte restauré et pause exacte. | Fiche à ×4 puis en pause préalable, lisibilité, accès tactile et intérêt de la chronique. |
| P05 | Alerte consultable en contemplation, recentrage explicite, atténuation locale derrière un arbre. | Observer la transition de transparence et vérifier que l’alerte reste accessible sans gêner le monde. |
| P06 | Courbe continue testée et vérification des quatre phases sur le navigateur. Diagnostic des repos indépendant. | Voir les transitions et la nuit en conditions réelles. Si le repos court se répète, conserver l’état permettant de le rejouer. |
| P07 | Pause, ×1/2/4/10, fenêtre de lecture réelle, sauvegarde et reprise de préférence. | Essai sur une session continue, vérification à la réouverture et après passage en arrière-plan. |
| P08 | Fidélité logique des quatre vitesses et relevés Linux avec six habitants. | Protocole QT06 à froid et à chaud, gestes et charge, à vitesse normale puis accélérée. |
| P09 | Enchaînement testé de sélection, explication, inspection, fiche, retour et contemplation. | Parcours libre et notation REC02, CR02, CR03 et CR04. Chacun des CR doit atteindre au moins 2/3 sans compensation. |

[Recette MP06-R03](https://github.com/Thsethse/Microcosme/blob/a82936939bd0773558264f03e203fd49c9c52e4d/docs/game-design/PRODUCTION_MP06_R03_RECETTE_IPAD.md) · [Contrôles R02](https://github.com/Thsethse/Microcosme/blob/a82936939bd0773558264f03e203fd49c9c52e4d/docs/game-design/PRODUCTION_MP06_R02_RECETTE_IPAD.md) · [Contrôles historiques](https://github.com/Thsethse/Microcosme/blob/a82936939bd0773558264f03e203fd49c9c52e4d/docs/game-design/PRODUCTION_MP06_RECETTE_IPAD.md) · [Protocole QT06 §8](../PRODUCTION_MP01-R01_RAPPORT.md#8-qt06--performance-et-compatibilité-ipad)

OBS07 et OBS10 restent ouvertes, OBS09 demeure une réserve, QT06 physique et REC02/CR02–04 restent à évaluer, T02 reste ouvert. Les résultats historiques MP05 R05 et R08 non attestés et la portée qualitative de R09 sont conservés. ×10 reste expérimental jusqu’à QT06 physique.
