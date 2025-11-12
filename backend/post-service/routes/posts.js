const express = require('express')
const router = express.Router()
const Joi = require('joi')
const Post = require('../models/post')
const { validateJWT } = require('../middleware/auth')
const { validate } = require('../middleware/validator')

const createSchema = Joi.object({ 
  title: Joi.string().min(3).max(200).required(), 
  body: Joi.string().min(3).max(10000).required(), 
  tags: Joi.array().items(Joi.string().max(50)).max(10).optional() 
})

const updateSchema = Joi.object({ 
  title: Joi.string().min(3).max(200).optional(), 
  body: Joi.string().min(3).max(10000).optional(), 
  tags: Joi.array().items(Joi.string().max(50)).max(10).optional() 
})

// List with pagination & sorting
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1'))
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10')))
    const sortBy = req.query.sort || 'newest'
    const sort = sortBy === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }
    const skip = (page - 1) * limit
    
    // Optional: filter by authorId
    const filter = {}
    if (req.query.authorId) {
      filter.authorId = req.query.authorId
    }
    
    const [items, total] = await Promise.all([
      Post.find(filter).sort(sort).skip(skip).limit(limit),
      Post.countDocuments(filter)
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

// Get post by ID
router.get('/:id', async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) {
      return res.status(404).json({ 
        error: { 
          message: 'Post not found',
          correlationId: req.correlationId 
        } 
      })
    }
    res.json(post)
  } catch (err) {
    next(err)
  }
})

// Create post
router.post('/', validateJWT, validate(createSchema), async (req, res, next) => {
  try {
    const post = new Post({ 
      ...req.body, 
      authorId: req.user.sub 
    })
    await post.save()
    res.status(201).json(post)
  } catch (err) {
    next(err)
  }
})

// Update post
router.put('/:id', validateJWT, validate(updateSchema), async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) {
      return res.status(404).json({ 
        error: { 
          message: 'Post not found',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check authorization
    if (post.authorId !== req.user.sub && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: { 
          message: 'Forbidden: You can only edit your own posts',
          correlationId: req.correlationId 
        } 
      })
    }
    
    Object.assign(post, req.body)
    await post.save()
    res.json(post)
  } catch (err) {
    next(err)
  }
})

// Delete post
router.delete('/:id', validateJWT, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
    if (!post) {
      return res.status(404).json({ 
        error: { 
          message: 'Post not found',
          correlationId: req.correlationId 
        } 
      })
    }
    
    // Check authorization
    if (post.authorId !== req.user.sub && req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: { 
          message: 'Forbidden: You can only delete your own posts',
          correlationId: req.correlationId 
        } 
      })
    }
    
    await post.deleteOne()
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

module.exports = router
