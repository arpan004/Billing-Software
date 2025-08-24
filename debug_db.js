const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/vrenterprises_billing');

const billSchema = new mongoose.Schema({}, { strict: false });
const productSchema = new mongoose.Schema({}, { strict: false });

const Bill = mongoose.model('Bill', billSchema);
const Product = mongoose.model('Product', productSchema);

async function debugDatabase() {
  try {
    console.log('=== Checking Bills ===');
    const billsCount = await Bill.countDocuments();
    console.log('Total bills:', billsCount);
    
    if (billsCount > 0) {
      const firstBill = await Bill.findOne().lean();
      console.log('\nFirst bill structure:');
      console.log(JSON.stringify(firstBill, null, 2));
      
      // Test the populate
      const populatedBill = await Bill.findOne()
        .populate('items.product', 'name sku costPrice mrp')
        .lean();
      console.log('\nPopulated bill items:');
      console.log(JSON.stringify(populatedBill.items, null, 2));
    }
    
    console.log('\n=== Checking Products ===');
    const productsCount = await Product.countDocuments();
    console.log('Total products:', productsCount);
    
    if (productsCount > 0) {
      const firstProduct = await Product.findOne().lean();
      console.log('\nFirst product structure:');
      console.log(JSON.stringify(firstProduct, null, 2));
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

debugDatabase();
