# PPLE-02-R01 — Livraison infrastructure

Référence de conception `076401cae1024babdb65567e3407951efeb2fb12`. Le branchement de l’infrastructure est parti de `main` à `43ae29d262d593fccecd38b55656f41506075165`. Le SHA livré et la conclusion GitHub Actions figurent dans la PR. Le pipeline d’origine demeure opérationnel dans son mode historique. [Contrat C01–C07](https://github.com/Thsethse/Microcosme/blob/076401cae1024babdb65567e3407951efeb2fb12/docs/pple-02/PPLE-02.03-CONTRAT.md) · [Recette R01–R10](https://github.com/Thsethse/Microcosme/blob/076401cae1024babdb65567e3407951efeb2fb12/docs/pple-02/PPLE-02.04-RECETTE.md)

| Contrat | Réalisation et état |
| --- | --- |
| C01 | Déclaration statique côté candidat. Contrôles de l’identité du workflow, de la définition CI aux SHA du run et de sa base, de son équivalence avec main, du run et de sa tentative, des étapes obligatoires, de la PR interne, du SHA courant et de l’entrée. Tests automatisés réussis. |
| C02 | CI habituelle intacte et sans droit d’écriture. L’orchestration est chargée depuis main. Le packager PPLE-01 et le collecteur MP04 sont réutilisés pour lire des blobs, vérifier les chemins et résoudre les dépendances. Les démarrages tournent dans des jobs sans écriture sur le dépôt. |
| C03 | Préreleases techniques `pple-v2-pr<PR>-<SHA>`, tag au SHA exact, ZIP et manifeste. Les transferts et les empreintes sont relus avant publication de l’archive. La reprise conserve les octets et la provenance du premier archivage. Les essais Releases utilisent des réponses simulées. |
| C04 | Site reconstruit avec les blobs de main et toutes les archives publiées. Préservation des chemins historiques et contrôle des blobs PPLE-01. Une file commune sérialise les deux chaînes. Les manifestes publics, les octets de la livraison vérifiée et son démarrage conditionnent le lien de recette. Assemblage local vérifié. Déploiement et propagation à tester après basculement. |
| C05 | Préfixe `pple02:pr<PR>:<SHA>:` pour IndexedDB, localStorage, sessionStorage, Web Locks et Cache Storage. Essais de deux previews et d’un stockage historique sous Chromium et WebKit Linux. Safari iPad reste à vérifier. La reprise PR106 soulève le blocage ci-dessous. |
| C06 | PR d’infrastructure indépendante. Garde à l’exécution exigeant Pages natif et la désactivation manuelle de PPLE-01. Les réglages, le premier déploiement, le retour arrière réel et le retrait ultime de PPLE-01 relèvent d’autorisations distinctes. |
| C07 | Déclaration dans la livraison et reprise à partir des identifiants existants. Le résumé Actions ne donne le lien de recette qu’après les vérifications. Aucune variable d’autorisation par livraison, App, secret personnalisé ni service tiers requis par la cible. |

| Contrôle | Constat |
| --- | --- |
| R01 | Réussi en tests ciblés. CI échouée, fork, SHA obsolète, PR ambiguë, définition altérée ou étape manquante rejetés. |
| R02 | Paquet, empreintes et manifeste vérifiés localement. Écriture Releases simulée. |
| R03 | Reprise après transfert interrompu, conservation de la première tentative, absence de doublon et refus d’une collision vérifiés sur fixtures. |
| R04 | Assemblage local des fichiers réels et de deux archives de démonstration. Reconstruction sur mise à jour de main, collisions, seuils et invariants testés. Ordonnancement GitHub et basculement à vérifier. |
| R05 | Permissions relues dans le workflow. Droits effectifs de l’environnement GitHub Pages et politique Actions à éprouver lors de l’activation. |
| R06 | Safari iPad pour MP06-R02 en attente d’arbitrage et de déploiement. |
| R07 | Isolation vérifiée sur deux URL distinctes et un stockage historique dans deux navigateurs Linux. Cas MP06-R02 bloqué. iPad physique à vérifier. |
| R08 | Provenance de la PR #106 et du run réussi `47459260330` revérifiable en lecture seule. Paquet intact construit localement. Garde de sauvegarde exercée avant toute écriture. |
| R09 | Interruption d’archivage et garde de basculement testées sur fixtures. Restauration réelle de Pages à éprouver après autorisation. |
| R10 | Validation du porteur et phase physique restant à effectuer. Le retrait de PPLE-01 est distinct du basculement. |

## Taille mesurée

L’assemblage de `43ae29d262d593fccecd38b55656f41506075165`, hors métadonnées GitHub et `.gitignore`, occupe **180 498 776 octets décompressés**. L’ajout de deux petits paquets de démonstration donne **180 510 248 octets décompressés**. Les totaux ont été comparés à la somme des fichiers assemblés. Le site avertit à 500 Mo, suspend le déploiement à 700 Mo pour arbitrage de conservation et impose l’arrêt à 800 Mo. Les seuils utilisent le Mo décimal. Les archives publiées sont toutes conservées et hébergées. Si le nombre d’archives ou le coût des téléchargements de reconstruction devient sensible, un arbitrage de conservation sera nécessaire.

## Blocage indépendant MP06-R02

La PR #106 et son SHA `5c1f12c6ce7ab2647e0f536cea832ac7d474eacc` restent utilisables comme source de reprise. Le stockage principal a des noms propres à l’édition R02. La lecture de sauvegardes R01 pour importer une copie est explicite et ne prend pas le verrou d’écriture R01.

Le paquet contient toutefois deux éditions jouables reliées depuis l’entrée. La copie MP03 utilise IndexedDB `microcosme-mp03-r01` et le verrou `microcosme-mp03-r01-partie`. L’atelier BIO utilise la clé localStorage `microcosme.bio-maquillage-01.compositions`. Les fichiers historiques servis par Pages emploient ces mêmes noms sur la même origine. Le collecteur inclut leurs copies jouables et la reprise intacte est donc bloquée pour toute la preview.

**Arbitrage proposé au porteur.** Autoriser l’injection documentée du module de stockage dans les deux copies d’archives jouables du paquet #106, avec empreintes des fichiers transformés dans le manifeste. Les fichiers d’entrée et le code principal de MP06-R02 garderaient leurs octets d’origine, ainsi que son SHA fonctionnel. Rejouer ensuite le démarrage et le test de sauvegardes croisées avant publication. [PR MP06-R02](https://github.com/Thsethse/Microcosme/pull/106) · [CI d’origine](https://github.com/Thsethse/Microcosme/actions/runs/47459260330)

[Exploitation et retour arrière](PPLE-02.05-EXPLOITATION-R01.md)
