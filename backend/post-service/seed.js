const mongoose = require('mongoose')
const Post = require('./models/post')

const MONGO = process.env.MONGO_URL || 'mongodb://mongo:27017/postdb'

async function run() {
  try {
    await mongoose.connect(MONGO, {
      serverSelectionTimeoutMS: 5000
    })
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Connected to MongoDB for seeding posts'
    }))
    
    await Post.deleteMany({})
    
    // Create sample posts
    await Post.create([
      { 
        title: 'Welcome to the Blog Platform', 
        body: 'This is a microservices-based blogging platform built with Node.js, Express, MongoDB, and React. Each service is independently deployable and has its own database.', 
        authorId: 'system', 
        tags: ['intro', 'welcome'] 
      },
      { 
        title: 'Getting Started with Microservices', 
        body: 'Microservices architecture allows us to build scalable and maintainable applications. Each service in this platform handles a specific domain: users, posts, and comments.', 
        authorId: 'system', 
        tags: ['microservices', 'architecture'] 
      }
    ])
    
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Seeded posts successfully'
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
