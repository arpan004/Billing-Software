const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: String,
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
});

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    required: true,
    unique: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  items: [billItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: 0
  },
  discountType: {
    type: String,
    enum: ['percentage', 'amount'],
    default: 'percentage'
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'partial', 'cancelled'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'cheque', 'bank_transfer'],
    default: 'cash'
  },
  notes: String
}, {
  timestamps: true
});

// Indexes for better performance with large datasets
// billNumber index removed as it's already unique in schema
billSchema.index({ createdAt: -1 }); // For sorting by date
billSchema.index({ paymentStatus: 1 }); // For filtering by status
billSchema.index({ customer: 1 }); // For customer queries
billSchema.index({ billNumber: -1, createdAt: -1 }); // Compound index for bill number generation
billSchema.index({ 'items.product': 1 }); // For product stock restoration queries

// Pre-remove middleware to restore stock when bill is deleted
billSchema.pre('deleteOne', { document: true, query: false }, async function() {
  try {
    const Product = mongoose.model('Product');
    
    // Only restore stock if the bill was not already cancelled
    if (this.paymentStatus !== 'cancelled') {
      for (let item of this.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: item.quantity } }
        );
      }
      console.log(`Stock restored for bill ${this.billNumber} - ${this.items.length} items`);
    }
  } catch (error) {
    console.error('Error restoring stock during bill deletion:', error);
  }
});

// Pre-remove middleware for findOneAndDelete operations
billSchema.pre('findOneAndDelete', async function() {
  try {
    const Product = mongoose.model('Product');
    const bill = await this.model.findOne(this.getQuery());
    
    if (bill && bill.paymentStatus !== 'cancelled') {
      for (let item of bill.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: item.quantity } }
        );
      }
      console.log(`Stock restored for bill ${bill.billNumber} - ${bill.items.length} items`);
    }
  } catch (error) {
    console.error('Error restoring stock during bill deletion:', error);
  }
});

// Pre-remove middleware for deleteMany operations
billSchema.pre('deleteMany', async function() {
  try {
    const Product = mongoose.model('Product');
    const bills = await this.model.find(this.getQuery());
    
    for (let bill of bills) {
      if (bill.paymentStatus !== 'cancelled') {
        for (let item of bill.items) {
          await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stock: item.quantity } }
          );
        }
        console.log(`Stock restored for bill ${bill.billNumber} - ${bill.items.length} items`);
      }
    }
  } catch (error) {
    console.error('Error restoring stock during bulk bill deletion:', error);
  }
});

module.exports = mongoose.model('Bill', billSchema);
