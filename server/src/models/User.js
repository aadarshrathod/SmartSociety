const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['resident', 'caretaker'], required: true },
  societyId: { type: String, required: true },
  roomNumber: {
    type: String,
    default: null,
    required() { return this.role === 'resident'; }
  },
  passwordHash: { type: String, required: true, select: false }
});

module.exports = mongoose.model('User', userSchema);
