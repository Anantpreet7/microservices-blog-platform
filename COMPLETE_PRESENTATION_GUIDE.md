# Complete Presentation Guide - Backend + Frontend

## 🎯 Pre-Presentation Setup (Do This 20 Minutes Before)

### Prerequisites Check
```bash
# Check Docker
docker --version
docker compose version
docker ps

# Check Node.js (for frontend)
node --version
npm --version
```

---

## PART 1: BACKEND SETUP (10 minutes)

### Step 1: Start Backend Services

**Open Terminal 1 (Backend):**

```bash
# Navigate to backend folder
cd C:\Users\Anantpreet\Desktop\Final\backend

# Clean up any previous runs
docker compose down -v

# Start all services
docker compose up --build
```

**⏱️ Wait for:**
```
blog-gateway  | {"timestamp":"...","level":"info","message":"Gateway started","port":8080}
```

**This takes 2-3 minutes. Keep this terminal open!**

---

### Step 2: Seed Database

**Open Terminal 2 (New Terminal):**

```bash
cd C:\Users\Anantpreet\Desktop\Final\backend

# Seed all services
make seed
```

**Expected output:**
```
✅ Users seeded
✅ Posts seeded  
✅ Comments seeded
```

---

### Step 3: Verify Backend

**Option A: Use verification script**
```bash
cd C:\Users\Anantpreet\Desktop\Final\backend
make verify
```

**Option B: Manual check in browser:**
- http://localhost:8080/health
- http://localhost:8080/api/v1/users/health
- http://localhost:8080/api/v1/posts/health
- http://localhost:8080/api/v1/comments/health

**All should return:** `{"status":"ok",...}`

---

## PART 2: FRONTEND SETUP (5 minutes)

### Step 4: Install Frontend Dependencies (First Time Only)

**Open Terminal 3 (New Terminal for Frontend):**

```bash
cd C:\Users\Anantpreet\Desktop\Final\frontend

# Install dependencies (only needed first time)
npm install
# or if using pnpm
pnpm install
```

**⏱️ This takes 2-3 minutes (only needed once)**

---

### Step 5: Start Frontend

**In Terminal 3 (Frontend):**

```bash
cd C:\Users\Anantpreet\Desktop\Final\frontend

# Set API URL and start dev server
$env:NEXT_PUBLIC_API_URL="http://localhost:8080"; npm run dev

# Or on Mac/Linux:
# NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev
```

**⏱️ Wait for:**
```
✓ Ready in X seconds
○ Local: http://localhost:3000
```

**Frontend will be at:** http://localhost:3000

---

## PART 3: VERIFICATION (2 minutes)

### Step 6: Verify Everything Works

**Check Backend:**
- ✅ http://localhost:8080/health → Should show `{"status":"ok"}`
- ✅ http://localhost:8080/api/v1/posts → Should show posts list

**Check Frontend:**
- ✅ Open http://localhost:3000 in browser
- ✅ Should see the blog platform UI
- ✅ Try to register/login

---

## PART 4: PRESENTATION DEMO FLOW

### 🎬 Demo Sequence (20-25 minutes)

---

### **A. Architecture Overview (3 minutes)**

#### Show Backend Services:
```bash
# In Terminal 1, show running containers
docker compose ps
```

**Explain:**
- **5 Containers:** Gateway, User Service, Post Service, Comment Service, MongoDB
- **3 Databases:** userdb, postdb, commentdb (data isolation)
- **Network:** All services on `blognet` network

#### Show Service Architecture:
```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Gateway   │ ← Port 8080 (Single Entry Point)
│  (Port 8080)│
└──────┬──────┘
       │
   ┌───┴───┬─────────┐
   ▼       ▼         ▼
┌─────┐ ┌─────┐ ┌─────────┐
│User │ │Post │ │Comment  │
│3001 │ │3002 │ │3003     │
└──┬──┘ └──┬──┘ └───┬─────┘
   │       │        │
   ▼       ▼        ▼
┌─────┐ ┌─────┐ ┌─────────┐
│user │ │post │ │comment  │
│ db  │ │ db  │ │   db    │
└─────┘ └─────┘ └─────────┘
```

---

### **B. Backend API Gateway Demo (3 minutes)**

#### 1. Show Gateway Health:
**Browser:** http://localhost:8080/health

**Explain:**
- Single entry point for all requests
- Routes to appropriate microservices
- Handles CORS, rate limiting, authentication

