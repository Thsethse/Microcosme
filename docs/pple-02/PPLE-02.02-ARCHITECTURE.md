# PPLE-02.02 — Architecture

## PPLE-02.02-R01 — Décisions validées
B01 — Validé : GitHub Pages natif.
B02 — Validé : archives GitHub Releases.
B03 — Validé : CI et workflow de confiance, permissions minimales, retrait PPLE-01 après validation.
B04 — Validé : URL immuable par livraison et manifeste PR/SHA/CI.
B05 — Validé : conservation initiale, seuils 500/700/800 Mo décompressés, aucune suppression historique automatique.
B06 — Validé : isolation des sauvegardes Safari.
B07 — Validé : migration non destructive, PR #106 sans fusion ni modification fonctionnelle.
Remarques originales : Aucune.

GitHub Pages natif retenu plutôt que Cloudflare Pages : fournisseur unique, URL historiques, absence de secret externe. Releases pour la persistance des paquets, Actions pour le transit. Pages remplace le site entier : reconstruction obligatoire. Réserves : permissions effectives, sauvegardes, reconstruction, reprise CI #106.
