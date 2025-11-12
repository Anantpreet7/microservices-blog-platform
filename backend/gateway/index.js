const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')
const rateLimit = require('express-rate-limit')
const cors = require('cors')
const { createServiceEndpoints } = require('./lib/circuit-breaker')
const { v4: uuidv4 } = require('uuid')

const PORT = process.env.PORT || 8080

const app = express()

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-correlation-id', 'x-api-version']
}))

// Body parsing with size limit
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

// Structured logging middleware
app.use((req, res, next) => {
  req.correlationId = req.headers['x-correlation-id'] || uuidv4()
  res.setHeader('x-correlation-id', req.correlationId)
  
  const start = Date.now()
  
  // Log request
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    correlationId: req.correlationId,
    type: 'request',
    method: req.method,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress
  }))
  
  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: res.statusCode >= 400 ? 'warn' : 'info',
      correlationId: req.correlationId,
      type: 'response',
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    }))
  })
  
  next()
})

// API versioning header
app.use((req, res, next) => {
  res.setHeader('X-API-Version', 'v1')
  next()
})

// Rate limiter - per IP
const limiter = rateLimit({ 
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: (req) => ({
    error: {
      message: 'Too many requests, please try again later',
      correlationId: req.correlationId || 'unknown'
    }
  }),
  standardHeaders: true,
  legacyHeaders: false
})
app.use('/api', limiter)

// Initialize service endpoints with circuit breakers and retries
const services = createServiceEndpoints()

// Proxy options helper
function createServiceProxy(target, serviceName) {
  const service = services[serviceName]

  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: (path, req) => path.replace(/^\/api\/v1/, ''),
    timeout: 10000, // 10 second timeout
    onProxyReq: (proxyReq, req, res) => {
      // Forward correlation ID
      proxyReq.setHeader('x-correlation-id', req.correlationId)
      
      // Forward authorization if present
      if (req.headers.authorization) {
        proxyReq.setHeader('authorization', req.headers.authorization)
      }
    },
    onProxyRes: (proxyRes, req, res) => {
      // Forward API version header
      if (proxyRes.headers['x-api-version']) {
        res.setHeader('x-api-version', proxyRes.headers['x-api-version'])
      }
    },
    onError: (err, req, res) => {
      console.error(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        correlationId: req.correlationId,
        message: 'Proxy error',
        service: serviceName,
        error: err.message
      }))
      
      res.status(502).json({ 
        error: {
          message: 'Bad gateway',
          detail: 'Service temporarily unavailable',
          correlationId: req.correlationId,
          timestamp: new Date().toISOString()
        }
      })
    }
  })
}

// Gateway health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'gateway'
  })
})

// Gateway metrics
app.get('/metrics', (req, res) => {
  res.json({
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  })
})

// Health check endpoints using circuit breaker
app.get('/api/v1/users/health', async (req, res) => {
  try {
    const response = await services.user.request({ method: 'get', url: '/health' })
    res.status(response.status).json(response.data)
  } catch (err) {
    res.status(503).json({ 
      status: 'error', 
      message: 'Service unavailable',
      correlationId: req.correlationId 
    })
  }
})

app.get('/api/v1/posts/health', async (req, res) => {
  try {
    const response = await services.post.request({ method: 'get', url: '/health' })
    res.status(response.status).json(response.data)
  } catch (err) {
    res.status(503).json({ 
      status: 'error', 
      message: 'Service unavailable',
      correlationId: req.correlationId 
    })
  }
})

app.get('/api/v1/comments/health', async (req, res) => {
  try {
    const response = await services.comment.request({ method: 'get', url: '/health' })
    res.status(response.status).json(response.data)
  } catch (err) {
    res.status(503).json({ 
      status: 'error', 
      message: 'Service unavailable',
      correlationId: req.correlationId 
    })
  }
})

// Mount proxies - order matters (more specific routes first)
app.use('/api/v1/auth', createServiceProxy('http://user:3001', 'user'))
app.use('/api/v1/users', createServiceProxy('http://user:3001', 'user'))
app.use('/api/v1/posts', createServiceProxy('http://post:3002', 'post'))
app.use('/api/v1/comments', createServiceProxy('http://comment:3003', 'comment'))

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Not found',
      path: req.path,
      correlationId: req.correlationId
    }
  })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    correlationId: req.correlationId,
    error: {
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  }))
  
  res.status(err.status || 500).json({
    error: {
      message: err.status ? err.message : 'Internal server error',
      correlationId: req.correlationId,
      timestamp: new Date().toISOString()
    }
  })
})

const server = app.listen(PORT, () => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'Gateway started',
    port: PORT
  }))
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'SIGTERM received, shutting down gracefully'
  }))
  
  server.close(() => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Gateway closed'
    }))
    process.exit(0)
  })
})

// Handle server errors
server.on('error', (err) => {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    message: 'Server error',
    error: err.message
  }))
})
