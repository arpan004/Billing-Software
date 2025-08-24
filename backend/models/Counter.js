const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { 
    type: String, 
    required: true 
  },
  seq: { 
    type: Number, 
    default: 0 
  }
});

// No need for _id index as MongoDB creates it automatically

module.exports = mongoose.model('Counter', counterSchema);
