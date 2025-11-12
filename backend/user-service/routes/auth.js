const express = require('express')
const router = express.Router()
const Joi = require('joi')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const { validate } = require('../middleware/validator')

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret'
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d'

const registerSchema = Joi.object({ 
  email: Joi.string().email().required().max(255), 
  name: Joi.string().min(2).max(100).required(), 
  password: Joi.string().min(6).max(128).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
  handle: Joi.string().min(2).max(50).optional().pattern(/^[a-zA-Z0-9_-]+$/)
})

const loginSchema = Joi.object({ 
  email: Joi.string().email().required(), 
  password: Joi.string().required() 
})

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { email, name, password, role, handle } = req.body
    
    // Check if email exists
    const existingEmail = await User.findOne({ email })
    if (existingEmail) {
      return res.status(409).json({ 
        error: { 
          message: 'Email already in use',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check if handle exists (if provided)
    if (handle) {
      const existingHandle = await User.findOne({ handle })
      if (existingHandle) {
        return res.status(409).json({ 
          error: { 
            message: 'Handle already in use',
            correlationId: req.correlationId 
          } 
        })
      }
    }
    
    const passwordHash = await bcrypt.hash(password, 12)
    const userData = { email, name, passwordHash, role }
    if (handle) userData.handle = handle
    
    const user = new User(userData)
    await user.save()
    
    const token = jwt.sign(
      { 
        sub: user._id.toString(), 
        role: user.role, 
        email: user.email 
      }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRY }
    )
    
    res.status(201).json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email, 
        name: user.name, 
        role: user.role,
        handle: user.handle 
      } 
    })
  } catch (err) {
    next(err)
  }
})

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body
    
    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user) {
      return res.status(401).json({ 
        error: { 
          message: 'Invalid credentials',
          correlationId: req.correlationId 
        } 
      })
    }
    
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      return res.status(401).json({ 
        error: { 
          message: 'Invalid credentials',
          correlationId: req.correlationId 
        } 
      })
    }
    
    const token = jwt.sign(
      { 
        sub: user._id.toString(), 
        role: user.role, 
        email: user.email 
      }, 
      JWT_SECRET, 
      { expiresIn: JWT_EXPIRY }
    )
    
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        email: user.email, 
        name: user.name, 
        role: user.role,
        handle: user.handle 
      } 
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router
