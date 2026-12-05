# PPLE-02-R02 — Reprise du paquet MP06-R02

La correction D02 s’applique uniquement à la PR #106, au SHA fonctionnel `5c1f12c6ce7ab2647e0f536cea832ac7d474eacc` et au run réussi `47459260330`, tentative 1. Elle est livrée dans la PR d’infrastructure #107 à la suite de PPLE-02-R01. L’entrée reste `preview/mp06-dev/index.html`. [Arbitrages D01–D03](https://github.com/Thsethse/Microcosme/blob/414b446bf2121734e9b223a7e060070fb83fa012/docs/pple-02/PPLE-02.04-ARBITRAGES-R01.md) · [PR #106](https://github.com/Thsethse/Microcosme/pull/106) · [CI source](https://github.com/Thsethse/Microcosme/actions/runs/47459260330)

## Fichiers et empreintes

| Fichier dans le paquet | SHA-256 source | SHA-256 adapté |
| --- | --- | --- |
| `preview/mp03-r02/saves.mjs` | `681d14d378438bed4e5c44463d10d510828e5e6d5c92b54686b022ea3584c51c` | `376718c2afafd55a9f4c827b8792e2919fa204df1d635d7f9a2f856a29fc5735` |
| `preview/bio-socle-02-r01/atelier-3a8c725f830abf21.js` | `3a8c725f830abf21af56fe0e001bed23dbae8514b6f5139956eb29fcd1e86d23` | `bfc4370e36527aff2872b03d3a8893065b70f60f5dae33f0bceee07c7599a318` |
| `preview/bio-socle-02-r01/atelier-6d1c9e65da52b558.js` | `6d1c9e65da52b558c9d33edc94c14556b4722cb945eb8b94a1090b8cae758a41` | `c7dfc981f86015a2f9da59dd41e9cd25527c8237bfb97cc1cee257c1b6bae72e` |

Le nom de base IndexedDB `microcosme-mp03-r01` reçoit le préfixe `pple02:pr106:5c1f12c6ce7ab2647e0f536cea832ac7d474eacc:mp03:`. Le verrou existant dérive du nom de la base et se trouve ainsi isolé avec elle. Le magasin `snapshots` et la clé interne `partie` restent identiques. Les deux fichiers BIO, dont celui chargé par l’entrée, partagent la clé de composition `microcosme.bio-maquillage-01.compositions` sous le préfixe `pple02:pr106:5c1f12c6ce7ab2647e0f536cea832ac7d474eacc:bio:`. Le relevé ciblé de ces copies a identifié IndexedDB, Web Locks et localStorage. La transformation ne migre et n’efface aucune donnée.

**SHA-256 du ZIP final** `d64d5361117ae8cad0193a449b6c139bffc3ca542c5177d55deaf9b4c681e434`, pour **3 462 468 octets**. Deux constructions ont donné les mêmes octets. L’inventaire contient 335 fichiers source et deux fichiers générés, le lanceur et le manifeste dans le ZIP. Les 332 autres fichiers source, dont l’entrée et le code principal de MP06, sont identiques aux blobs Git. La lecture du ZIP inverse les trois substitutions et vérifie l’empreinte de l’inventaire source complet afin de refuser un fichier supplémentaire, absent ou modifié hors autorisation.

Le `version.json` à l’intérieur du ZIP décrit la provenance, chaque fichier et les trois transformations avec leurs empreintes et raisons. Le `version.json` distinct prévu pour Releases reprend ces informations et ajoute `packageSha256`, l’empreinte du ZIP complet. La vérification de l’archive compare les deux manifestes et recalcule ce condensat. L’empreinte du ZIP figure dans le manifeste séparé afin qu’elle puisse couvrir tous les octets du ZIP.

## Preuves

| Clause ou contrôle | Résultat et portée |
| --- | --- |
| C03, R02 | Paquet construit depuis les blobs du SHA, comparé à l’inventaire d’origine. Les trois substitutions et le double manifeste sont vérifiés. Écriture distante et déploiement à autoriser. |
| R03 | Deux constructions locales identiques. Réutilisation d’une archive publiée simulée sur fixture sans écriture ni doublon. Une empreinte de ZIP discordante dans le manifeste séparé provoque un refus. |
| C05, R07 | Chromium et WebKit Linux sur le site local assemblé avec le ZIP final. Démarrage MP06, MP03 et BIO. Sauvegardes historiques créées avec les éditions historiques, puis sauvegardes distinctes avec les copies et rechargement. MP03 historique et embarqué gardent leurs verrous simultanément. Un second onglet de la copie passe en lecture seule. La partie MP06 conserve son état et son verrou. Safari iPad physique reste à effectuer. |
| R08 | Reprise simulée en lecture seule des métadonnées réelles GitHub du run `47459260330` et de la PR #106, puis passage dans l’admission et la préparation utilisées par le workflow. Aucun nouveau run ni changement fonctionnel de #106. |

Les preuves R01 antérieures conservent leur portée. L’état Pages historique et l’activation de PPLE-01 sont vérifiés en lecture seule. La fusion de #107, le basculement, l’archivage Releases réel, le déploiement et la recette physique attendent les autorisations et contrôles correspondants. [Rapport R01](PPLE-02.05-LIVRAISON-R01.md) · [Procédure d’exploitation](PPLE-02.05-EXPLOITATION-R01.md)

## Reproduction locale

Depuis le checkout de #107 avec accès en lecture aux métadonnées GitHub, utiliser un dossier de travail vide. Ce parcours prépare un ZIP et assemble un site de test local.

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=scripts/pple python3 - <<'PY'
from pathlib import Path
import publish as pple
import publish_v2 as v2

work = Path("../reprise-mp06-r02")
work.mkdir()
main = pple.git("rev-parse", "origin/main").decode().strip()
source = v2.LEGACY
run = v2.api(f"actions/runs/{source['run']}")
plan = v2.admission(run, main, requested=(source["pr"], source["sha"]))
v2.preflight(plan, work)
v2.assemble(main, work / "public" / "Microcosme", [work / "preflight.zip"])
PY
python3 -m http.server 8767 --bind 127.0.0.1 --directory ../reprise-mp06-r02/public
```

Dans un autre terminal, avec les navigateurs Playwright de la suite installés.

```sh
node tests/pple-mp06-package.cjs http://127.0.0.1:8767/Microcosme/ \
  preview/pple/mp06-r02-pr106-5c1f12c6ce7ab2647e0f536cea832ac7d474eacc/
```
