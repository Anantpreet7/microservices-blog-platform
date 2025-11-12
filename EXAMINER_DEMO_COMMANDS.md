# Exact Commands for Examiner Demo

## 🎯 Quick Start (If Services Are Not Running)

### Terminal 1: Start Backend
```powershell
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose up -d
```

**Wait 30 seconds, then verify:**
```powershell
docker compose ps
```

### Terminal 2: Start Frontend
```powershell
cd C:\Users\Anantpreet\Desktop\Final\Final\frontend
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"
npm run dev
```

---

## 📋 DEMONSTRATION SEQUENCE (Copy-Paste Ready)

### STEP 1: Show Architecture (2 minutes)

**Command 1: Show Running Services**
```powershell
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose ps
```

**What to say:** "We have 5 containers: Gateway, User Service, Post Service, Comment Service, and MongoDB. All are healthy."

---

**Command 2: Show Network**
```powershell
docker network inspect backend_blognet
```

**What to say:** "All services are on the same Docker network for service discovery."

---

### STEP 2: Show Health Checks (1 minute)

**Command 3: Gateway Health**
```powershell
curl http://localhost:8080/health
```

**Command 4: Service Health Checks**
```powershell
curl http://localhost:8080/api/v1/users/health
curl http://localhost:8080/api/v1/posts/health
curl http://localhost:8080/api/v1/comments/health
```

**What to say:** "All services have health endpoints that check database connectivity."

---

### STEP 3: Show API Endpoints (3 minutes)

**Command 5: List Posts (Public Endpoint)**
```powershell
curl http://localhost:8080/api/v1/posts
```

**Or open in browser:**
```
http://localhost:8080/api/v1/posts
```

**What to say:** "This shows our posts endpoint with pagination. Notice the structured JSON response."

---

**Command 6: Test Authentication**
```powershell
# Login
$body = @{email='alice@example.com';password='password'} | ConvertTo-Json
$response = Invoke-WebRequest -Uri 'http://localhost:8080/api/v1/auth/login' -Method POST -Body $body -ContentType 'application/json'
$token = ($response.Content | ConvertFrom-Json).token
Write-Host "Token: $token"
```

**What to say:** "This demonstrates JWT authentication. The token is used for protected endpoints."

---

**Command 7: Get Current User (Protected Endpoint)**
```powershell
# Use token from previous command
Invoke-WebRequest -Uri 'http://localhost:8080/api/v1/users/me' -Headers @{Authorization="Bearer $token"}
```

**What to say:** "This endpoint requires authentication. Notice the Authorization header with Bearer token."

---

**Command 8: Create a Post (Protected)**
```powershell
$postBody = @{title='Demo Post';body='This is a demo post created via API';tags=@('demo','test')} | ConvertTo-Json
Invoke-WebRequest -Uri 'http://localhost:8080/api/v1/posts' -Method POST -Body $postBody -ContentType 'application/json' -Headers @{Authorization="Bearer $token"}
```

**What to say:** "This creates a post. Only authenticated users can create posts."

---

**Command 9: Get Comments for a Post**
```powershell
# Get post ID first, then:
curl http://localhost:8080/api/v1/comments/post/POST_ID_HERE
```

**What to say:** "Comments are fetched by post ID, showing data isolation between services."

---

### STEP 4: Show Data Isolation (2 minutes)

**Command 10: Show Separate Databases**
```powershell
docker exec -it blog-mongo mongosh
```

**Then in MongoDB shell:**
```javascript
use userdb
db.users.find().pretty()

use postdb
db.posts.find().pretty()

use commentdb
db.comments.find().pretty()

exit
```

**What to say:** "Each service has its own database. User service can't access post database directly - this is data ownership."

---

### STEP 5: Show Observability (2 minutes)

**Command 11: Show Structured Logs**
```powershell
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose logs gateway --tail 20
```

**What to say:** "Notice the JSON structured logs with correlation IDs. This enables distributed tracing."

---

**Command 12: Show Correlation IDs**
```powershell
# Make a request and show the correlation ID in response
$response = Invoke-WebRequest -Uri 'http://localhost:8080/api/v1/posts'
$response.Headers['x-correlation-id']
```

**What to say:** "Every request gets a correlation ID that flows through all services for tracing."

---

**Command 13: Show Metrics**
```powershell
curl http://localhost:8080/metrics
```

**What to say:** "Each service exposes metrics including uptime and memory usage."

---

### STEP 6: Show Frontend (3 minutes)

**Open Browser:**
```
http://localhost:3000
```

