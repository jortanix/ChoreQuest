# Déploiement ChoreQuest sur Oracle Cloud Always Free

Ce guide documente la mise en production du backend Django sur une VM
Oracle Cloud **Always Free** (VM.Standard.E2.1.Micro, AMD) ou le tier ARM
(4 OCPU / 24 Go RAM), puis la construction des apps iOS/Android.

## 1. Créer la VM (10-15 min)

1. Connectez-vous à https://cloud.oracle.com → **Compute → Instances → Create instance**.
2. Choisissez une image **Canonical Ubuntu 22.04 / 24.04 (minimal)**.
3. Shape : `VM.Standard.A1.Flex` (ARM) avec **4 OCPU / 24 Go RAM**, ou `E2.1.Micro` (AMD, 1 OCPU / 1 Go).
   - ⚠️ Le tier Always Free n'a qu'une seule VM de chaque type ; le disque n'a pas d'IOPS garanties (correct pour cette charge).
4. Téléversez une **clé publique SSH** (ou générez-en une).
5. Ajoutez du stockage de boot : **47 Go** par défaut (max gratuit 200 Go au total).
6. Créez l'instance puis, dans **Networking → Security Lists → ingress rules**, autorisez :
   - `80/tcp` (HTTP, Let's Encrypt)
   - `443/tcp` (HTTPS)
   - laissez **22/tcp** en accès restreint à votre IP si possible.

## 2. Connecter et préparer

```bash
ssh -i ~/.ssh/ma_cle ubuntu@ADRESSE_IP
sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
# relogez-vous (exit puis ssh) pour que docker soit utilisable sans sudo
```

## 3. Déployer le backend

```bash
git clone https://github.com/jortanix/ChoreQuest.git
cd ChoreQuest/backend

cp .env.production.example .env.production
nano .env.production   # remplissez DOMAIN, DJANGO_SECRET_KEY, POSTGRES_PASSWORD, CORS_ALLOWED_ORIGINS

sudo docker compose --env-file .env.production up -d --build
```

**Note migration des données locales** : le volume Postgres démarre vide.
Créez le compte d'administration puis le user seed de la maison :

```bash
sudo docker compose --env-file .env.production exec web python manage.py createsuperuser
# puis, dans le shell Django, créez `lmoret` avec un nouveau mot de passe :
sudo docker compose --env-file .env.production exec web python manage.py shell \
  -c "from django.contrib.auth import get_user_model; U=get_user_model(); u=U.objects.get_or_create(username='lmoret', defaults={'is_staff':False})[0]; print('ok', u)"
```

## 4. Nom de domaine (optionnel mais recommandé)

Caddy a besoin d'un domaine pour obtenir un certificat Let's Encrypt.
Points DNS du domaine (ex : chez OVH) vers l'IP publique de la VM, puis
Caddy gère le HTTPS automatiquement. Sans domaine, utilisez :
`DOMAIN=https://IP_PUBLIQUE` (autocert dégradé).

## 5. Vérifications

```bash
curl -I https://api.chorequest.fr/api/           # attendu : 401 (auth requise) — preuve que le serveur tourne
sudo docker compose --env-file .env.production logs -f web
```

## 6. Construire les apps mobiles

### Prérequis
- **iOS** : un Mac avec Xcode (déjà en votre possession), le compte Apple Developer (99 €/an), un bundle ID unique.
- **Android** : Android Studio est optionnel — le build AAB peut passer par `gradlew`.

### Depuis le Mac avec Xcode
```bash
cd frontend
npm run cap:ios    # build web + cap add ios + cap sync
npx cap open ios
# Dans Xcode :
#   - renseignez "Team" (signing automatique)
#   - ajoutez la capability "Near Field Communication Tag Reading"
#   - dans Info.plist : clé NFCReaderUsageDescription
#   - Archive → organiser → TestFlight
```

### Icônes et splash
```bash
npm install -D @capacitor/assets
npx capacitor-assets generate    # génère les icônes depuis ./resources/icon.png (1024x1024) & splash.png (2732x2732)
```

### Android
```bash
npm run cap:android
cd android && ./gradlew bundleRelease   # produit app-release.aab à envoyer sur Play Console
```

## 7. Récapitulatif des coûts

| Poste | Coût |
|---|---|
| VM Oracle Cloud Always Free | 0 € / mois |
| Certificat HTTPS (Let's Encrypt via Caddy) | 0 € |
| Compte Apple Developer | 99 € / an |
| Google Play Console | 25 € (une fois) |
| Domaine (optionnel) | ~10 €/an |
