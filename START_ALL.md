# Quick Start - Backend + Frontend

## 🚀 Complete Setup (Copy-Paste Ready)

### Terminal 1: Backend
```bash
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose down -v
docker compose up --build
```
**Wait for:** `"Gateway started"` message (~3 minutes)

---

### Terminal 2: Seed Data
```bash
cd C:\Users\Anantpreet\Desktop\Final\backend
make seed
```

---

### Terminal 3: Frontend
```bash
cd C:\Users\Anantpreet\Desktop\Final\Final\frontend
npm install
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"; npm run dev
```
**Wait for:** `Ready in X seconds` → http://localhost:3000

---

## ✅ Quick Verification

**Backend:**
- http://localhost:8080/health

**Frontend:**
- http://localhost:3000

**Login:**
- Email: `alice@example.com`
- Password: `password`

---

## 🛑 Stop Everything

**Terminal 1:** `Ctrl+C` then `docker compose down`
**Terminal 3:** `Ctrl+C`

---

## 📝 Demo Flow

1. **Show Architecture:** `docker compose ps`
2. **Show Frontend:** http://localhost:3000
3. **Show API:** http://localhost:8080/api/v1/posts
4. **Show Logs:** `docker compose logs gateway | tail -20`
5. **Show Databases:** `docker exec -it blog-mongo mongosh`

