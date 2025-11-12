# Quick Start - Presentation Day

## 🚀 Fast Setup (5 minutes)

```bash
# 1. Navigate to backend
cd backend

# 2. Start all services
docker compose up --build

# 3. Wait for "Gateway started" message (~2-3 minutes)

# 4. In NEW terminal, seed data
cd backend
make seed

# 5. Verify health
# Open browser: http://localhost:8080/health
```

---

## ✅ Verification Checklist

- [ ] Gateway: http://localhost:8080/health → `{"status":"ok"}`
- [ ] User Service: http://localhost:8080/api/v1/users/health → `{"status":"ok"}`
- [ ] Post Service: http://localhost:8080/api/v1/posts/health → `{"status":"ok"}`
- [ ] Comment Service: http://localhost:8080/api/v1/comments/health → `{"status":"ok"}`

---

## 🎯 Demo Endpoints (Copy-Paste Ready)

### 1. Register User
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@test.com","name":"Demo","password":"password123"}'
```

### 2. Login (Get Token)
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password"}'
```
**→ Save the token from response!**

### 3. Get Current User (Replace TOKEN)
```bash
curl http://localhost:8080/api/v1/users/me \
  -H "Authorization: Bearer TOKEN"
```

### 4. List Posts
```
http://localhost:8080/api/v1/posts?page=1&limit=10
```

### 5. Create Post (Replace TOKEN)
```bash
curl -X POST http://localhost:8080/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Test Post","body":"Content here","tags":["test"]}'
```

### 6. Get Comments for Post (Replace POST_ID)
```
http://localhost:8080/api/v1/comments/post/POST_ID
```

---

## 📊 Show Architecture

```bash
# Show running containers
docker compose ps

# Show network
docker network inspect final_blognet

# Show logs with correlation IDs
docker compose logs gateway | tail -20
```

---

## 🛠️ If Something Breaks

```bash
# Restart everything
docker compose down
docker compose up --build

# Check specific service logs
docker compose logs user-service
docker compose logs post-service
docker compose logs gateway

# Restart one service
docker compose restart user-service
```

---

## 🧹 Cleanup After

```bash
docker compose down
```

---

## 📝 Key Points to Mention

1. ✅ **5 Services:** Gateway + 3 Microservices + MongoDB
2. ✅ **3 Separate Databases:** userdb, postdb, commentdb
3. ✅ **API Gateway:** Single entry point at port 8080
4. ✅ **JWT Authentication:** Token-based auth
5. ✅ **Circuit Breakers:** Resilience patterns
6. ✅ **Structured Logging:** JSON logs with correlation IDs
7. ✅ **Health Checks:** All services have /health endpoints
8. ✅ **Data Isolation:** Services can't access each other's DBs

---

**Test Credentials:**
- Email: `alice@example.com` or `bob@example.com`
- Password: `password`

