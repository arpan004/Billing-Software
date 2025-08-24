const Bill = require('../models/Bill');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Counter = require('../models/Counter');
const xlsx = require('xlsx');
const moment = require('moment');

// Optimized bill number generation for high volume
const generateUniqueBillNumber = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `VR-${currentYear}-`;
  
  // Get the latest bill number for current year using sorting (much faster than counting)
  const latestBill = await Bill.findOne(
    { 
      billNumber: { $regex: `^${prefix}` }
    },
    { billNumber: 1 }
  ).sort({ billNumber: -1 }).lean();
  
  let nextNumber = 1;
  
  if (latestBill) {
    // Extract number from bill number (e.g., "VR-2025-0009" -> 9)
    try {
      const lastNumber = parseInt(latestBill.billNumber.split('-')[2]);
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    } catch (error) {
      console.warn('Error parsing bill number, using fallback:', error);
    }
  }
  
  // Try to create unique bill number with limited attempts to prevent infinite loops
  let attempts = 0;
  const maxAttempts = 5;
  
  while (attempts < maxAttempts) {
    const billNumber = `${prefix}${String(nextNumber).padStart(4, '0')}`;
    
    // Check if this bill number already exists
    const exists = await Bill.findOne({ billNumber }).lean();
    
    if (!exists) {
      return billNumber;
    }
    
    // If exists, try next number
    nextNumber++;
    attempts++;
  }
  
  // Fallback: Use timestamp-based approach if all attempts fail (very rare)
  const timestamp = Date.now().toString().slice(-6);
  const fallbackNumber = `${prefix}${timestamp}`;
  
  console.warn(`Using fallback bill number generation: ${fallbackNumber}`);
  return fallbackNumber;
};

