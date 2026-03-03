# Coachly 🎯

AI destekli mülakat koçu. İş ilanını yapıştır, İK uzmanıyla mülakat yap, performans raporu al.

## Proje Yapısı

```
coachly/
├── backend/       → Node.js + Express + PostgreSQL + OpenAI
└── frontend/      → React + Vite + Tailwind
```

---

## Railway'de Deploy (Önerilen Yol)

Railway'de **iki ayrı servis** olarak deploy edilir: `backend` ve `frontend`.

### 1. Repo'yu hazırla

Bu projeyi GitHub'a push et. Railway her klasörü ayrı servis olarak tanır.

---

### 2. Backend Servisi

Railway Dashboard → **New Project** → **Deploy from GitHub Repo** → repo'nu seç.

**Root Directory:** `backend`

**Environment Variables** (Railway → Variables sekmesi):
```
DATABASE_URL     = Railway'in PostgreSQL eklentisi otomatik doldurur
OPENAI_API_KEY   = sk-xxxxxxxxxxxx
PORT             = 3001
FRONTEND_URL     = https://coachly-frontend.up.railway.app  ← frontend deploy sonrası ekle
```

**PostgreSQL ekle:** Railway Dashboard → backend servisine gir → **+ Add Plugin** → PostgreSQL → DATABASE_URL otomatik eklenir.

**Migrate:** Backend deploy olduktan sonra Railway shell'den:
```bash
psql $DATABASE_URL -f src/db/schema.sql
```

---

### 3. Frontend Servisi

Railway Dashboard → aynı projede → **+ New Service** → **GitHub Repo** → aynı repo → bu sefer:

**Root Directory:** `frontend`

**Environment Variables:**
```
VITE_API_URL = https://coachly-backend.up.railway.app/api
```

> VITE_ prefix'i zorunlu — Vite sadece bu prefix'li değişkenleri tarayıcıya expose eder.

---

## Lokal Geliştirme

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# .env.local içinde: VITE_API_URL=http://localhost:3001/api
npm run dev
```
