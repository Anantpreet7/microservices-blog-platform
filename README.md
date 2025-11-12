# Microservices Blogging Platform

A production-ready microservices-based blogging platform built with Node.js, Express, MongoDB, and React. The system demonstrates clear bounded contexts, strict data ownership, resilience patterns, and versioned APIs.

## Architecture

The platform consists of:

- **API Gateway** (Port 8080) - Single entry point for all client requests
- **User Service** (Port 3001) - Handles authentication, user management
- **Post Service** (Port 3002) - Manages blog posts
- **Comment Service** (Port 3003) - Handles comments on posts
- **MongoDB** - Separate databases for each service (userdb, postdb, commentdb)

## Features

### Service Decomposition
- ✅ Separate User, Post, and Comment services with well-defined domains
- ✅ DTOs and validation schemas
- ✅ Independent MongoDB databases per service

### API Gateway
- ✅ Path-based routing (`/api/v1/*`)
- ✅ CORS configuration
- ✅ Rate limiting (100 requests/minute)
- ✅ Request logging with correlation IDs
- ✅ Circuit breaker pattern for service calls
- ✅ Health check aggregation

### Service Discovery & Health
- ✅ DNS-based discovery in Docker Compose
- ✅ `/health` endpoints with DB connectivity checks
- ✅ Gateway health checks for all services
- ✅ Docker healthchecks for all containers

### Data Ownership
- ✅ Per-service MongoDB databases
- ✅ No cross-service database access
- ✅ Strict data isolation

### Inter-Service Communication
- ✅ REST calls with timeouts and retries
- ✅ Correlation ID propagation
- ✅ Pagination and sorting for list endpoints
- ✅ Exponential backoff retry logic

### Authentication & Authorization
- ✅ JWT issued by User service
- ✅ Gateway and downstream middleware validate tokens
- ✅ User context propagation
- ✅ Role-based access control (admin/user)

### Resilience Patterns
- ✅ Circuit breaker (opossum)
- ✅ Exponential backoff
- ✅ Graceful degradation
- ✅ Request timeouts

### Validation & Security
- ✅ Input validation (Joi)
- ✅ Request size limits (100kb)
- ✅ Input sanitization
- ✅ Role checks (admin/user)
- ✅ Helmet.js for security headers

### Observability
- ✅ Structured JSON logs
- ✅ Request tracing with correlation IDs
- ✅ Metrics endpoints (`/metrics`)
- ✅ Request duration tracking

### Frontend (React/Next.js)
- ✅ Login/register
- ✅ Post feed
- ✅ Create/edit posts
- ✅ Comment threads
- ✅ User profiles
- ✅ Optimistic UI patterns

### Versioned APIs
- ✅ `/api/v1/*` versioning
- ✅ API version headers (`X-API-Version`)

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)

### Running with Docker Compose

```bash
# From the backend directory
cd backend
docker compose up --build
```

This will start:
- Gateway on http://localhost:8080
- User service on port 3001 (internal)
- Post service on port 3002 (internal)
- Comment service on port 3003 (internal)
- MongoDB on port 27017 (internal)

### Seeding Data

```bash
# From backend directory
make seed
# Or manually:
docker compose run --rm user npm run seed
docker compose run --rm post npm run seed
docker compose run --rm comment npm run seed
```

### Running Smoke Tests

```bash
# From backend directory
make smoke
# Or manually:
node scripts/smoke-test.js
```

## API Endpoints

All endpoints are accessed through the gateway at `http://localhost:8080/api/v1/`

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token

### Users
- `GET /users/me` - Get current user (requires auth)
- `GET /users/:id` - Get user by ID
- `GET /users/handle/:handle` - Get user by handle
- `GET /users` - List users (with pagination)
- `PUT /users/me` - Update current user (requires auth)

### Posts
- `GET /posts` - List posts (with pagination, sorting, filtering)
- `GET /posts/:id` - Get post by ID
- `POST /posts` - Create post (requires auth)
- `PUT /posts/:id` - Update post (requires auth, owner or admin)
- `DELETE /posts/:id` - Delete post (requires auth, owner or admin)

### Comments
- `GET /comments` - List comments (with pagination, filtering)
- `GET /comments/post/:postId` - Get comments for a post
- `GET /comments/:id` - Get comment by ID
- `POST /comments` - Create comment (requires auth)
- `PUT /comments/:id` - Update comment (requires auth, owner or admin)
- `DELETE /comments/:id` - Delete comment (requires auth, owner or admin)

### Health & Metrics
- `GET /health` - Gateway health check
- `GET /metrics` - Gateway metrics
- `GET /api/v1/users/health` - User service health
- `GET /api/v1/posts/health` - Post service health
- `GET /api/v1/comments/health` - Comment service health

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

Tokens are obtained from `/auth/login` or `/auth/register` and are valid for 7 days by default.

## Development

### Local Development (without Docker)

1. Start MongoDB locally or use Docker:
   ```bash
   docker run -d -p 27017:27017 --name mongo mongo:6.0
   ```

2. Start each service:
   ```bash
   # Terminal 1 - User Service
   cd backend/user-service
   npm install
   MONGO_URL=mongodb://localhost:27017/userdb JWT_SECRET=supersecret npm start

   # Terminal 2 - Post Service
   cd backend/post-service
   npm install
   MONGO_URL=mongodb://localhost:27017/postdb JWT_SECRET=supersecret npm start

   # Terminal 3 - Comment Service
   cd backend/comment-service
   npm install
   MONGO_URL=mongodb://localhost:27017/commentdb JWT_SECRET=supersecret npm start

   # Terminal 4 - Gateway
   cd backend/gateway
   npm install
   JWT_SECRET=supersecret npm start
   ```

3. Start Frontend:
   ```bash
   cd frontend
   npm install
   NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev
   ```

## Environment Variables

See `backend/.env.example` for available environment variables.

Key variables:
- `JWT_SECRET` - Secret for JWT token signing
- `JWT_EXPIRY` - Token expiration (default: 7d)
- `CORS_ORIGIN` - Allowed CORS origins
- `MONGO_URL` - MongoDB connection string

## Project Structure

```
.
├── backend/
│   ├── gateway/          # API Gateway
│   ├── user-service/      # User service
│   ├── post-service/     # Post service
│   ├── comment-service/  # Comment service
│   ├── scripts/          # Utility scripts
│   ├── docker-compose.yml
│   └── Makefile
├── frontend/             # React/Next.js frontend
└── README.md
```

## Testing

### Smoke Tests
```bash
make smoke
```

### Manual Testing
Use the provided seed data:
- Email: `alice@example.com` or `bob@example.com`
- Password: `password`

## Production Considerations

Before deploying to production:

1. Change `JWT_SECRET` to a strong, random value
2. Set proper `CORS_ORIGIN` values
3. Use environment-specific MongoDB URLs
4. Enable HTTPS/TLS
5. Set up proper monitoring and alerting
6. Configure log aggregation
7. Set up CI/CD pipelines
8. Use secrets management for sensitive data
9. Configure proper backup strategies
10. Set up rate limiting per user/IP

## License

MIT

