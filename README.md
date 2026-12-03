# LancerPerf (espace élève, sans paramétrage du barème)
PWA pour le portail MesAppsEPS Élève — identifiant d'application : `lancers` (identique à la version professeur).
Déploiement : dépôt `Lancers_EPS_Eleves` → Settings → Pages → `main` / root → https://vinztoc.github.io/Lancers_EPS_Eleves/
Puis ajouter la ligne de `portails/apps_json_a_ajouter.txt` dans `apps.json` de `MesAppsEPS_Eleve`.

## Fonctions
- Identification (nom, prénom, classe) via `eleve-core.js` — base locale `EPSEleves`, aucune liste d'élèves.
- Barème : celui par défaut, ou celui reçu du professeur par **QR code** (bouton « Scanner le QR du professeur » : caméra, photo ou code collé). Procédure identique à CréaTournoi, préfixe `EPS-L1`. Ce barème est propre à l'application élève (`localStorage` « lancers_eleve_bareme_v1 »), indépendant de celui de la version professeur ; aucun réglage manuel.
- Saisie des essais et de la prévision, note /20 en direct avec le barème par défaut (aucun réglage possible), fiche imprimable.
- « Mes résultats » : historique, export `ELEVE.exporter(['lancers'])` (.xlsx à remettre au professeur), effacement.

## Fichiers
index.html · app-eleve.js · lancers-store.js · lib/ (jsQR 1.4.0 Apache-2.0, qr-tools.js) · lancers-saisie.js · lancers-core.js · bareme-defaut.js · lancers.css · eps-core.js (v2.3) · eleve-core.js (v1.1) · version.js · sw.js · manifest.webmanifest · icons/
