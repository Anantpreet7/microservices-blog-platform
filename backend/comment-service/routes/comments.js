const express = require('express')
const router = express.Router()
const Joi = require('joi')
const Comment = require('../models/comment')
const { validateJWT } = require('../middleware/auth')
const { validate } = require('../middleware/validator')

const createSchema = Joi.object({ 
  postId: Joi.string().required(), 
  body: Joi.string().min(1).max(5000).required() 
})

// List all comments with pagination
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10')))
    const skip = (page - 1) * limit
    
    const filter = {}
    if (req.query.postId) {
      filter.postId = req.query.postId
    }
    if (req.query.authorId) {
      filter.authorId = req.query.authorId
    }
    
    const [items, total] = await Promise.all([
      Comment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Comment.countDocuments(filter)
    ])
    
    res.json({ 
      items, 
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

// Get comments by postId (most common use case)
router.get('/post/:postId', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10')))
    const skip = (page - 1) * limit
    
    const [items, total] = await Promise.all([
      Comment.find({ postId: req.params.postId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ postId: req.params.postId })
    ])
    
    res.json({ 
      items, 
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

// Get comment by ID
router.get('/:id', async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res.status(404).json({ 
        error: { 
          message: 'Comment not found',
          correlationId: req.correlationId 
        } 
      })
    }
    res.json(comment)
  } catch (err) {
    next(err)
  }
})

// Create comment
router.post('/', validateJWT, validate(createSchema), async (req, res, next) => {
  try {
    const comment = new Comment({ 
      ...req.body, 
      authorId: req.user.sub 
    })
    await comment.save()
    res.status(201).json(comment)
  } catch (err) {
    next(err)
  }
})

// Update comment
router.put('/:id', validateJWT, async (req, res, next) => {
  try {
    const updateSchema = Joi.object({ 
      body: Joi.string().min(1).max(5000).required() 
    })
    
    const { error, value } = updateSchema.validate(req.body)
    if (error) {
      return res.status(400).json({
        error: {
          message: 'Validation failed',
          errors: error.details.map(d => ({ field: d.path.join('.'), message: d.message })),
          correlationId: req.correlationId
        }
      })
    }
    
    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res.status(404).json({ 
        error: { 
          message: 'Comment not found',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check authorization
    if (comment.authorId !== req.user.sub && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: { 
          message: 'Forbidden: You can only edit your own comments',
          correlationId: req.correlationId 
        } 
      })
    }
    
    comment.body = value.body
    await comment.save()
    res.json(comment)
  } catch (err) {
    next(err)
  }
})

// Delete comment
router.delete('/:id', validateJWT, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id)
    if (!comment) {
      return res.status(404).json({ 
        error: { 
          message: 'Comment not found',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check authorization
    if (comment.authorId !== req.user.sub && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: { 
          message: 'Forbidden: You can only delete your own comments',
          correlationId: req.correlationId 
        } 
      })
    }
    
    await comment.deleteOne()
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

module.exports = router