**What to demonstrate:**
1. Show the homepage/feed
2. Click login/register
3. Login with: `alice@example.com` / `password`
4. Create a new post
5. Add a comment
6. Show user profile

**What to say:** "The frontend only talks to the gateway. It doesn't know about individual services."

---

**Command 14: Show Frontend API Calls (Browser DevTools)**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Make a request (refresh page, create post)
4. Show the API calls going to `http://localhost:8080/api/v1/*`

**What to say:** "All frontend requests go through the gateway. Notice the correlation IDs in headers."

---

### STEP 7: Show Resilience Patterns (2 minutes)

**Command 15: Show Circuit Breaker Logs**
```powershell
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose logs gateway | Select-String -Pattern "circuit" -Context 2
```

**What to say:** "The gateway uses circuit breakers to prevent cascading failures."

---

**Command 16: Demonstrate Health Check Failure (Optional)**
```powershell
# Stop a service temporarily
docker compose stop post-service

# Show health check fails
curl http://localhost:8080/api/v1/posts/health

# Restart service
docker compose start post-service

# Show it recovers
curl http://localhost:8080/api/v1/posts/health
```

**What to say:** "When a service fails, health checks detect it and the circuit breaker prevents further requests."

---

### STEP 8: Show Service Details (1 minute)

**Command 17: Show Service Logs**
```powershell
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose logs user --tail 10
docker compose logs post --tail 10
```

**What to say:** "Each service logs independently with structured JSON format."

---

## 🎯 QUICK DEMO SCRIPT (5 minutes)

If short on time, run these essential commands:

```powershell
# 1. Show services
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose ps

# 2. Show health
curl http://localhost:8080/health
curl http://localhost:8080/api/v1/posts/health

# 3. Show API
curl http://localhost:8080/api/v1/posts

# 4. Show logs
docker compose logs gateway --tail 10

# 5. Show databases
docker exec -it blog-mongo mongosh -e "use userdb; db.users.count()"
docker exec -it blog-mongo mongosh -e "use postdb; db.posts.count()"

# 6. Open frontend in browser
Start-Process "http://localhost:3000"
```

---

## 📝 KEY POINTS TO MENTION

1. **Microservices Architecture:** 3 independent services + gateway
2. **Data Isolation:** Each service has its own MongoDB database
3. **API Gateway:** Single entry point, handles routing, auth, rate limiting
4. **Service Discovery:** DNS-based in Docker Compose
5. **Resilience:** Circuit breakers, health checks, retries
6. **Observability:** Structured logs, correlation IDs, metrics
7. **Security:** JWT authentication, input validation, rate limiting
8. **Versioning:** `/api/v1/*` endpoints with version headers

---

## 🛠️ TROUBLESHOOTING COMMANDS

**If something doesn't work:**

```powershell
# Check if services are running
docker compose ps

# Restart services
cd C:\Users\Anantpreet\Desktop\Final\backend
docker compose restart

# Check logs
docker compose logs --tail 50

# Verify backend
curl http://localhost:8080/health

# Verify frontend
curl http://localhost:3000
```

---

## ✅ VERIFICATION CHECKLIST

Before starting demo:
- [ ] All services running: `docker compose ps` (all healthy)
- [ ] Backend accessible: http://localhost:8080/health
- [ ] Frontend accessible: http://localhost:3000
- [ ] Can login: alice@example.com / password
- [ ] API endpoints working

---

## 🎬 PRESENTATION FLOW

1. **Introduction (1 min):** Explain microservices architecture
2. **Show Services (1 min):** `docker compose ps`
3. **Show API (2 min):** Demonstrate endpoints
4. **Show Frontend (2 min):** Live demo in browser
5. **Show Architecture (2 min):** Logs, databases, correlation IDs
6. **Q&A (2-5 min):** Answer questions

**Total: 10-15 minutes**

---

## 💾 SAVING YOUR WORK

**All code is already saved!** But to save Docker state:

```powershell
# Export running containers
docker compose ps > services_status.txt

# Save logs
docker compose logs > all_logs.txt

# Save database (optional)
docker exec blog-mongo mongodump --out=/data/backup
```

**Note:** Your code files are already saved. Docker containers are ephemeral - you'll restart them with `docker compose up`.

---

## 🚀 FINAL CHECKLIST

- [ ] Backend running: `docker compose ps`
- [ ] Frontend running: http://localhost:3000
- [ ] Test login works
- [ ] Test API endpoints
- [ ] Browser ready to show frontend
- [ ] Terminal ready with commands

**You're ready! Good luck! 🎉**

