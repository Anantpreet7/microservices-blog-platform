# Backend Microservices

This folder contains the microservices backend for the blogging platform.

## Services

- **gateway** (port 8080) - API Gateway with routing, rate limiting, and circuit breakers
- **user-service** (port 3001) - User authentication and management
- **post-service** (port 3002) - Blog post management
- **comment-service** (port 3003) - Comment management

Each service has its own MongoDB database:
- `userdb` - User service database
- `postdb` - Post service database
- `commentdb` - Comment service database

## Quick Start

### Using Docker Compose

```bash
# Build and start all services
docker compose up --build

# Or in detached mode
docker compose up --build -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

### Seeding Data

```bash
# Seed all services
make seed

# Or seed individually
docker compose run --rm user npm run seed
docker compose run --rm post npm run seed
docker compose run --rm comment npm run seed
```

### Running Smoke Tests

```bash
make smoke
```

## API Endpoints

All endpoints are accessed through the gateway at `http://localhost:8080/api/v1/`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### Users
- `GET /users/me` - Get current user (auth required)
- `GET /users/:id` - Get user by ID
- `GET /users/handle/:handle` - Get user by handle
- `GET /users` - List users (pagination supported)
- `PUT /users/me` - Update current user (auth required)

### Posts
- `GET /posts` - List posts (pagination, sorting, filtering)
- `GET /posts/:id` - Get post by ID
- `POST /posts` - Create post (auth required)
- `PUT /posts/:id` - Update post (auth required, owner or admin)
- `DELETE /posts/:id` - Delete post (auth required, owner or admin)

### Comments
- `GET /comments` - List comments (pagination, filtering)
- `GET /comments/post/:postId` - Get comments for a post
- `GET /comments/:id` - Get comment by ID
- `POST /comments` - Create comment (auth required)
- `PUT /comments/:id` - Update comment (auth required, owner or admin)
- `DELETE /comments/:id` - Delete comment (auth required, owner or admin)

## Health Checks

- Gateway: `GET http://localhost:8080/health`
- User Service: `GET http://localhost:8080/api/v1/users/health`
- Post Service: `GET http://localhost:8080/api/v1/posts/health`
- Comment Service: `GET http://localhost:8080/api/v1/comments/health`

## Metrics

- Gateway: `GET http://localhost:8080/metrics`
- Each service: `GET http://localhost:8080/api/v1/{service}/metrics`

## Environment Variables

See `.env.example` for available environment variables.

Key variables:
- `JWT_SECRET` - Secret for JWT signing (default: supersecret)
- `JWT_EXPIRY` - Token expiration (default: 7d)
- `CORS_ORIGIN` - Allowed CORS origins
- `MONGO_URL` - MongoDB connection string (per service)

## Development

### Local Development (without Docker)

1. Start MongoDB:
   ```bash
   docker run -d -p 27017:27017 --name mongo mongo:6.0
   ```

2. Start services individually (see main README.md)

### Testing

```bash
# Run smoke tests
make smoke

# Or manually
node scripts/smoke-test.js
```

## Architecture Notes

- **Service Isolation**: Each service has its own database and cannot access others' data directly
- **Circuit Breakers**: Gateway uses circuit breakers to prevent cascading failures
- **Correlation IDs**: All requests are tracked with correlation IDs for distributed tracing
- **Structured Logging**: All services use JSON structured logging
- **Graceful Shutdown**: Services handle SIGTERM for clean shutdowns
- **Health Checks**: All services expose health endpoints with DB connectivity checks
