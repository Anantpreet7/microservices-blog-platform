const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const authRoutes = require('./routes/auth')
const userRoutes = require('./routes/users')
const logger = require('./middleware/logger')
const errorHandler = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 3001
const MONGO = process.env.MONGO_URL || 'mongodb://mongo:27017/userdb'

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}))

// Body parsing with size limit
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

// Structured logging
app.use(logger)

// API versioning header
app.use((req, res, next) => {
  res.setHeader('X-API-Version', 'v1')
  next()
})

// Health check with DB connectivity
app.get('/health', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState
    const isHealthy = dbState === 1 // 1 = connected
    
    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? 'ok' : 'degraded',
      database: dbState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    })
  } catch (err) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString()
    })
  }
})

// Metrics endpoint
app.get('/metrics', (req, res) => {
  res.json({
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  })
})

// Routes (gateway handles /api/v1 prefix, services receive paths without prefix)
app.use('/auth', authRoutes)
app.use('/users', userRoutes)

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

// Error handler (must be last)
app.use(errorHandler)

// MongoDB connection with retry logic
let retryCount = 0
const maxRetries = 5
const retryDelay = 3000

function connectWithRetry() {
  mongoose.connect(MONGO, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
    .then(() => {
      console.log(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Connected to MongoDB',
        database: 'userdb'
      }))
      retryCount = 0
    })
    .catch(err => {
      retryCount++
      console.error(JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        message: 'MongoDB connection error',
        error: err.message,
        retryCount,
        maxRetries
      }))
      
      if (retryCount < maxRetries) {
        setTimeout(connectWithRetry, retryDelay)
      } else {
        console.error(JSON.stringify({
          timestamp: new Date().toISOString(),
          level: 'fatal',
          message: 'Failed to connect to MongoDB after max retries',
          error: err.message
        }))
        process.exit(1)
      }
    })
}

connectWithRetry()

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'SIGTERM received, shutting down gracefully'
  }))
  
  mongoose.connection.close(false, () => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'MongoDB connection closed'
    }))
    process.exit(0)
  })
})

const server = app.listen(PORT, () => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'User service started',
    port: PORT
  }))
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