// Alternative atomic bill number generation using counters (for very high volume)
const generateAtomicBillNumber = async () => {
  const currentYear = new Date().getFullYear();
  const counterId = `bill_${currentYear}`;
  
  try {
    // Atomic increment and get next sequence number
    const counter = await Counter.findByIdAndUpdate(
      counterId,
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    
    return `VR-${currentYear}-${String(counter.seq).padStart(4, '0')}`;
  } catch (error) {
    console.error('Error in atomic bill number generation:', error);
    // Fallback to regular method
    return await generateUniqueBillNumber();
  }
};

// Get all bills
const getBills = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      status = '', 
      startDate = '', 
      endDate = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { billNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status) {
      query.paymentStatus = status;
    }
    
    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const bills = await Bill.find(query)
      .populate('customer', 'name phone email')
      .populate('items.product', 'name sku costPrice mrp')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(); // Use lean for better performance with large datasets
    
    const total = await Bill.countDocuments(query);
    
    res.json({
      success: true,
      bills,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single bill
const getBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('customer')
      .populate('items.product', 'name sku unit costPrice mrp');
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    res.json({ success: true, bill });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create bill
const createBill = async (req, res) => {
  try {
    const { 
      customer, 
      items, 
      tax = 0, 
      discount = 0, 
      discountType = 'percentage', 
      discountValue = 0, 
      paymentMethod, 
      notes 
    } = req.body;
    
    // Validate customer
    const customerExists = await Customer.findById(customer);
    if (!customerExists) {
      return res.status(400).json({ message: 'Customer not found' });
    }
    
    let subtotal = 0;
    const processedItems = [];
    const stockUpdates = []; // For bulk stock operations
    
    // Process each item
    for (let item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${item.product}` });
      }
      
      // Check stock availability
      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
        });
      }
      
      const itemTotal = item.quantity * item.price;
      subtotal += itemTotal;
      
      processedItems.push({
        product: product._id,
        productName: product.name,
        quantity: item.quantity,
        price: item.price,
        total: itemTotal
      });
      
      // Prepare bulk stock update
      stockUpdates.push({
        updateOne: {
          filter: { _id: product._id },
          update: { $inc: { stock: -item.quantity } }
        }
      });
    }
    
    // Perform bulk stock updates for better performance
    if (stockUpdates.length > 0) {
      await Product.bulkWrite(stockUpdates);
    }
    
    const total = subtotal + tax - discount;
    
    // Calculate discount percentage for display purposes
    let discountPercentage = 0;
    if (discountType === 'percentage') {
      discountPercentage = discountValue;
    } else if (subtotal > 0) {
      // Convert fixed amount discount to percentage
      discountPercentage = (discount / subtotal) * 100;
    }
    
    // Generate bill number using optimized logic for high volume
    // For VERY high volume (>10k bills/day), uncomment next line and use atomic generation
    // const billNumber = await generateAtomicBillNumber();
    const billNumber = await generateUniqueBillNumber();
    
    const bill = new Bill({
      billNumber,
      customer,
      items: processedItems,
      subtotal,
      tax,
      discount,
      discountPercentage,
      discountType,
      total,
      paymentMethod,
      notes
    });
    
    await bill.save();
    
    // Populate the saved bill
    const populatedBill = await Bill.findById(bill._id)
      .populate('customer')
      .populate('items.product', 'name sku unit costPrice mrp');
    
    res.status(201).json({
      success: true,
      message: 'Bill created successfully',
      bill: populatedBill
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update bill
const updateBill = async (req, res) => {
  try {
    const { paymentStatus, paymentMethod, notes, items, tax, discount, discountType, discountValue } = req.body;
    
    // Get the current bill to check if status is changing to cancelled
    const currentBill = await Bill.findById(req.params.id)
      .populate('items.product', 'name sku stock');
    if (!currentBill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // Check if items are being updated
    const isItemsUpdate = items && items.length > 0;
    
    if (isItemsUpdate) {
      // Handle items update with stock management
      const stockUpdates = [];
      
      // First, restore stock for all current items (if bill is not cancelled)
      if (currentBill.paymentStatus !== 'cancelled') {
        for (let currentItem of currentBill.items) {
          stockUpdates.push({
            updateOne: {
              filter: { _id: currentItem.product._id },
              update: { $inc: { stock: currentItem.quantity } }
            }
          });
        }
      }
      
      // Process new items and validate stock
      let subtotal = 0;
      const processedItems = [];
      
      for (let item of items) {
        const product = await Product.findById(item.product);
        if (!product) {
          return res.status(400).json({ message: `Product not found: ${item.product}` });
        }
        
        // Calculate required stock (current stock + what we're restoring - what we need)
        const currentItemInBill = currentBill.items.find(ci => ci.product._id.toString() === item.product);
        const restoredStock = currentItemInBill ? currentItemInBill.quantity : 0;
        const availableStock = product.stock + (currentBill.paymentStatus !== 'cancelled' ? restoredStock : 0);
        
        if (availableStock < item.quantity) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${product.name}. Available: ${availableStock}, Required: ${item.quantity}` 
          });
        }
        
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        processedItems.push({
          product: item.product,
          productName: product.name,
          quantity: item.quantity,
          price: item.price,
          mrp: item.mrp || product.mrp,
          discountPercentage: item.discountPercentage || 0,
          total: itemTotal
        });
        
        // Add stock deduction for new items (if bill is not cancelled)
        if (currentBill.paymentStatus !== 'cancelled') {
          stockUpdates.push({
            updateOne: {
              filter: { _id: item.product },
              update: { $inc: { stock: -item.quantity } }
            }
          });
        }
      }
      
      // Calculate new totals
      const discountAmount = discountType === 'percentage' 
        ? (subtotal * (discountValue || 0)) / 100 
        : (discountValue || 0);
      const total = subtotal + (tax || 0) - discountAmount;
      const discountPercentage = subtotal > 0 ? (discountAmount / subtotal) * 100 : 0;
      
      // Perform stock updates
      if (stockUpdates.length > 0) {
        await Product.bulkWrite(stockUpdates);
      }
      
      // Update bill with new items and totals
      const updatedBill = await Bill.findByIdAndUpdate(
        req.params.id,
        { 
          items: processedItems,
          subtotal,
          tax: tax || currentBill.tax,
          discount: discountAmount,
          discountPercentage,
          discountType: discountType || currentBill.discountType,
          total,
          paymentStatus: paymentStatus || currentBill.paymentStatus,
          paymentMethod: paymentMethod || currentBill.paymentMethod,
          notes: notes !== undefined ? notes : currentBill.notes
        },
        { new: true, runValidators: true }
      )
      .populate('customer')
      .populate('items.product', 'name sku unit costPrice mrp');

      return res.json({
        success: true,
        message: 'Bill items updated successfully',
        bill: updatedBill
      });
    }
    
    // Handle status-only updates (existing functionality)
    const isBeingCancelled = paymentStatus === 'cancelled' && currentBill.paymentStatus !== 'cancelled';
    
    // If bill is being cancelled, restore stock for all items
    if (isBeingCancelled) {
      const stockUpdates = currentBill.items.map(item => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { stock: item.quantity } }
        }
      }));
      
      if (stockUpdates.length > 0) {
        await Product.bulkWrite(stockUpdates);
      }
    }
    
    // Check if bill is being reactivated from cancelled status
    const isBeingReactivated = currentBill.paymentStatus === 'cancelled' && 
                               paymentStatus !== 'cancelled' && 
                               paymentStatus !== undefined;
    
    // If bill is being reactivated, deduct stock again
    if (isBeingReactivated) {
      const stockUpdates = [];
      
      // First check if enough stock is available for all items
      for (let item of currentBill.items) {
        const product = await Product.findById(item.product);
        if (!product) {
          return res.status(400).json({ 
            message: `Product not found: ${item.product}` 
          });
        }
        
        // Check if enough stock is available
        if (product.stock < item.quantity) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Required: ${item.quantity}` 
          });
        }
        
        stockUpdates.push({
          updateOne: {
            filter: { _id: item.product },
            update: { $inc: { stock: -item.quantity } }
          }
        });
      }
      
      // Perform bulk stock updates
      if (stockUpdates.length > 0) {
        await Product.bulkWrite(stockUpdates);
      }
    }
    
    const updatedBill = await Bill.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, paymentMethod, notes },
      { new: true, runValidators: true }
    )
    .populate('customer')
    .populate('items.product', 'name sku unit costPrice mrp');

    res.json({
      success: true,
      message: 'Bill updated successfully',
      bill: updatedBill
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete bill (soft delete - cancel)
const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    // Restore stock for all items (only if not already cancelled)
    if (bill.paymentStatus !== 'cancelled') {
      const stockUpdates = bill.items.map(item => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { stock: item.quantity } }
        }
      }));
      
      if (stockUpdates.length > 0) {
        await Product.bulkWrite(stockUpdates);
      }
    }
    
    // Update bill status to cancelled
    await Bill.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'cancelled' }
    );
    
    res.json({
      success: true,
      message: 'Bill cancelled successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Permanently delete bill (hard delete)
const permanentDeleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    
    // The pre-remove middleware will handle stock restoration automatically
    await Bill.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Bill permanently deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Export bills to Excel
const exportBills = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    let query = {};
    
    if (status) {
      query.paymentStatus = status;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }
    
    const bills = await Bill.find(query)
      .populate('customer', 'name phone email')
      .populate('items.product', 'name sku costPrice mrp')
      .sort({ createdAt: -1 });
    
    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(bills.map(bill => {
      // Calculate total cost price from bill items
      let totalCostPrice = 0;
      if (bill.items && bill.items.length > 0) {
        totalCostPrice = bill.items.reduce((sum, item) => {
          // Get cost price from product data
          const itemCostPrice = item.product?.costPrice || 0;
          return sum + (itemCostPrice * item.quantity);
        }, 0);
      }
      
      return {
        'Bill Number': bill.billNumber,
        'Customer Name': bill.customer.name,
        'Customer Phone': bill.customer.phone,
        'Date': moment(bill.createdAt).format('DD/MM/YYYY'),
        'Total Cost Price': totalCostPrice,
        'Subtotal': bill.subtotal,
        'Tax': bill.tax,
        'Discount': bill.discount,
        'Total Selling Price': bill.total,
        'Payment Status': bill.paymentStatus,
        'Payment Method': bill.paymentMethod,
        'Notes': bill.notes || ''
      };
    }));
    
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Bills');
    
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=bills.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
    const [
      totalBills,
      todayBills,
      totalRevenue,
      todayRevenue,
      pendingBills,
      lowStockProducts
    ] = await Promise.all([
      Bill.countDocuments(),
      Bill.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } }),
      Bill.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Bill.aggregate([
        { 
          $match: { 
            paymentStatus: 'paid',
            createdAt: { $gte: startOfDay, $lte: endOfDay }
          } 
        },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Bill.countDocuments({ paymentStatus: 'pending' }),
      Product.countDocuments({ stock: { $lt: 10 }, isActive: true })
    ]);
    
    res.json({
      success: true,
      stats: {
        totalBills,
        todayBills,
        totalRevenue: totalRevenue[0]?.total || 0,
        todayRevenue: todayRevenue[0]?.total || 0,
        pendingBills,
        lowStockProducts
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBills,
  getBill,
  createBill,
  updateBill,
  deleteBill,
  permanentDeleteBill,
  exportBills,
  getDashboardStats
};
