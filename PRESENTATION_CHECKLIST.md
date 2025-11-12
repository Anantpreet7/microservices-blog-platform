# Presentation Day Checklist

## ⏰ 20 Minutes Before Presentation

### Setup Phase
- [ ] **Terminal 1:** Start backend services
  ```bash
  cd backend
  docker compose up --build
  ```
  Wait for "Gateway started" ✅

- [ ] **Terminal 2:** Seed database
  ```bash
  cd backend
  make seed
  ```

- [ ] **Terminal 3:** Start frontend
  ```bash
  cd frontend
  npm install  # (if first time)
  $env:NEXT_PUBLIC_API_URL="http://localhost:8080"; npm run dev
  ```

- [ ] **Verify Backend:**
  - [ ] http://localhost:8080/health → ✅
  - [ ] http://localhost:8080/api/v1/posts → ✅

- [ ] **Verify Frontend:**
  - [ ] http://localhost:3000 opens → ✅
  - [ ] Can login with alice@example.com / password → ✅

---

## 🎯 During Presentation (20-25 min)

### 1. Architecture (3 min)
- [ ] Show `docker compose ps` - 5 containers
- [ ] Explain: Gateway → 3 Services → 3 Databases
- [ ] Show network: `docker network inspect final_blognet`

### 2. Backend Demo (5 min)
- [ ] Show gateway health: http://localhost:8080/health
- [ ] Show service health checks
- [ ] Show API endpoint: http://localhost:8080/api/v1/posts
- [ ] Show logs: `docker compose logs gateway | tail -20`

### 3. Frontend Demo (5 min)
- [ ] Open http://localhost:3000
- [ ] Show homepage/feed
- [ ] Login/Register
- [ ] Create a post
- [ ] Add a comment
- [ ] View user profile

### 4. Integration (3 min)
- [ ] Show frontend → gateway → service flow
- [ ] Show correlation IDs in logs
- [ ] Show API calls in browser DevTools

### 5. Data Isolation (2 min)
- [ ] Show MongoDB databases:
  ```bash
  docker exec -it blog-mongo mongosh
  use userdb; db.users.find()
  use postdb; db.posts.find()
  use commentdb; db.comments.find()
  ```

### 6. Resilience (2 min)
- [ ] Show circuit breaker logs
- [ ] Show health checks
- [ ] Show structured logs with correlation IDs

### 7. Q&A (5-10 min)
- [ ] Answer architecture questions
- [ ] Explain microservices benefits
- [ ] Show code structure if asked

---

## 🛠️ Troubleshooting Quick Fixes

### Backend not starting?
```bash
docker compose down
docker compose up --build
```

### Frontend not connecting?
- Check: http://localhost:8080/health
- Check: NEXT_PUBLIC_API_URL is set
- Restart frontend

### Services unhealthy?
```bash
docker compose logs user-service
docker compose restart user-service
```

---

## 📊 Key Points to Mention

1. ✅ **5 Services:** Gateway + 3 Microservices + MongoDB
2. ✅ **3 Separate Databases:** Complete data isolation
3. ✅ **API Gateway:** Single entry point, routing, rate limiting
4. ✅ **JWT Authentication:** Secure token-based auth
5. ✅ **Circuit Breakers:** Resilience patterns
6. ✅ **Structured Logging:** JSON logs with correlation IDs
7. ✅ **Health Checks:** All services monitored
8. ✅ **Frontend Integration:** React/Next.js consuming gateway

---

## 🧹 After Presentation

```bash
# Stop backend
cd backend
docker compose down

# Stop frontend
# Press Ctrl+C in frontend terminal
```

---

## 📞 Quick Commands Reference

| Task | Command |
|------|---------|
| Start Backend | `cd backend && docker compose up --build` |
| Seed Data | `cd backend && make seed` |
| Start Frontend | `cd frontend && $env:NEXT_PUBLIC_API_URL="http://localhost:8080"; npm run dev` |
| View Logs | `docker compose logs -f` |
| Check Health | `curl http://localhost:8080/health` |
| Stop All | `docker compose down` |

---

**Test Credentials:**
- Email: `alice@example.com`
- Password: `password`

**URLs:**
- Backend: http://localhost:8080
- Frontend: http://localhost:3000

