const mongoose = require('mongoose');
const Product = require('./models/Product');
const Customer = require('./models/Customer');
const Bill = require('./models/Bill');

async function seedDatabase() {
    try {
        await mongoose.connect('mongodb://localhost:27017/vrenterprises_billing');
        console.log('Connected to MongoDB');

        // Create sample products
        const products = [
            {
                name: 'Sample Product 1',
                description: 'Test product 1',
                price: 100,
                costPrice: 80,
                mrp: 120,
                stock: 50,
                category: 'Electronics',
                sku: 'SP001',
                unit: 'pcs',
                isActive: true
            },
            {
                name: 'Sample Product 2',
                description: 'Test product 2',
                price: 200,
                costPrice: 150,
                mrp: 250,
                stock: 30,
                category: 'Electronics',
                sku: 'SP002',
                unit: 'pcs',
                isActive: true
            }
        ];

        // Create sample customers
        const customers = [
            {
                name: 'John Doe',
                phone: '9876543210',
                email: 'john@example.com',
                address: '123 Main St, City',
                gstin: '27XXXXX1234X1ZX'
            },
            {
                name: 'Jane Smith',
                phone: '9876543211',
                email: 'jane@example.com',
                address: '456 Oak St, City'
            }
        ];

        // Clear existing data
        await Product.deleteMany({});
        await Customer.deleteMany({});
        await Bill.deleteMany({});

        // Insert products
        const createdProducts = await Product.insertMany(products);
        console.log('Products created:', createdProducts.length);

        // Insert customers
        const createdCustomers = await Customer.insertMany(customers);
        console.log('Customers created:', createdCustomers.length);

        // Create sample bills
        const bills = [
            {
                billNumber: 'VR-2025-0001',
                customer: createdCustomers[0]._id,
                items: [
                    {
                        product: createdProducts[0]._id,
                        productName: createdProducts[0].name,
                        quantity: 2,
                        price: createdProducts[0].mrp,
                        total: createdProducts[0].mrp * 2
                    },
                    {
                        product: createdProducts[1]._id,
                        productName: createdProducts[1].name,
                        quantity: 1,
                        price: createdProducts[1].mrp,
                        total: createdProducts[1].mrp * 1
                    }
                ],
                subtotal: (createdProducts[0].mrp * 2) + (createdProducts[1].mrp * 1),
                tax: 0,
                discount: 0,
                discountPercentage: 0,
                discountType: 'percentage',
                total: (createdProducts[0].mrp * 2) + (createdProducts[1].mrp * 1),
                paymentMethod: 'cash',
                paymentStatus: 'paid'
            },
            {
                billNumber: 'VR-2025-0002',
                customer: createdCustomers[1]._id,
                items: [
                    {
                        product: createdProducts[0]._id,
                        productName: createdProducts[0].name,
                        quantity: 3,
                        price: createdProducts[0].mrp,
                        total: createdProducts[0].mrp * 3
                    }
                ],
                subtotal: createdProducts[0].mrp * 3,
                tax: 0,
                discount: 10,
                discountPercentage: 8.33,
                discountType: 'amount',
                total: (createdProducts[0].mrp * 3) - 10,
                paymentMethod: 'upi',
                paymentStatus: 'pending'
            }
        ];

        const createdBills = await Bill.insertMany(bills);
        console.log('Bills created:', createdBills.length);

        console.log('\nDatabase seeded successfully!');
        console.log('- Products:', createdProducts.length);
        console.log('- Customers:', createdCustomers.length);
        console.log('- Bills:', createdBills.length);

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        mongoose.connection.close();
    }
}

seedDatabase();
