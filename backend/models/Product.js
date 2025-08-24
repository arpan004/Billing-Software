const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  costPrice: {
    type: Number,
    required: true,
    min: 0
  },
  mrp: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  sku: {
    type: String,
    unique: true,
    required: true,
    trim: true
  },
  unit: {
    type: String,
    required: true,
    default: 'pcs'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better performance
// sku index removed as it's already unique in schema
productSchema.index({ isActive: 1 }); // For active products filtering
productSchema.index({ stock: 1, isActive: 1 }); // For low stock queries
productSchema.index({ category: 1 }); // For category filtering

module.exports = mongoose.model('Product', productSchema);
