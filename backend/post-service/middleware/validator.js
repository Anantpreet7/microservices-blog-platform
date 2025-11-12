const Joi = require('joi')

// Sanitize string inputs to prevent XSS
function sanitizeString(str) {
  if (typeof str !== 'string') return str
  return str
    .replace(/[<>]/g, '') // Remove < and >
    .trim()
}

// Validation middleware factory
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const data = source === 'query' ? req.query : req.body
    
    // Sanitize string fields
    if (source === 'body' && typeof data === 'object') {
      Object.keys(data).forEach(key => {
        if (typeof data[key] === 'string') {
          data[key] = sanitizeString(data[key])
        } else if (Array.isArray(data[key])) {
          data[key] = data[key].map(item => 
            typeof item === 'string' ? sanitizeString(item) : item
          )
        }
      })
    }
    
    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true
    })
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
      
      return res.status(400).json({
        error: {
          message: 'Validation failed',
          errors,
          correlationId: req.correlationId
        }
      })
    }
    
    // Replace request data with validated and sanitized data
    if (source === 'query') {
      req.query = value
    } else {
      req.body = value
    }
    
    next()
  }
}

module.exports = { validate, sanitizeString }

