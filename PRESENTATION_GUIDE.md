# Project Presentation Guide - Step by Step

## Pre-Presentation Checklist (Do This First!)

### 1. Verify Prerequisites
```bash
# Check Docker is installed and running
docker --version
docker compose version

# Check Docker is running
docker ps
```

### 2. Clean Up Previous Runs (If Any)
```bash
cd backend
docker compose down -v  # This removes containers and volumes
```

---

## STEP 1: Start All Services (5-10 minutes)

### Open Terminal/PowerShell in the `backend` folder:

```bash
cd backend
docker compose up --build
```

**What to expect:**
- Docker will build images for all services
- Services will start in this order:
  1. MongoDB (takes ~30 seconds)
  2. User Service
  3. Post Service
  4. Comment Service
  5. Gateway (waits for all services to be healthy)

**Wait for this message:**
```
blog-gateway  | {"timestamp":"...","level":"info","message":"Gateway started","port":8080}
```

**⏱️ Total time: ~2-3 minutes**

---

## STEP 2: Seed the Database (1 minute)

### Open a NEW Terminal/PowerShell window:

```bash
cd backend
make seed
```

**Or manually:**
```bash
docker compose run --rm user npm run seed
docker compose run --rm post npm run seed
docker compose run --rm comment npm run seed
```

**What to expect:**
- Users created: alice@example.com and bob@example.com (password: "password")
- Sample posts created
- Sample comments created

**⏱️ Total time: ~30 seconds**

---

## STEP 3: Verify Services Are Running (1 minute)

### Check Health Endpoints:

**Open browser or use curl:**

1. **Gateway Health:**
   ```
   http://localhost:8080/health
   ```
   Should return: `{"status":"ok","timestamp":"...","service":"gateway"}`

2. **User Service Health:**
   ```
   http://localhost:8080/api/v1/users/health
   ```
   Should return: `{"status":"ok","database":"connected",...}`

3. **Post Service Health:**
   ```
   http://localhost:8080/api/v1/posts/health
   ```
   Should return: `{"status":"ok","database":"connected",...}`

4. **Comment Service Health:**
   ```
   http://localhost:8080/api/v1/comments/health
   ```
   Should return: `{"status":"ok","database":"connected",...}`

**✅ If all return "ok", you're ready!**

---

## STEP 4: Run Smoke Tests (Optional but Recommended)

### In a new terminal:

```bash
cd backend
make smoke
```

**What to expect:**
- Tests register a user
- Tests login
- Tests create a post
- Tests create a comment
- All should pass ✅

**⏱️ Total time: ~10 seconds**

---

## STEP 5: Presentation Demo Flow

### A. Architecture Overview (2 minutes)

**Show:**
1. **Docker Compose Services:**
   ```bash
   docker compose ps
   ```
   Show all 5 containers running

2. **Service Architecture:**
   - Gateway (Port 8080) - Entry point
   - User Service (Port 3001) - Authentication
   - Post Service (Port 3002) - Blog posts
   - Comment Service (Port 3003) - Comments
   - MongoDB - 3 separate databases

3. **Network:**
   ```bash
   docker network inspect final_blognet
   ```
   Show services are on the same network

---

### B. API Gateway Demo (3 minutes)

**Use Postman, curl, or browser:**

1. **Show Gateway is the single entry point:**
   ```
   http://localhost:8080/api/v1/posts
   ```

2. **Show Health Check Aggregation:**
   ```
   http://localhost:8080/api/v1/users/health
   http://localhost:8080/api/v1/posts/health
   http://localhost:8080/api/v1/comments/health
   ```

3. **Show Metrics:**
   ```
   http://localhost:8080/metrics
   ```

---

### C. Authentication Flow (3 minutes)

**Use Postman or curl:**

1. **Register a New User:**
   ```bash
   curl -X POST http://localhost:8080/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "demo@example.com",
       "name": "Demo User",
       "password": "password123"
     }'
   ```
   **Save the token from response!**

2. **Login:**
   ```bash
   curl -X POST http://localhost:8080/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "alice@example.com",
       "password": "password"
     }'
   ```
   **Show JWT token in response**

3. **Get Current User (Protected Endpoint):**
   ```bash
   curl -X GET http://localhost:8080/api/v1/users/me \
     -H "Authorization: Bearer YOUR_TOKEN_HERE"
   ```

---

### D. Post Service Demo (3 minutes)

1. **List Posts (Public):**
   ```
   http://localhost:8080/api/v1/posts?page=1&limit=10&sort=newest
   ```
   Show pagination in response

2. **Get Single Post:**
   ```
   http://localhost:8080/api/v1/posts/POST_ID_HERE
   ```

3. **Create Post (Requires Auth):**
   ```bash
   curl -X POST http://localhost:8080/api/v1/posts \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     -d '{
       "title": "My First Post",
       "body": "This is the content of my post",
       "tags": ["demo", "test"]
     }'
   ```

