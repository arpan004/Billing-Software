const mongoose = require('mongoose');

// Import models
const Bill = require('./backend/models/Bill');
const Product = require('./backend/models/Product');
const Customer = require('./backend/models/Customer');

async function createTestData() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/vrenterprises_billing');
        console.log('Connected to MongoDB');

        // Check if we have any data
        const billCount = await Bill.countDocuments();
        const productCount = await Product.countDocuments();
        const customerCount = await Customer.countDocuments();

        console.log(`Bills: ${billCount}, Products: ${productCount}, Customers: ${customerCount}`);

        if (billCount === 0 && productCount > 0 && customerCount > 0) {
            console.log('Creating test bill...');
            
            // Get first product and customer
            const product = await Product.findOne();
            const customer = await Customer.findOne();

            if (product && customer) {
                console.log('Product found:', { name: product.name, costPrice: product.costPrice });
                console.log('Customer found:', { name: customer.name });

                // Create a test bill
                const testBill = new Bill({
                    billNumber: 'VR-2025-0001',
                    customer: customer._id,
                    items: [{
                        product: product._id,
                        productName: product.name,
                        quantity: 2,
                        price: product.mrp || product.price,
                        total: (product.mrp || product.price) * 2
                    }],
                    subtotal: (product.mrp || product.price) * 2,
                    tax: 0,
                    discount: 0,
                    discountPercentage: 0,
                    discountType: 'percentage',
                    total: (product.mrp || product.price) * 2,
                    paymentMethod: 'cash'
                });

                await testBill.save();
                console.log('Test bill created successfully!');
            }
        }

        // Now test the populate
        const bills = await Bill.find()
            .populate('customer', 'name phone email')
            .populate('items.product', 'name sku costPrice mrp')
            .limit(1);

        if (bills.length > 0) {
            console.log('\nPopulated bill:');
            console.log(JSON.stringify(bills[0], null, 2));
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.connection.close();
    }
}

createTestData();
