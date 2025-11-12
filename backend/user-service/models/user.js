const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  name: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  handle: { type: String, unique: true, sparse: true, index: true }
}, { timestamps: true })

module.exports = mongoose.model('User', UserSchema)
