// Centralized error handling middleware
function errorHandler(err, req, res, next) {
  const correlationId = req.correlationId || 'unknown'
  
  // Log error with structured format
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    correlationId,
    error: {
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      name: err.name
    },
    path: req.path,
    method: req.method
  }))

  // Don't expose internal errors to clients
  const statusCode = err.statusCode || err.status || 500
  const message = statusCode === 500 ? 'Internal server error' : err.message

  res.status(statusCode).json({
    error: {
      message,
      correlationId,
      timestamp: new Date().toISOString()
    }
  })
}

module.exports = errorHandler