#### 2. Show Service Health Aggregation:
**Browser:**
- http://localhost:8080/api/v1/users/health
- http://localhost:8080/api/v1/posts/health
- http://localhost:8080/api/v1/comments/health

**Explain:** Gateway aggregates health from all services

#### 3. Show Structured Logs:
```bash
# In Terminal 1
docker compose logs gateway | tail -20
```

**Point out:**
- JSON structured logs
- Correlation IDs
- Request/response logging

---

### **C. Authentication Flow (3 minutes)**

#### Option 1: Using Frontend UI
1. Open http://localhost:3000
2. Click "Sign Up" or "Login"
3. Register new user OR login with:
   - Email: `alice@example.com`
   - Password: `password`
4. Show JWT token stored in localStorage

#### Option 2: Using API Directly (Postman/curl)
```bash
# Register
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@test.com","name":"Demo","password":"password123"}'

# Login
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password"}'
```

**Explain:**
- JWT tokens issued by User Service
- Tokens validated by Gateway and services
- Role-based access (admin/user)

---

### **D. Frontend Features Demo (5 minutes)**

#### 1. **Homepage/Feed**
- Navigate to http://localhost:3000
- Show post feed
- Explain: Frontend calls Gateway, Gateway routes to Post Service

#### 2. **Create Post**
- Click "New Post" or similar
- Create a post with title, body, tags
- Show optimistic UI update
- Explain: POST request → Gateway → Post Service

#### 3. **View Post Details**
- Click on a post
- Show post details page
- Show comments section

#### 4. **Add Comment**
- Add a comment to a post
- Show comment appears immediately (optimistic UI)
- Explain: POST → Gateway → Comment Service

#### 5. **User Profile**
- Navigate to user profile
- Show user information
- Explain: GET → Gateway → User Service

---

### **E. Backend API Demo (3 minutes)**

#### Show API Endpoints Working:

**1. List Posts (Public):**
```
http://localhost:8080/api/v1/posts?page=1&limit=10&sort=newest
```
**Show:** Pagination, sorting, filtering

**2. Get Single Post:**
```
http://localhost:8080/api/v1/posts/POST_ID_HERE
```

**3. Create Post (Protected):**
```bash
curl -X POST http://localhost:8080/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"API Post","body":"Created via API","tags":["api"]}'
```

**4. Get Comments for Post:**
```
http://localhost:8080/api/v1/comments/post/POST_ID?page=1&limit=10
```

---

### **F. Data Isolation Demo (2 minutes)**

**Show each service has its own database:**

```bash
# In Terminal 1
docker exec -it blog-mongo mongosh

# Show userdb
use userdb
db.users.find().pretty()
# Shows: Users only

# Show postdb
use postdb
db.posts.find().pretty()
# Shows: Posts only

# Show commentdb
use commentdb
db.comments.find().pretty()
# Shows: Comments only

exit
```

**Key Point:** Services cannot access each other's databases directly!

---

### **G. Resilience Patterns (2 minutes)**

#### 1. Show Circuit Breaker Logs:
```bash
docker compose logs gateway | grep -i circuit
```

#### 2. Show Health Checks:
- Stop a service temporarily:
  ```bash
  docker compose stop post-service
  ```
- Show health check fails:
  ```
  http://localhost:8080/api/v1/posts/health
  ```
- Show circuit breaker activates
- Restart service:
  ```bash
  docker compose start post-service
  ```

#### 3. Show Correlation IDs:
- Make a request from frontend
- Show same correlation ID in:
  - Frontend network tab
  - Gateway logs
  - Service logs

---

### **H. Observability (2 minutes)**

#### 1. Show Structured Logs:
```bash
# Gateway logs
docker compose logs gateway | tail -10

# User service logs
docker compose logs user-service | tail -10
```

**Point out:**
- JSON format
- Timestamps
- Correlation IDs
- Request/response details

#### 2. Show Metrics:
- http://localhost:8080/metrics
- Show: uptime, memory usage

---

## PART 5: KEY FEATURES TO HIGHLIGHT

### ✅ Microservices Architecture
- Independent services
- Separate databases
- Independent deployment
- Service isolation

### ✅ API Gateway
- Single entry point
- Path-based routing
- Rate limiting (100 req/min)
- Circuit breakers
- Health aggregation
- CORS handling

### ✅ Service Discovery
- DNS-based in Docker Compose
- Health checks
- Service dependencies

### ✅ Data Ownership
- Each service owns its data
- No cross-database access
- Strict data isolation

