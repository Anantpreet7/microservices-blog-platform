const mongoose = require('mongoose')
const Comment = require('./models/comment')

const MONGO = process.env.MONGO_URL || 'mongodb://mongo:27017/commentdb'

async function run() {
  try {
    await mongoose.connect(MONGO, {
      serverSelectionTimeoutMS: 5000
    })
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Connected to MongoDB for seeding comments'
    }))
    
    await Comment.deleteMany({})
    
    // Note: These comments reference posts that may not exist yet
    // In a real scenario, you'd fetch actual post IDs first
    await Comment.create([
      { 
        postId: 'sample-post-1', 
        authorId: 'system', 
        body: 'This is a sample comment on the first post.' 
      },
      { 
        postId: 'sample-post-1', 
        authorId: 'system', 
        body: 'Another comment to demonstrate threading.' 
      }
    ])
    
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Seeded comments successfully'
    }))
    
    await mongoose.connection.close()
    process.exit(0)
  } catch (err) {
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Seed error',
      error: err.message
    }))
    process.exit(1)
  }
}

run()
