// Structured JSON logging middleware
function logger(req, res, next) {
  req.correlationId = req.headers['x-correlation-id'] || require('crypto').randomUUID()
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
}

module.exports = logger

