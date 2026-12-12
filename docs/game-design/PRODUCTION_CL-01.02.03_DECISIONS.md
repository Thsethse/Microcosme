# CL-01.02.03 — Le Don : décisions définitives
12/12/2026 — étapes .01 à .05 validées ; formalisation .06 autorisée. Base technique main 73760d0f1a40df7f1f938e200539496c097de535.
## Intentions et décisions
I01–I04 : harmoniser avec Signe/Vision, coût et reconnaissance équilibrés, secours libre sans condition d'urgence obligatoire. L01–L03 : interface, économie, gratitude. Le coût provisoire de 5 et la règle de consommation minimale de 10 sont abandonnés.
E01 A : sélection directe de l'habitant, trois jauges contextuelles satiété/hydratation/énergie, curseurs libres et boutons −1/+1, animation +1, état réel et projection distingués. E02 A : six états visibles, sans attraction. E03 B : récompense masquée avant rencontre. Pause pendant composition, coût global et disponible visibles, confirmation unique ou annulation sans effet. Gains bornés par jauge 100 et budget ; aide d'un point autorisée même sans reconnaissance.
A01 A : danger [0,10], détresse ]10,25], incertitude ]25,45[, sécurité [45,65[, sérénité [65,85[, plénitude [85,100]. Pas d'arrondi préalable, mêmes bornes pour les trois besoins, aucun changement des seuils comportementaux.
A02 A : matrice validée, effets de seuil acceptés.
| Initial / final | Danger | Détresse | Incertitude | Sécurité | Sérénité | Plénitude |
|---|---:|---:|---:|---:|---:|---:|
| Danger |0|0|0|1|2|3|
| Détresse |—|0|0|1|2|3|
| Incertitude |—|—|0|0|1|2|
| Sécurité |—|—|—|0|0|0|
| Sérénité |—|—|—|—|0|0|
| Plénitude |—|—|—|—|—|0|
G01 A : reconnaissance dès réception effective, sur états avant et après gains réellement appliqués. Somme des trois besoins, 0 à 9, une seule rencontre et collecte par confirmation. Pas de cumul entre confirmations. Aucun gain pour confort initialement sécurisé. Exemples 5→45 +1, 40→45 0, 40→80 +1, 0→100 +3.
A03 A : coût initial 1 par point, coefficients 1/.9/.8/.7, arrondi supérieur par besoin, minimum 1 pour gain positif. Gel par besoin, FIFO, restitution intégrale après consommation complète ou décès ; pas de restitution proportionnelle. A04 A : un crédit de maîtrise par intervention significative (gratitude positive), seuils existants 0/3/8/15, indépendance du montant de reconnaissance.
F01–F04 validés puis F01 amendé par G01 : une seule réaction après réception, qualitative, besoin et changement d'état, nuance de disposition individuelle sans modifier matrice. A05 B : sans gratitude fenêtre de réception en pause jusqu'à fermeture volontaire, aucune collecte ; avec gratitude réaction intégrée à la rencontre existante, pas de fenêtre redondante. A06 A : réaction composée pour plusieurs besoins, fragments contextuels, pas de moteur de dialogue.
A07 A : états initiaux avant toute attribution, gains effectifs, intervention unique, collecte atomique/idempotente, aucune double récompense après rechargement. A08 A : retrait volontaire supprimé après confirmation, annulation avant confirmation seulement.
## Règles historiques remplacées (Don seulement)
PRODUCTION_CL-01.01_DECISIONS.md, PRODUCTION_CL-01.01.03_ARBITRAGES.md, PRODUCTION_CL-01.01.04_CONTRAT_REALISATION.md : remplacer attribution mono-besoin par composition multi-besoins, reconnaissance sur seuil initial <=45 et consommation d'un point par matrice à réception effective, plafond +1 par somme 0–9, retrait volontaire supprimé. Coût initial 1, coefficients, FIFO et restitution naturelle conservés. PRODUCTION_CL-01.02.02_DECISIONS.md D07–D10 : rencontre commune, causalité, collecte unique et persistance conservées ; montant variable uniquement pour Don. Signe/Vision inchangés ; Exaltation hors périmètre. Documents historiques intacts.
## Continuité et réserves
Préserver autonomie, foi, maîtrise, économie hors Don, prières, sauvegardes isolées et garanties de validation/relecture, rencontres séquentielles et pause/reprise, aucune migration implicite. PR #116, CI #415, PPLE-02 #38 et réserves de PRODUCTION_CL-01.02.02_CLOTURE.md et PRODUCTION_CL-01.02.02_RECETTE_PHYSIQUE.md restent références : R10/R11 non testés physiquement acceptés, IndexedDB intermittent, O16–O19 différées, O10/O12, O13, O15, MP06, viabilité au-delà de J+7 et transfert physique des anciennes sauvegardes ; toutes autres réserves historiques maintenues par référence. V01 équilibre économique +1 à +9, V02 cohérence regroupement/gels/rejeu/persistance, V03 ergonomie Safari iPad à éprouver. Aucun nouvel audit, registre, développement, lancement Codex ni fusion. Prochaine étape .07 contrat et recette à valider.
