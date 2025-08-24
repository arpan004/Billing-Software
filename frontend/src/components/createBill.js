// Create Bill component
class CreateBill {
    constructor() {
        this.customers = [];
        this.products = [];
        this.selectedCustomer = null;
        this.billItems = [];
        this.productSearch = '';
    }

    async render() {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading create bill form...');

        try {
            await this.loadData();
            this.renderCreateBill(content);
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    async loadData() {
        try {
            const [customersResponse, productsResponse] = await Promise.all([
                api.getAllCustomers(),
                api.getAllProducts()
            ]);
            
            if (customersResponse.success) {
                this.customers = customersResponse.customers;
            }
            
            if (productsResponse.success) {
                this.products = productsResponse.products;
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }

    renderCreateBill(content) {
        content.innerHTML = `
            <div class="mb-8">
                <div class="flex justify-between items-center">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">Create New Bill</h1>
                        <p class="text-gray-600">Create a new bill for your customer</p>
                    </div>
                    <button onclick="app.showPage('billsPage')" class="btn btn-secondary">
                        <i class="fas fa-arrow-left mr-2"></i>Back to Bills
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Customer Selection -->
                <div class="lg:col-span-2">
                    <div class="bg-white rounded-lg shadow p-6 mb-6">
                        <h2 class="text-lg font-semibold mb-4">Customer Information</h2>
                        <div class="form-group">
                            <label class="form-label">Select Customer *</label>
                            <select id="customerSelect" class="form-input" onchange="createBill.selectCustomer(this.value)" required>
                                <option value="">Choose a customer...</option>
                                ${this.customers.map(customer => `
                                    <option value="${customer._id}">${customer.name} - ${customer.phone}</option>
                                `).join('')}
                            </select>
                        </div>
                        <div id="customerInfo" class="hidden mt-4 p-4 bg-gray-50 rounded-lg">
                            <!-- Customer info will be displayed here -->
                        </div>
                    </div>

                    <!-- Product Selection -->
                    <div class="bg-white rounded-lg shadow p-6 mb-6">
                        <h2 class="text-lg font-semibold mb-4">Add Products</h2>
                        <div class="flex gap-4 mb-4">
                            <div class="flex-1">
                                <input type="text" id="productSearch" placeholder="Search products..." 
                                    class="form-input" onkeyup="createBill.searchProducts(this.value)">
                            </div>
                        </div>
                        <div id="productsList" class="space-y-2 max-h-64 overflow-y-auto">
                            ${this.renderProductsList()}
                        </div>
                    </div>

                    <!-- Selected Items -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <h2 class="text-lg font-semibold mb-4">Bill Items</h2>
                        <div id="billItems">
                            ${this.renderBillItems()}
                        </div>
                    </div>
                </div>

                <!-- Bill Summary -->
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-lg shadow p-6 sticky top-6">
                        <h2 class="text-lg font-semibold mb-4">Bill Summary</h2>
                        
                        <form id="createBillForm">
                            <div class="space-y-4 mb-6">
                                <div class="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span id="subtotalAmount">${utils.formatCurrency(0)}</span>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Tax Amount</label>
                                    <input type="number" id="taxAmount" class="form-input" 
                                        step="0.01" min="0" value="0" onchange="createBill.updateSummary()">
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Discount Type</label>
                                    <select id="discountType" class="form-input" onchange="createBill.toggleDiscountType()">
                                        <option value="percentage">Percentage (%)</option>
                                        <option value="amount">Fixed Amount</option>
                                    </select>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label" id="discountLabel">Discount Percentage (%)</label>
                                    <input type="number" id="discountValue" class="form-input" 
                                        step="0.01" min="0" max="100" value="0" onchange="createBill.updateSummary()">
                                </div>
                                
                                <div class="flex justify-between text-lg font-bold border-t pt-2">
                                    <span>Total:</span>
                                    <span id="totalAmount">${utils.formatCurrency(0)}</span>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Payment Method</label>
                                <select id="paymentMethod" class="form-input">
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="upi">UPI</option>
                                    <option value="cheque">Cheque</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Notes</label>
                                <textarea id="billNotes" class="form-input" rows="3" 
                                    placeholder="Additional notes..."></textarea>
                            </div>
                            
                            <button type="submit" class="w-full btn btn-primary">
                                <i class="fas fa-save mr-2"></i>Create Bill
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        `;

        this.setupEventListeners();
        this.updateSummary();
    }

    renderProductsList() {
        const filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(this.productSearch.toLowerCase()) ||
            product.sku.toLowerCase().includes(this.productSearch.toLowerCase())
        );

        if (filteredProducts.length === 0) {
            return '<p class="text-gray-500 text-center">No products found</p>';
        }

        return filteredProducts.map(product => `
            <div class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div class="flex-1">
                    <div class="font-medium">${product.name}</div>
                    <div class="text-sm text-gray-500">
                        SKU: ${product.sku} | Stock: ${product.stock} ${product.unit} | MRP: ${utils.formatCurrency(product.mrp || product.price)}
                    </div>
                </div>
                <button onclick="createBill.addProduct('${product._id}')" 
                    class="btn btn-primary btn-sm" ${product.stock <= 0 ? 'disabled' : ''}>
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `).join('');
    }

    renderBillItems() {
        if (this.billItems.length === 0) {
            return '<p class="text-gray-500 text-center">No items added yet</p>';
        }

        return `
            <div class="overflow-x-auto">
                <table class="w-full border-collapse border border-gray-300">
                    <thead>
                        <tr class="bg-gray-100">
                            <th class="border border-gray-300 px-3 py-2 text-left">Product</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">MRP (₹)</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Selling Price (₹)</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Discount %</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Quantity</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Subtotal (₹)</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.billItems.map((item, index) => `
                            <tr>
                                <td class="border border-gray-300 px-3 py-2">
                                    <div class="font-medium">${item.productName}</div>
                                    <div class="text-sm text-gray-500">SKU: ${item.sku || 'N/A'}</div>
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    ${utils.formatCurrency(item.mrp)}
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    <input type="number" value="${item.price}" step="0.01" min="0" max="${item.mrp}"
                                        class="w-20 text-center border rounded px-2 py-1 text-sm"
                                        onchange="createBill.updateSellingPrice(${index}, this.value)">
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    <span class="text-sm font-medium text-green-600">${item.discountPercentage.toFixed(1)}%</span>
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    <div class="flex items-center justify-center gap-1">
                                        <button onclick="createBill.updateQuantity(${index}, ${item.quantity - 1})" 
                                            class="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                                            ${item.quantity <= 1 ? 'disabled' : ''}>
                                            <i class="fas fa-minus text-xs"></i>
                                        </button>
                                        <span class="w-8 text-center font-medium text-sm">${item.quantity}</span>
                                        <button onclick="createBill.updateQuantity(${index}, ${item.quantity + 1})" 
                                            class="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                                            ${item.quantity >= item.availableStock ? 'disabled' : ''}>
                                            <i class="fas fa-plus text-xs"></i>
                                        </button>
                                    </div>
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center font-medium">
                                    ${utils.formatCurrency(item.total)}
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    <button onclick="createBill.removeItem(${index})" 
                                        class="text-red-600 hover:text-red-800 px-2 py-1 rounded">
                                        <i class="fas fa-trash text-sm"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    setupEventListeners() {
        // Create bill form submission
        document.getElementById('createBillForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createBill();
        });
    }

    async selectCustomer(customerId) {
        if (!customerId) {
            this.selectedCustomer = null;
            document.getElementById('customerInfo').classList.add('hidden');
            return;
        }

        try {
            const response = await api.getCustomer(customerId);
            if (response.success) {
                this.selectedCustomer = response.customer;
                this.displayCustomerInfo();
            }
        } catch (error) {
            alert('Error loading customer: ' + error.message);
        }
    }

    displayCustomerInfo() {
        const customerInfo = document.getElementById('customerInfo');
        if (!this.selectedCustomer) return;

        customerInfo.innerHTML = `
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-sm text-gray-600">Name</p>
                    <p class="font-medium">${this.selectedCustomer.name}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-600">Phone</p>
                    <p class="font-medium">${this.selectedCustomer.phone}</p>
                </div>
                ${this.selectedCustomer.email ? `
                    <div>
                        <p class="text-sm text-gray-600">Email</p>
                        <p class="font-medium">${this.selectedCustomer.email}</p>
                    </div>
                ` : ''}
                ${this.selectedCustomer.gstin ? `
                    <div>
                        <p class="text-sm text-gray-600">GSTIN</p>
                        <p class="font-medium">${this.selectedCustomer.gstin}</p>
                    </div>
                ` : ''}
            </div>
        `;
        customerInfo.classList.remove('hidden');
    }

    searchProducts(searchTerm) {
        this.productSearch = searchTerm;
        document.getElementById('productsList').innerHTML = this.renderProductsList();
    }

    addProduct(productId) {
        const product = this.products.find(p => p._id === productId);
        if (!product) return;

        // Check if product already in bill
        const existingItemIndex = this.billItems.findIndex(item => item.productId === productId);
        
        if (existingItemIndex !== -1) {
            // Increase quantity if possible
            const currentItem = this.billItems[existingItemIndex];
            if (currentItem.quantity < currentItem.availableStock) {
                this.updateQuantity(existingItemIndex, currentItem.quantity + 1);
            } else {
                alert('Maximum available stock reached for this product');
            }
        } else {
            // Add new item
            if (product.stock > 0) {
                const mrp = product.mrp || product.price;
                const sellingPrice = mrp; // Default selling price is MRP
                const discountPercentage = 0; // No discount by default
                
                this.billItems.push({
                    productId: product._id,
                    productName: product.name,
                    sku: product.sku,
                    mrp: mrp,
                    price: sellingPrice,
                    discountPercentage: discountPercentage,
                    quantity: 1,
                    unit: product.unit,
                    availableStock: product.stock,
                    total: sellingPrice
                });
                this.updateBillItemsDisplay();
                this.updateSummary();
            } else {
                alert('Product is out of stock');
            }
        }
    }

    updateQuantity(index, newQuantity) {
        if (newQuantity < 1 || newQuantity > this.billItems[index].availableStock) return;
        
        this.billItems[index].quantity = newQuantity;
        this.billItems[index].total = this.billItems[index].price * newQuantity;
        
        this.updateBillItemsDisplay();
        this.updateSummary();
    }

    updateSellingPrice(index, newPrice) {
        const item = this.billItems[index];
        const price = parseFloat(newPrice) || 0;
        
        // Ensure selling price doesn't exceed MRP
        if (price > item.mrp) {
            alert('Selling price cannot exceed MRP');
            // Reset to MRP
            document.querySelector(`input[onchange="createBill.updateSellingPrice(${index}, this.value)"]`).value = item.mrp;
            return;
        }
        
        // Calculate discount percentage
        const discountPercentage = item.mrp > 0 ? ((item.mrp - price) / item.mrp) * 100 : 0;
        
        item.price = price;
        item.discountPercentage = discountPercentage;
        item.total = price * item.quantity;
        
        this.updateBillItemsDisplay();
        this.updateSummary();
    }

    toggleDiscountType() {
        const discountType = document.getElementById('discountType').value;
        const discountLabel = document.getElementById('discountLabel');
        const discountInput = document.getElementById('discountValue');
        
        if (discountType === 'percentage') {
            discountLabel.textContent = 'Discount Percentage (%)';
            discountInput.max = '100';
            discountInput.placeholder = 'Enter percentage';
        } else {
            discountLabel.textContent = 'Discount Amount (₹)';
            discountInput.removeAttribute('max');
            discountInput.placeholder = 'Enter amount';
        }
        
        // Reset discount value when switching types
        discountInput.value = '0';
        this.updateSummary();
    }

    removeItem(index) {
        this.billItems.splice(index, 1);
        this.updateBillItemsDisplay();
        this.updateSummary();
    }

    updateBillItemsDisplay() {
        document.getElementById('billItems').innerHTML = this.renderBillItems();
    }

    updateSummary() {
        const subtotal = this.billItems.reduce((sum, item) => sum + item.total, 0);
        const tax = parseFloat(document.getElementById('taxAmount')?.value || 0);
        
        // Handle discount based on type
        const discountType = document.getElementById('discountType')?.value || 'percentage';
        const discountValue = parseFloat(document.getElementById('discountValue')?.value || 0);
        
        let discount = 0;
        if (discountType === 'percentage') {
            discount = (subtotal * discountValue) / 100;
        } else {
            discount = discountValue;
        }
        
        const total = subtotal + tax - discount;

        document.getElementById('subtotalAmount').textContent = utils.formatCurrency(subtotal);
        document.getElementById('totalAmount').textContent = utils.formatCurrency(total);
    }

    async createBill() {
        if (!this.selectedCustomer) {
            alert('Please select a customer');
            return;
        }

        if (this.billItems.length === 0) {
            alert('Please add at least one product');
            return;
        }

        // Calculate discount based on type
        const discountType = document.getElementById('discountType').value;
        const discountValue = parseFloat(document.getElementById('discountValue').value) || 0;
        const subtotal = this.billItems.reduce((sum, item) => sum + item.total, 0);
        
        let discountAmount = 0;
        if (discountType === 'percentage') {
            discountAmount = (subtotal * discountValue) / 100;
        } else {
            discountAmount = discountValue;
        }

        const billData = {
            customer: this.selectedCustomer._id,
            items: this.billItems.map(item => ({
                product: item.productId,
                quantity: item.quantity,
                price: item.price,
                mrp: item.mrp,
                discountPercentage: item.discountPercentage
            })),
            tax: parseFloat(document.getElementById('taxAmount').value) || 0,
            discount: discountAmount,
            discountType: discountType,
            discountValue: discountValue,
            paymentMethod: document.getElementById('paymentMethod').value,
            notes: document.getElementById('billNotes').value.trim()
        };

        try {
            const response = await api.createBill(billData);
            
            if (response.success) {
                const bill = response.bill;
                
                // Show success alert
                alert(`✅ Bill ${bill.billNumber} created successfully!`);
                
                // Reset form
                this.resetForm();
            } else {
                alert(`❌ Failed to create bill: ${response.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error in createBill:', error);
            alert(`❌ Error creating bill: ${error.message}`);
        }
    }

    resetForm() {
        // Reset all form fields
        this.selectedCustomer = null;
        this.billItems = [];
        this.productSearch = '';
        
        // Reset form elements
        document.getElementById('customerSelect').value = '';
        document.getElementById('customerInfo').classList.add('hidden');
        document.getElementById('taxAmount').value = '0';
        document.getElementById('discountType').value = 'percentage';
        document.getElementById('discountValue').value = '0';
        document.getElementById('discountLabel').textContent = 'Discount Percentage (%)';
        document.getElementById('paymentMethod').value = 'cash';
        document.getElementById('billNotes').value = '';
        document.getElementById('productSearch').value = '';
        
        // Update displays
        this.updateBillItemsDisplay();
        this.updateSummary();
        document.getElementById('productsList').innerHTML = this.renderProductsList();
    }
}

// Create global createBill instance
window.createBill = new CreateBill();
