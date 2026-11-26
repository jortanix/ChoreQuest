# Checklist de publication App Store (iOS) + Play Store (Android)

> Vue d'ensemble de tout ce qui reste à faire pour publier ChoreQuest.
> Ce qui est fait est coché. L'ordre suit les dépendances.

## A. Backend en production  (prérequis, aucun résultat possible sans cette étape)
- [ ] Créer la VM Oracle Cloud (docs/DEPLOY_ORACLE.md §1)
- [ ] Déployer le backend via docker compose (Dockerfile + Caddyfile inclus)
- [ ] Pointe DNS `api.chorequest.fr` → IP de la VM (HTTPS Let's Encrypt automatique)
- [ ] Créer le compte d'admin + le user seed `lmoret` en prod
- [ ] `VITE_API_URL` du build de l'app : `https://api.chorequest.fr/api`
- [ ] Vérifier HTTPS : `curl -I https://api.chorequest.fr/api/` → 401 (rejet attendu)

## B. App mobile (Capacitor — déjà configuré côté code)
- [x] Capacitor 8 installé (`@capacitor/core`, `@capacitor/ios`, `@capacitor/android`)
- [x] `capacitor.config.ts` (appId `com.chorequest.app`, appName `ChoreQuest`, webDir `dist`)
- [ ] Icônes + splash : `npx capacitor-assets generate` (fichiers 1024×1024 et 2732×2732)
- [ ] **iOS** : `npm run cap:ios` puis config Xcode (team, bundle ID, capability NFC)
- [ ] **Android** : `npm run cap:android` puis build AAB de release

## C. NFC sur iOS / Android (⚠️ déjà préparé dans le code)
- [x] Couche `src/lib/nfcNative.ts` + hook `useNfcScanner` (plugin `@capgo/capacitor-nfc`)
- [ ] **Xcode** : capability « Near Field Communication Tag Reading » + Info.plist `NFCReaderUsageDescription`
- [ ] **Android** : permission `android.permission.NFC` dans AndroidManifest.xml
- [ ] Test physique sur iPhone (lecture d'un vrai badge NDEF)
- [ ] Test physique sur Android

## D. Soumission App Store (iOS)
- [ ] Compte Apple Developer actif (99 €/an)
- [ ] Générer les captures d'écran (jeu d'écrans, 6.7″ + 5.5″)
- [ ] Politique de confidentialité accessible publiquement (lien obligatoire)
- [ ] **Compte de démo** pour Apple Review (l'app exige un login) : fournir user/mot de passe
    - NB : si le compte de démo est partagé, n'utilisez PAS le compte `lmoret` de votre famille.
- [ ] TestFlight interne + externes (build signé, test à froid de l'API prod)
- [ ] Répondre au questionnaire de demande de revue (NFC : déclarer l'usage Core NFC)
- [ ] Soumettre pour revue

## E. Soumission Google Play (Android)
- [ ] Compte Play Console (25 €, une fois)
- [ ] Formulaire « sécurité des données » (connexion requise, données utilisateur)
- [ ] Créer l'AAB : `cd frontend/android && ./gradlew bundleRelease`
- [ ] Upload AAB + capteures + description, puis soumettre au test interne puis prod

## F. Conformité & maintenance
- [ ] Politique de confidentialité (RGPD, données personnelles) — modèle à rédiger ou générer
- [ ] Vérifier que le mot de passe seed exposé historiquement ne permet plus l'accès
- [ ] Backup Postgres (pg_dump planifié ou script cron)
- [ ] Renouveler Every 12 mois (Renouvellement du certificat Apple/renoncer la clé de distribution)
