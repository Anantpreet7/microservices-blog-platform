const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret'

// Validate JWT token and attach user to request
function validateJWT(req, res, next) {
  const auth = req.headers['authorization']
  if (!auth) {
    return res.status(401).json({ 
      error: { 
        message: 'No authorization header',
        correlationId: req.correlationId 
      } 
    })
  }
  
  const parts = auth.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ 
      error: { 
        message: 'Invalid authorization header format. Expected: Bearer <token>',
        correlationId: req.correlationId 
      } 
    })
  }
  
  const token = parts[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ 
      error: { 
        message: 'Invalid or expired token',
        correlationId: req.correlationId 
      } 
    })
  }
}

// Optional: Validate service-to-service token (for inter-service calls)
function validateServiceToken(req, res, next) {
  const serviceToken = req.headers['x-service-token']
  const expectedToken = process.env.SERVICE_TOKEN || 'service-secret'
  
  if (serviceToken !== expectedToken) {
    return res.status(403).json({ 
      error: { 
        message: 'Invalid service token',
        correlationId: req.correlationId 
      } 
    })
  }
  
  next()
}

module.exports = { validateJWT, validateServiceToken }

