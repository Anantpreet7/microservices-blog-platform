const mongoose = require('mongoose')
const User = require('./models/user')
const bcrypt = require('bcrypt')

const MONGO = process.env.MONGO_URL || 'mongodb://mongo:27017/userdb'

async function run() {
  try {
    await mongoose.connect(MONGO, {
      serverSelectionTimeoutMS: 5000
    })
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Connected to MongoDB for seeding'
    }))
    
    await User.deleteMany({})
    const pass = await bcrypt.hash('password', 12)
    
    await User.create({ 
      email: 'alice@example.com', 
      name: 'Alice', 
      passwordHash: pass, 
      role: 'admin',
      handle: 'alice'
    })
    
    await User.create({ 
      email: 'bob@example.com', 
      name: 'Bob', 
      passwordHash: pass,
      handle: 'bob'
    })
    
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Seeded users successfully'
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
