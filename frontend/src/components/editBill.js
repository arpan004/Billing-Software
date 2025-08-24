// Edit Bill component
class EditBill {
    constructor() {
        this.customers = [];
        this.products = [];
        this.currentBill = null;
        this.billItems = [];
        this.productSearch = '';
    }

    async render(billId) {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading bill for editing...');

        try {
            await this.loadData(billId);
            this.renderEditBill(content);
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    async loadData(billId) {
        try {
            const [billResponse, customersResponse, productsResponse] = await Promise.all([
                api.getBill(billId),
                api.getAllCustomers(),
                api.getAllProducts()
            ]);
            
            if (billResponse.success) {
                this.currentBill = billResponse.bill;
                // Convert bill items to editable format
                this.billItems = this.currentBill.items.map(item => ({
                    productId: item.product._id,
                    productName: item.product.name,
                    sku: item.product.sku,
                    mrp: item.mrp || item.product.mrp,
                    price: item.price,
                    discountPercentage: item.discountPercentage || 0,
                    quantity: item.quantity,
                    unit: item.product.unit,
                    availableStock: item.product.stock + item.quantity, // Current stock + what's in this bill
                    total: item.total
                }));
            } else {
                throw new Error('Bill not found');
            }
            
            if (customersResponse.success) {
                this.customers = customersResponse.customers;
            }
            
            if (productsResponse.success) {
                this.products = productsResponse.products;
            }
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    renderEditBill(content) {
        const bill = this.currentBill;
        
        content.innerHTML = `
            <div class="mb-8">
                <div class="flex justify-between items-center">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">Edit Bill - ${bill.billNumber}</h1>
                        <p class="text-gray-600">Modify bill items and details</p>
                    </div>
                    <div class="flex gap-3">
                        <button onclick="app.showPage('billsPage')" class="btn btn-secondary">
                            <i class="fas fa-arrow-left mr-2"></i>Back to Bills
                        </button>
                        <button onclick="editBill.viewOriginalBill()" class="btn btn-outline">
                            <i class="fas fa-eye mr-2"></i>View Original
                        </button>
                    </div>
                </div>
            </div>

            ${bill.paymentStatus === 'cancelled' ? `
                <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                    <div class="flex">
                        <div class="flex-shrink-0">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm">
                                This bill is cancelled. You can edit items, but stock won't be affected until you reactivate the bill.
                            </p>
                        </div>
                    </div>
                </div>
            ` : ''}

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Bill Items & Product Selection -->
                <div class="lg:col-span-2">
                    <!-- Current Bill Items -->
                    <div class="bg-white rounded-lg shadow p-6 mb-6">
                        <h2 class="text-lg font-semibold mb-4">Current Bill Items</h2>
                        <div id="billItems">
                            ${this.renderBillItems()}
                        </div>
                    </div>

                    <!-- Add More Products -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <h2 class="text-lg font-semibold mb-4">Add More Products</h2>
                        <div class="flex gap-4 mb-4">
                            <div class="flex-1">
                                <input type="text" id="productSearch" placeholder="Search products..." 
                                    class="form-input" onkeyup="editBill.searchProducts(this.value)">
                            </div>
                        </div>
                        <div id="productsList" class="space-y-2 max-h-64 overflow-y-auto">
                            ${this.renderProductsList()}
                        </div>
                    </div>
                </div>

                <!-- Bill Summary & Actions -->
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-lg shadow p-6 sticky top-6">
                        <h2 class="text-lg font-semibold mb-4">Bill Summary</h2>
                        
                        <form id="editBillForm">
                            <input type="hidden" id="billId" value="${bill._id}">
                            
                            <!-- Customer Info (Read-only) -->
                            <div class="form-group">
                                <label class="form-label">Customer</label>
                                <div class="p-3 bg-gray-50 rounded-lg">
                                    <p class="font-medium">${bill.customer.name}</p>
                                    <p class="text-sm text-gray-600">${bill.customer.phone}</p>
                                </div>
                            </div>
                            
                            <div class="space-y-4 mb-6">
                                <div class="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span id="subtotalAmount">${utils.formatCurrency(bill.subtotal)}</span>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Tax Amount</label>
                                    <input type="number" id="taxAmount" class="form-input" 
                                        step="0.01" min="0" value="${bill.tax || 0}" onchange="editBill.updateSummary()">
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label">Discount Type</label>
                                    <select id="discountType" class="form-input" onchange="editBill.toggleDiscountType()">
                                        <option value="percentage" ${bill.discountType === 'percentage' ? 'selected' : ''}>Percentage (%)</option>
                                        <option value="amount" ${bill.discountType === 'amount' ? 'selected' : ''}>Fixed Amount</option>
                                    </select>
                                </div>
                                
                                <div class="form-group">
                                    <label class="form-label" id="discountLabel">
                                        ${bill.discountType === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
                                    </label>
                                    <input type="number" id="discountValue" class="form-input" 
                                        step="0.01" min="0" value="${bill.discountType === 'percentage' ? bill.discountPercentage || 0 : bill.discount || 0}" 
                                        onchange="editBill.updateSummary()">
                                </div>
                                
                                <div class="flex justify-between text-lg font-bold border-t pt-2">
                                    <span>Total:</span>
                                    <span id="totalAmount">${utils.formatCurrency(bill.total)}</span>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Payment Status</label>
                                <select id="paymentStatus" class="form-input">
                                    <option value="pending" ${bill.paymentStatus === 'pending' ? 'selected' : ''}>Pending</option>
                                    <option value="paid" ${bill.paymentStatus === 'paid' ? 'selected' : ''}>Paid</option>
                                    <option value="partial" ${bill.paymentStatus === 'partial' ? 'selected' : ''}>Partial</option>
                                    <option value="cancelled" ${bill.paymentStatus === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Payment Method</label>
                                <select id="paymentMethod" class="form-input">
                                    <option value="cash" ${bill.paymentMethod === 'cash' ? 'selected' : ''}>Cash</option>
                                    <option value="card" ${bill.paymentMethod === 'card' ? 'selected' : ''}>Card</option>
                                    <option value="upi" ${bill.paymentMethod === 'upi' ? 'selected' : ''}>UPI</option>
                                    <option value="cheque" ${bill.paymentMethod === 'cheque' ? 'selected' : ''}>Cheque</option>
                                    <option value="bank_transfer" ${bill.paymentMethod === 'bank_transfer' ? 'selected' : ''}>Bank Transfer</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Notes</label>
                                <textarea id="billNotes" class="form-input" rows="3" 
                                    placeholder="Additional notes...">${bill.notes || ''}</textarea>
                            </div>
                            
                            <div class="space-y-3">
                                <button type="submit" class="w-full btn btn-primary">
                                    <i class="fas fa-save mr-2"></i>Update Bill
                                </button>
                                <button type="button" onclick="editBill.resetChanges()" class="w-full btn btn-secondary">
                                    <i class="fas fa-undo mr-2"></i>Reset Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        this.setupEventListeners();
        this.updateSummary();
        
        // Initialize products list after DOM is ready
        setTimeout(() => {
            const productsListElement = document.getElementById('productsList');
            if (productsListElement) {
                productsListElement.innerHTML = this.renderProductsList();
            }
        }, 100);
    }

    renderBillItems() {
        if (this.billItems.length === 0) {
            return '<p class="text-gray-500 text-center">No items in this bill</p>';
        }

        return `
            <div class="overflow-x-auto">
                <table class="w-full border-collapse border border-gray-300">
                    <thead>
                        <tr class="bg-gray-100">
                            <th class="border border-gray-300 px-3 py-2 text-left">Product</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">MRP (₹)</th>
                            <th class="border border-gray-300 px-3 py-2 text-center">Selling Price (₹)</th>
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
                                        onchange="editBill.updateSellingPrice(${index}, this.value)">
                                </td>
                                <td class="border border-gray-300 px-3 py-2 text-center">
                                    <div class="flex items-center justify-center gap-1">
                                        <button onclick="editBill.updateQuantity(${index}, ${item.quantity - 1})" 
                                            class="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                                            ${item.quantity <= 1 ? 'disabled' : ''}>
                                            <i class="fas fa-minus text-xs"></i>
                                        </button>
                                        <span class="w-8 text-center font-medium text-sm">${item.quantity}</span>
                                        <button onclick="editBill.updateQuantity(${index}, ${item.quantity + 1})" 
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
                                    <button onclick="editBill.removeItem(${index})" 
                                        class="text-red-600 hover:text-red-800 px-2 py-1 rounded" title="Remove item">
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

    renderProductsList() {
        const filteredProducts = this.products.filter(product => {
            const searchLower = this.productSearch.toLowerCase();
            // Check if isActive is true or undefined (for backward compatibility)
            const isProductActive = product.isActive !== false;
            return isProductActive && 
                   (product.name.toLowerCase().includes(searchLower) ||
                    (product.sku && product.sku.toLowerCase().includes(searchLower)));
        });

        if (filteredProducts.length === 0) {
            return '<p class="text-gray-500 text-center py-4">No products found</p>';
        }

        return filteredProducts.map(product => `
            <div class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div class="flex-1">
                    <h4 class="font-medium">${product.name}</h4>
                    <p class="text-sm text-gray-600">SKU: ${product.sku || 'N/A'} | Stock: ${product.stock} | MRP: ${utils.formatCurrency(product.mrp)}</p>
                </div>
                <button onclick="editBill.addProduct('${product._id}')" 
                    class="btn btn-primary btn-sm" ${product.stock <= 0 ? 'disabled' : ''}>
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `).join('');
    }

    setupEventListeners() {
        // Edit bill form submission
        document.getElementById('editBillForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateBill();
        });
    }

    searchProducts(searchTerm) {
        this.productSearch = searchTerm;
        const productsListElement = document.getElementById('productsList');
        if (productsListElement) {
            productsListElement.innerHTML = this.renderProductsList();
        }
    }

    addProduct(productId) {
        const product = this.products.find(p => p._id === productId);
        if (!product) {
            return;
        }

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
            document.querySelector(`input[onchange="editBill.updateSellingPrice(${index}, this.value)"]`).value = item.mrp;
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

    removeItem(index) {
        if (utils.confirm('Are you sure you want to remove this item from the bill?')) {
            this.billItems.splice(index, 1);
            this.updateBillItemsDisplay();
            this.updateSummary();
        }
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

    async updateBill() {
        if (this.billItems.length === 0) {
            alert('Bill must have at least one item');
            return;
        }

        // Calculate discount based on type
        const discountType = document.getElementById('discountType').value;
        const discountValue = parseFloat(document.getElementById('discountValue').value) || 0;
        
        const billData = {
            items: this.billItems.map(item => ({
                product: item.productId,
                quantity: item.quantity,
                price: item.price,
                mrp: item.mrp,
                discountPercentage: item.discountPercentage
            })),
            tax: parseFloat(document.getElementById('taxAmount').value) || 0,
            discountType: discountType,
            discountValue: discountValue,
            paymentStatus: document.getElementById('paymentStatus').value,
            paymentMethod: document.getElementById('paymentMethod').value,
            notes: document.getElementById('billNotes').value.trim()
        };

        try {
            const billId = document.getElementById('billId').value;
            const response = await api.updateBill(billId, billData);
            
            if (response.success) {
                alert(`✅ Bill ${response.bill.billNumber} updated successfully!`);
                app.showPage('billsPage');
            } else {
                alert(`❌ Failed to update bill: ${response.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error in updateBill:', error);
            alert(`❌ Error updating bill: ${error.message}`);
        }
    }

    async resetChanges() {
        if (utils.confirm('Are you sure you want to reset all changes? This will reload the original bill data.')) {
            const billId = this.currentBill._id;
            await this.render(billId);
        }
    }

    viewOriginalBill() {
        // Navigate back to bills page and show the bill details
        app.showPage('billsPage');
        // Small delay to ensure bills page is loaded
        setTimeout(() => {
            if (window.bills) {
                bills.viewBill(this.currentBill._id);
            }
        }, 500);
    }
}

// Create global instance
const editBill = new EditBill();
