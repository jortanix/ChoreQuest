# ChoreQuest

Application de gestion de tâches ménagères avec badge NFC.
Stack : **React + Vite + TypeScript** (front) · **Django 6 + DRF** (back, API JWT) ·
**Capacitor** (empaquetage iOS/Android).

## Architecture

```
frontend/                     App React/Vite (web + Capacitor)
  src/screens/                Écrans de l'app
  src/components/             Composants (nav, home, task form, NFC…)
  src/hooks/useNfcScanner.ts  Lecture NFC (WebNFC en navigateur / plugin natif en app)
  src/lib/nfcNative.ts        Couche d'abstraction NFC Capacitor (@capgo/capacitor-nfc)
  capacitor.config.ts         Config Capacitor (appId, webDir)
backend/                      API Django + DRF + JWT
  chorequest_api/settings.py  Settings (DATABASE_URL, DEBUG, CORS via variables d'env)
  chores/                     App Django (tasks, nfc bindings, completion events)
  Dockerfile / compose        Déploiement production (Oracle Cloud, voir docs/)
docs/
  DEPLOY_ORACLE.md            Guide de mise en production complet
```

## Démarrage local (dev)

**Backend** (port **8010**, attendu par le front) :
```powershell
cd backend
$env:DJANGO_SECRET_KEY = "une-clé-de-dev"
.venv\Scripts\python.exe manage.py runserver 8010
```

**Front** :
```powershell
cd frontend
npm install
npm run dev          # http://localhost:5173
```

## Variables d'environnement

| Variable | Où | Rôle |
|---|---|---|
| `DJANGO_SECRET_KEY` | backend/.env | Secret Django (obligatoire en prod, sinon généré au boot) |
| `DJANGO_DEBUG` | backend/.env | `true` en dev, `false` en prod |
| `DJANGO_ALLOWED_HOSTS` | backend/.env | Hôtes autorisés (virgules) |
| `DATABASE_URL` | backend/.env | `postgres://…` en prod (vide = SQLite local) |
| `CORS_ALLOWED_ORIGINS` | backend/.env | Origines CORS additionnelles (virgules) |
| `VITE_API_URL` | frontend/.env.local | URL de l'API (dev : `http://localhost:8010/api`) |

Templates : `backend/.env.example`, `backend/.env.production.example`, `frontend/.env.example`.

## Tests

```powershell
cd frontend && npm test            # 12 tests Vitest
cd backend  && .venv\Scripts\python.exe manage.py test chores   # 4 tests Django
```

## Publication sur les stores

Étapes détaillées : voir `docs/DEPLOY_ORACLE.md` (§6) et `docs/APP_STORE_CHECKLIST.md`.
Points d'attention : compte de démo pour la revue Apple, politique de confidentialité,
icônes/splash via Capacitor Assets, capability NFC (`Near Field Communication Tag Reading`)
dans Xcode, clé `NFCReaderUsageDescription` dans Info.plist.