4. **Update Post (Owner Only):**
   ```bash
   curl -X PUT http://localhost:8080/api/v1/posts/POST_ID \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     -d '{
       "title": "Updated Title"
     }'
   ```

---

### E. Comment Service Demo (3 minutes)

1. **Get Comments for a Post:**
   ```
   http://localhost:8080/api/v1/comments/post/POST_ID?page=1&limit=10
   ```

2. **Create Comment:**
   ```bash
   curl -X POST http://localhost:8080/api/v1/comments \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN_HERE" \
     -d '{
       "postId": "POST_ID_HERE",
       "body": "Great post!"
     }'
   ```

---

### F. Resilience Patterns Demo (2 minutes)

1. **Show Circuit Breaker Logs:**
   ```bash
   docker compose logs gateway | grep -i circuit
   ```

2. **Show Structured Logging:**
   ```bash
   docker compose logs user-service | tail -20
   ```
   Show JSON structured logs with correlation IDs

3. **Show Correlation IDs:**
   - Make a request and show `x-correlation-id` header in response
   - Show same ID in logs

---

### G. Data Isolation Demo (2 minutes)

**Show each service has its own database:**
```bash
# Connect to MongoDB
docker exec -it blog-mongo mongosh

# Switch to userdb
use userdb
db.users.find().pretty()

# Switch to postdb
use postdb
db.posts.find().pretty()

# Switch to commentdb
use commentdb
db.comments.find().pretty()

exit
```

**Key Point:** Services cannot access each other's databases directly!

---

### H. Frontend Demo (If Available) (2 minutes)

If you have the frontend running:

1. **Start Frontend:**
   ```bash
   cd frontend
   npm install  # If not done
   NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev
   ```

2. **Show:**
   - Login/Register
   - Post feed
   - Create post
   - Comments
   - User profile

---

## STEP 6: Key Features to Highlight

### During Presentation, Emphasize:

1. **✅ Microservices Architecture**
   - Independent services
   - Separate databases
   - Independent deployment

2. **✅ API Gateway**
   - Single entry point
   - Rate limiting
   - Circuit breakers
   - Health aggregation

3. **✅ Service Discovery**
   - DNS-based in Docker Compose
   - Health checks

4. **✅ Data Ownership**
   - Each service owns its data
   - No cross-database access

5. **✅ Authentication & Authorization**
   - JWT tokens
   - Role-based access (admin/user)
   - Token validation in gateway and services

6. **✅ Resilience**
   - Circuit breakers
   - Retry logic
   - Graceful degradation
   - Health checks

7. **✅ Observability**
   - Structured JSON logs
   - Correlation IDs
   - Metrics endpoints

8. **✅ Security**
   - Input validation
   - Input sanitization
   - Rate limiting
   - Helmet.js security headers

9. **✅ API Versioning**
   - `/api/v1/*` endpoints
   - Version headers

---

## STEP 7: Troubleshooting (If Issues Occur)

### Service Won't Start:
```bash
# Check logs
docker compose logs SERVICE_NAME

# Restart specific service
docker compose restart SERVICE_NAME

# Rebuild and restart
docker compose up --build SERVICE_NAME
```

### Database Connection Issues:
```bash
# Check MongoDB is running
docker compose ps mongo

# Check MongoDB logs
docker compose logs mongo

# Restart MongoDB
docker compose restart mongo
```

### Port Already in Use:
```bash
# Find what's using port 8080
netstat -ano | findstr :8080  # Windows
lsof -i :8080  # Mac/Linux

# Change port in docker-compose.yml if needed
```

### Health Checks Failing:
```bash
# Check service logs
docker compose logs user-service
docker compose logs post-service
docker compose logs comment-service

# Manually test health endpoint
curl http://localhost:8080/api/v1/users/health
```

---

## STEP 8: Clean Shutdown (After Presentation)

```bash
cd backend
docker compose down
```

**To remove volumes (clean slate):**
```bash
docker compose down -v
```

---

## Quick Reference Commands

```bash
# Start services
cd backend && docker compose up --build

# Seed data
cd backend && make seed

# Check health
curl http://localhost:8080/health

# View logs
docker compose logs -f

# Stop services
docker compose down

# Run smoke tests
cd backend && make smoke
```

---

## Presentation Tips

1. **Start Early:** Begin setup 15-20 minutes before presentation
2. **Have Backup:** Screenshots of working endpoints ready
3. **Show Logs:** Keep terminal with logs visible
4. **Explain Architecture:** Draw diagram if possible
5. **Highlight Features:** Emphasize microservices patterns
6. **Be Ready for Questions:** Know your code structure

---

## Expected Timeline

- **Setup:** 5-10 minutes
- **Presentation:** 15-20 minutes
- **Q&A:** 5-10 minutes
- **Total:** ~30-40 minutes

Good luck with your presentation! 🚀

