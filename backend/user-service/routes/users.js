const express = require('express')
const router = express.Router()
const Joi = require('joi')
const User = require('../models/user')
const { validateJWT } = require('../middleware/auth')
const { validate } = require('../middleware/validator')

// Get current user profile
router.get('/me', validateJWT, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.sub)
    if (!user) {
      return res.status(404).json({ 
        error: { 
          message: 'User not found',
          correlationId: req.correlationId 
        } 
      })
    }
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      handle: user.handle,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    })
  } catch (err) {
    next(err)
  }
})

// Get user by ID
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) {
      return res.status(404).json({ 
        error: { 
          message: 'User not found',
          correlationId: req.correlationId 
        } 
      })
    }
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      createdAt: user.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// Get user by handle
router.get('/handle/:handle', async (req, res, next) => {
  try {
    const user = await User.findOne({ handle: req.params.handle })
    if (!user) {
      return res.status(404).json({ 
        error: { 
          message: 'User not found',
          correlationId: req.correlationId 
        } 
      })
    }
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      createdAt: user.createdAt
    })
  } catch (err) {
    next(err)
  }
})

// List users with pagination
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10')))
    const skip = (page - 1) * limit
    
    const [items, total] = await Promise.all([
      User.find().select('-passwordHash').skip(skip).limit(limit),
      User.countDocuments()
    ])
    
    res.json({
      items: items.map(u => ({
        id: u._id,
        email: u.email,
        name: u.name,
        handle: u.handle,
        createdAt: u.createdAt
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (err) {
    next(err)
  }
})

// Update user profile (authenticated)
const updateSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  handle: Joi.string().min(2).max(50).optional().pattern(/^[a-zA-Z0-9_-]+$/)
})

router.put('/me', validateJWT, validate(updateSchema), async (req, res, next) => {
  try {
    const user = await User.findById(req.user.sub)
    if (!user) {
      return res.status(404).json({ 
        error: { 
          message: 'User not found',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check handle uniqueness if updating
    if (req.body.handle && req.body.handle !== user.handle) {
      const existing = await User.findOne({ handle: req.body.handle })
      if (existing) {
        return res.status(409).json({ 
          error: { 
            message: 'Handle already in use',
            correlationId: req.correlationId 
          } 
        })
      }
    }
    
    Object.assign(user, req.body)
    await user.save()
    
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      handle: user.handle,
      role: user.role,
      updatedAt: user.updatedAt
    })
  } catch (err) {
    next(err)
  }
})

module.exports = router