### ✅ Authentication & Authorization
- JWT tokens
- Token validation in gateway and services
- Role-based access (admin/user)
- Protected endpoints

### ✅ Resilience Patterns
- Circuit breakers (opossum)
- Exponential backoff retries
- Graceful degradation
- Health checks with DB connectivity
- Request timeouts

### ✅ Observability
- Structured JSON logs
- Correlation IDs for distributed tracing
- Metrics endpoints
- Request duration tracking

### ✅ Security
- Input validation (Joi)
- Input sanitization
- Rate limiting
- Helmet.js security headers
- Request size limits

### ✅ Frontend Features
- React/Next.js UI
- Optimistic UI updates
- JWT token management
- Error handling
- Responsive design

### ✅ API Versioning
- `/api/v1/*` endpoints
- Version headers (`X-API-Version`)

---

## PART 6: TROUBLESHOOTING

### Backend Issues

**Services won't start:**
```bash
# Check logs
docker compose logs

# Restart specific service
docker compose restart user-service

# Rebuild and restart
docker compose up --build user-service
```

**Database connection issues:**
```bash
# Check MongoDB
docker compose ps mongo
docker compose logs mongo

# Restart MongoDB
docker compose restart mongo
```

**Port already in use:**
```bash
# Windows: Find process using port
netstat -ano | findstr :8080

# Kill process or change port in docker-compose.yml
```

### Frontend Issues

**Frontend won't start:**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules .next
npm install
npm run dev
```

**API connection errors:**
- Check backend is running: http://localhost:8080/health
- Check NEXT_PUBLIC_API_URL is set correctly
- Check CORS settings in gateway

**Build errors:**
```bash
# Clear Next.js cache
cd frontend
rm -rf .next
npm run dev
```

---

## PART 7: CLEANUP (After Presentation)

### Stop Services:
```bash
# Stop backend
cd backend
docker compose down

# Stop frontend
# Press Ctrl+C in frontend terminal
```

### Complete Cleanup:
```bash
# Remove containers and volumes
cd backend
docker compose down -v

# Remove frontend build
cd frontend
rm -rf .next node_modules
```

---

## QUICK REFERENCE COMMANDS

### Backend:
```bash
# Start
cd backend && docker compose up --build

# Seed
cd backend && make seed

# Verify
cd backend && make verify

# Logs
docker compose logs -f

# Stop
docker compose down
```

### Frontend:
```bash
# Install (first time)
cd frontend && npm install

# Start
cd frontend && $env:NEXT_PUBLIC_API_URL="http://localhost:8080"; npm run dev

# Build
cd frontend && npm run build
```

---

## PRESENTATION TIMELINE

| Phase | Time | Activity |
|-------|------|----------|
| **Setup** | 15 min | Start backend, seed data, start frontend |
| **Architecture** | 3 min | Show services, network, architecture |
| **Backend Demo** | 5 min | Gateway, health checks, API endpoints |
| **Frontend Demo** | 5 min | UI features, user interactions |
| **Integration** | 3 min | Show frontend → gateway → services |
| **Resilience** | 2 min | Circuit breakers, health checks |
| **Data Isolation** | 2 min | Show separate databases |
| **Observability** | 2 min | Logs, correlation IDs, metrics |
| **Q&A** | 5-10 min | Answer questions |

**Total: ~30-40 minutes**

---

## TEST CREDENTIALS

**Pre-seeded users:**
- Email: `alice@example.com` (Admin)
- Password: `password`

- Email: `bob@example.com` (User)
- Password: `password`

---

## PRESENTATION TIPS

1. **Start Early:** Begin setup 20 minutes before
2. **Have Screenshots Ready:** Backup if demo fails
3. **Show Logs:** Keep terminal with logs visible
4. **Explain Architecture:** Draw diagram if possible
5. **Highlight Features:** Emphasize microservices patterns
6. **Be Ready for Questions:** Know your code structure
7. **Test Frontend First:** Make sure UI works before presentation
8. **Have Postman Ready:** Backup for API demos

---

## FINAL CHECKLIST

Before presentation:
- [ ] Backend services running (5 containers)
- [ ] Database seeded
- [ ] Health checks passing
- [ ] Frontend running on port 3000
- [ ] Can login/register in frontend
- [ ] Can create posts in frontend
- [ ] Can add comments in frontend
- [ ] API endpoints working
- [ ] Logs showing properly
- [ ] Backup screenshots ready

---

**Good luck with your presentation! 🚀**

