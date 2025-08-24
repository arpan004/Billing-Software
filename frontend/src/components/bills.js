// Bills component
class Bills {
    constructor() {
        this.bills = [];
        this.currentPage = 1;
        this.totalPages = 1;
        this.searchTimeout = null;
    }

    async render() {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading bills...');

        try {
            await this.loadBills();
            this.renderBills(content);
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    async loadBills(params = {}) {
        try {
            const response = await api.getBills({
                page: this.currentPage,
                limit: 10,
                ...params
            });
            
            if (response.success) {
                this.bills = response.bills;
                this.currentPage = response.pagination.current;
                this.totalPages = response.pagination.pages;
                this.updateBillTable();
            }
        } catch (error) {
            console.error('Error loading bills:', error);
        }
    }

    renderBills(content) {
        content.innerHTML = `
            <div class="mb-8">
                <div class="flex justify-between items-center">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">Bills</h1>
                        <p class="text-gray-600">Manage your billing records</p>
                    </div>
                    <button onclick="app.showPage('createBillPage')" class="btn btn-primary">
                        <i class="fas fa-plus mr-2"></i>Create New Bill
                    </button>
                </div>
            </div>

            <!-- Search and Filter Bar -->
            <div class="search-filter-bar">
                <div class="flex flex-wrap gap-4 items-center">
                    <div class="flex-1 min-w-64">
                        <input type="text" id="billSearch" placeholder="Search bills..." 
                            class="form-input" onkeyup="bills.handleSearch(this.value)">
                    </div>
                    <div>
                        <select id="statusFilter" class="form-input" onchange="bills.handleFilter()">
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="partial">Partial</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div>
                        <input type="date" id="startDate" class="form-input" onchange="bills.handleFilter()">
                    </div>
                    <div>
                        <input type="date" id="endDate" class="form-input" onchange="bills.handleFilter()">
                    </div>
                    <div>
                        <button onclick="bills.exportBills()" class="btn btn-secondary">
                            <i class="fas fa-download mr-2"></i>Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- Bills Table -->
            <div class="bg-white rounded-lg shadow">
                <div class="table-container">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bill Number</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost Price</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Selling</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="billsTableBody" class="bg-white divide-y divide-gray-200">
                            <!-- Bills will be loaded here -->
                        </tbody>
                    </table>
                </div>
                
                <!-- Pagination -->
                <div class="pagination" id="billsPagination">
                    <!-- Pagination will be loaded here -->
                </div>
            </div>

            <!-- View Bill Modal -->
            <div id="viewBillModal" class="modal">
                <div class="modal-content" style="max-width: 800px;">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold">Bill Details</h2>
                        <button onclick="bills.closeViewModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <div id="billDetailsContent">
                        <!-- Bill details will be loaded here -->
                    </div>
                </div>
            </div>

            <!-- Update Bill Status Modal -->
            <div id="updateBillModal" class="modal">
                <div class="modal-content">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold">Update Bill Status</h2>
                        <button onclick="bills.closeUpdateModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <form id="updateBillForm">
                        <input type="hidden" id="updateBillId">
                        
                        <div class="form-group">
                            <label class="form-label">Payment Status *</label>
                            <select id="updatePaymentStatus" class="form-input" required>
                                <option value="pending">Pending</option>
                                <option value="paid">Paid</option>
                                <option value="partial">Partial</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Payment Method</label>
                            <select id="updatePaymentMethod" class="form-input">
                                <option value="cash">Cash</option>
                                <option value="card">Card</option>
                                <option value="upi">UPI</option>
                                <option value="cheque">Cheque</option>
                                <option value="bank_transfer">Bank Transfer</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Notes</label>
                            <textarea id="updateNotes" class="form-input" rows="3" placeholder="Add any notes..."></textarea>
                        </div>
                        
                        <div class="flex gap-3 justify-end">
                            <button type="button" onclick="bills.closeUpdateModal()" class="btn btn-secondary">Cancel</button>
                            <button type="submit" class="btn btn-primary">Update Bill</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Print Bill Modal -->
            <div id="printBillModal" class="modal">
                <div class="modal-content" style="max-width: 900px; max-height: 90vh; overflow-y: auto;">
                    <div class="print-actions" style="display: flex; gap: 10px; margin-bottom: 20px; justify-content: flex-end;">
                        <button onclick="bills.printBillContent()" class="btn btn-primary">
                            <i class="fas fa-print mr-2"></i>Print Bill
                        </button>
                        <button onclick="bills.closePrintModal()" class="btn btn-secondary">
                            <i class="fas fa-times mr-2"></i>Close
                        </button>
                    </div>
                    <div id="printBillContent" class="bill-print-content">
                        <!-- Bill content for printing will be loaded here -->
                    </div>
                </div>
            </div>
        `;

        this.updateBillTable();
        this.setupEventListeners();
    }

    updateBillTable() {
        const tbody = document.getElementById('billsTableBody');
        if (!tbody) return;

        if (this.bills.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-4 text-center text-gray-500">
                        No bills found
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = this.bills.map(bill => {
                // Calculate total cost price from bill items
                let totalCostPrice = 0;
                if (bill.items && bill.items.length > 0) {
                    totalCostPrice = bill.items.reduce((sum, item) => {
                        // Get cost price from product data
                        const itemCostPrice = item.product?.costPrice || 0;
                        return sum + (itemCostPrice * item.quantity);
                    }, 0);
                }
                
                return `
                <tr data-bill-id="${bill._id}" data-payment-status="${bill.paymentStatus}">
                    <td class="px-6 py-4">
                        <div class="font-medium text-gray-900">${bill.billNumber}</div>
                    </td>
                    <td class="px-6 py-4">
                        <div class="text-sm text-gray-900">${bill.customer.name}</div>
                        <div class="text-sm text-gray-500">${bill.customer.phone}</div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-900">${utils.formatDate(bill.createdAt)}</td>
                    <td class="px-6 py-4 text-sm text-gray-900 font-medium">${utils.formatCurrency(totalCostPrice)}</td>
                    <td class="px-6 py-4 text-sm text-gray-900 font-medium">${utils.formatCurrency(bill.total)}</td>
                    <td class="px-6 py-4">
                        <span class="status-badge status-${bill.paymentStatus}">
                            ${bill.paymentStatus}
                        </span>
                    </td>
                    <td class="px-6 py-4 text-right text-sm font-medium space-x-2">
                        <button onclick="bills.printBill('${bill._id}')" class="text-purple-600 hover:text-purple-900" title="Print Bill">
                            <i class="fas fa-print"></i>
                        </button>
                        <button onclick="bills.viewBill('${bill._id}')" class="text-blue-600 hover:text-blue-900" title="View Bill">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button onclick="bills.editBillItems('${bill._id}')" class="text-orange-600 hover:text-orange-900" title="Edit Bill Items">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="bills.showUpdateModal('${bill._id}')" class="text-green-600 hover:text-green-900" title="Update Status">
                            <i class="fas fa-cog"></i>
                        </button>
                        ${bill.paymentStatus !== 'cancelled' ? `
                            <button onclick="bills.cancelBill('${bill._id}')" class="text-red-600 hover:text-red-900" title="Cancel Bill">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </td>
                </tr>
                `;
            }).join('');
        }

        this.updatePagination();
    }

    updatePagination() {
        const pagination = document.getElementById('billsPagination');
        if (!pagination) return;

        const prevDisabled = this.currentPage <= 1;
        const nextDisabled = this.currentPage >= this.totalPages;

        pagination.innerHTML = `
            <button onclick="bills.changePage(${this.currentPage - 1})" ${prevDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
            <span class="px-4 py-2">Page ${this.currentPage} of ${this.totalPages}</span>
            <button onclick="bills.changePage(${this.currentPage + 1})" ${nextDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
    }

    setupEventListeners() {
        // Update bill form submission
        document.getElementById('updateBillForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateBill();
        });
    }

    handleSearch = utils.debounce((searchTerm) => {
        this.currentPage = 1;
        this.loadBills({ search: searchTerm });
    }, 300);

    handleFilter() {
        const status = document.getElementById('statusFilter').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        this.currentPage = 1;
        this.loadBills({ status, startDate, endDate });
    }

    changePage(page) {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadBills();
        }
    }

    async viewBill(id) {
        try {
            const response = await api.getBill(id);
            if (response.success) {
                const bill = response.bill;
                
                const content = document.getElementById('billDetailsContent');
                content.innerHTML = `
                    <div class="space-y-6">
                        <!-- Bill Header -->
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <div class="flex justify-between items-start">
                                <div>
                                    <h3 class="text-lg font-bold">${bill.billNumber}</h3>
                                    <p class="text-gray-600">Date: ${utils.formatDate(bill.createdAt)}</p>
                                </div>
                                <div class="text-right">
                                    <span class="status-badge status-${bill.paymentStatus}">${bill.paymentStatus}</span>
                                    <p class="text-sm text-gray-600 mt-1">Payment: ${bill.paymentMethod}</p>
                                </div>
                            </div>
                        </div>

                        <!-- Customer Info -->
                        <div>
                            <h4 class="font-semibold mb-2">Customer Information</h4>
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <p><strong>Name:</strong> ${bill.customer.name}</p>
                                <p><strong>Phone:</strong> ${bill.customer.phone}</p>
                                ${bill.customer.email ? `<p><strong>Email:</strong> ${bill.customer.email}</p>` : ''}
                                ${bill.customer.gstin ? `<p><strong>GSTIN:</strong> ${bill.customer.gstin}</p>` : ''}
                            </div>
                        </div>

                        <!-- Items -->
                        <div>
                            <h4 class="font-semibold mb-2">Items</h4>
                            <div class="border rounded-lg overflow-hidden">
                                <table class="w-full">
                                    <thead class="bg-gray-50">
                                        <tr>
                                            <th class="px-4 py-2 text-left">Product</th>
                                            <th class="px-4 py-2 text-right">Qty</th>
                                            <th class="px-4 py-2 text-right">Price</th>
                                            <th class="px-4 py-2 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${bill.items.map(item => `
                                            <tr class="border-t">
                                                <td class="px-4 py-2">${item.productName}</td>
                                                <td class="px-4 py-2 text-right">${item.quantity}</td>
                                                <td class="px-4 py-2 text-right">${utils.formatCurrency(item.price)}</td>
                                                <td class="px-4 py-2 text-right">${utils.formatCurrency(item.total)}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Bill Summary -->
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <div class="space-y-2">
                                <div class="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span>${utils.formatCurrency(bill.subtotal)}</span>
                                </div>
                                ${bill.tax > 0 ? `
                                    <div class="flex justify-between">
                                        <span>Tax:</span>
                                        <span>${utils.formatCurrency(bill.tax)}</span>
                                    </div>
                                ` : ''}
                                ${bill.discount > 0 ? `
                                    <div class="flex justify-between">
                                        <span>Discount:</span>
                                        <span>-${utils.formatCurrency(bill.discount)}</span>
                                    </div>
                                ` : ''}
                                <div class="flex justify-between font-bold text-lg border-t pt-2">
                                    <span>Total:</span>
                                    <span>${utils.formatCurrency(bill.total)}</span>
                                </div>
                            </div>
                        </div>

                        ${bill.notes ? `
                            <div>
                                <h4 class="font-semibold mb-2">Notes</h4>
                                <div class="bg-gray-50 p-4 rounded-lg">
                                    <p>${bill.notes}</p>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `;
                
                document.getElementById('viewBillModal').classList.add('show');
            }
        } catch (error) {
            alert('❌ Error loading bill: ' + error.message);
        }
    }

    async showUpdateModal(id) {
        try {
            const response = await api.getBill(id);
            if (response.success) {
                const bill = response.bill;
                
                document.getElementById('updateBillId').value = bill._id;
                document.getElementById('updatePaymentStatus').value = bill.paymentStatus;
                document.getElementById('updatePaymentMethod').value = bill.paymentMethod;
                document.getElementById('updateNotes').value = bill.notes || '';
                
                document.getElementById('updateBillModal').classList.add('show');
            }
        } catch (error) {
            alert('❌ Error loading bill: ' + error.message);
        }
    }

    async updateBill() {
        const billData = {
            paymentStatus: document.getElementById('updatePaymentStatus').value,
            paymentMethod: document.getElementById('updatePaymentMethod').value,
            notes: document.getElementById('updateNotes').value.trim()
        };

        const billId = document.getElementById('updateBillId').value;
        
        // Get current bill status to check if we're changing to/from cancelled
        const currentBill = document.querySelector(`[data-bill-id="${billId}"]`);
        const currentStatus = currentBill ? currentBill.dataset.paymentStatus : null;
        
        // Show appropriate confirmation for status changes affecting stock
        if (currentStatus !== 'cancelled' && billData.paymentStatus === 'cancelled') {
            if (!utils.confirm('Are you sure you want to cancel this bill? This will restore the stock for all items in this bill.')) {
                return;
            }
        } else if (currentStatus === 'cancelled' && billData.paymentStatus !== 'cancelled') {
            if (!utils.confirm('Are you sure you want to reactivate this cancelled bill? This will deduct the stock again for all items.')) {
                return;
            }
        }

        try {
            const response = await api.updateBill(billId, billData);
            if (response.success) {
                this.closeUpdateModal();
                await this.loadBills();
                
                // Show appropriate success message
                if (currentStatus !== 'cancelled' && billData.paymentStatus === 'cancelled') {
                    alert('✅ Bill cancelled successfully! Stock has been restored.');
                } else if (currentStatus === 'cancelled' && billData.paymentStatus !== 'cancelled') {
                    alert('✅ Bill reactivated successfully! Stock has been deducted.');
                } else {
                    alert('✅ Bill updated successfully!');
                }
            }
        } catch (error) {
            alert('❌ Error updating bill: ' + error.message);
        }
    }

    async cancelBill(id) {
        if (utils.confirm('Are you sure you want to cancel this bill? This will restore the stock for all items.')) {
            try {
                const response = await api.deleteBill(id);
                if (response.success) {
                    await this.loadBills();
                    alert('✅ Bill cancelled successfully!');
                }
            } catch (error) {
                alert('❌ Error cancelling bill: ' + error.message);
            }
        }
    }

    async exportBills() {
        try {
            const status = document.getElementById('statusFilter').value;
            const startDate = document.getElementById('startDate').value;
            const endDate = document.getElementById('endDate').value;
            
            const blob = await api.exportBills({ status, startDate, endDate });
            utils.downloadFile(blob, 'bills.xlsx');
        } catch (error) {
            alert('❌ Error exporting bills: ' + error.message);
        }
    }

    closeViewModal() {
        document.getElementById('viewBillModal').classList.remove('show');
    }

    closeUpdateModal() {
        document.getElementById('updateBillModal').classList.remove('show');
    }

    async printBill(billId) {
        try {
            const response = await api.getBill(billId);
            if (response.success) {
                const bill = response.bill;
                this.renderPrintContent(bill);
                document.getElementById('printBillModal').classList.add('show');
            }
        } catch (error) {
            alert('❌ Error loading bill for printing: ' + error.message);
        }
    }

    renderPrintContent(bill) {
        const printContent = document.getElementById('printBillContent');
        printContent.innerHTML = `
            <!-- Company Header -->
            <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #2c3e50; padding-bottom: 15px; margin-top: 0; padding-top: 0;">
                <h1 style="font-size: 28px; color: #2c3e50; margin: 0; margin-top: 0; padding-top: 0; font-weight: bold;">V R Enterprises</h1>
                <p style="margin: 5px 0; font-size: 14px; color: #666;">R N Sahaspur Near Rani Pritam School Bilari Moradabad</p>
                <p style="margin: 5px 0; font-size: 14px; color: #666;">Phone: +91 9876543210 | Email: info@vrenterprises.com</p>
                <p style="margin: 5px 0; font-size: 14px; color: #666;">GST No: 27XXXXX1234X1ZX</p>
            </div>

            <!-- Bill Details -->
            <div style="display: flex; justify-content: space-between; margin: 20px 0;">
                <div>
                    <h2 style="color: #e74c3c; font-size: 24px; margin: 0 0 10px 0;">INVOICE</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Bill No:</strong> ${bill.billNumber}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Date:</strong> ${new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Time:</strong> ${new Date(bill.createdAt).toLocaleTimeString('en-IN')}</p>
                </div>
                <div style="text-align: right;">
                    <h3 style="color: #2c3e50; margin: 0 0 10px 0; font-size: 16px;">Bill To:</h3>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>${bill.customer.name}</strong></p>
                    <p style="margin: 5px 0; font-size: 14px;">Phone: ${bill.customer.phone}</p>
                    ${bill.customer.email ? `<p style="margin: 5px 0; font-size: 14px;">Email: ${bill.customer.email}</p>` : ''}
                    ${bill.customer.address ? `<p style="margin: 5px 0; font-size: 14px;">Address: ${bill.customer.address}</p>` : ''}
                </div>
            </div>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 15px 0;">

            <!-- Items Table -->
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: left; background-color: #f8f9fa; font-weight: bold; color: #2c3e50;">S.No</th>
                        <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: left; background-color: #f8f9fa; font-weight: bold; color: #2c3e50;">Item Description</th>
                        <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; background-color: #f8f9fa; font-weight: bold; color: #2c3e50;">Qty</th>
                        <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; background-color: #f8f9fa; font-weight: bold; color: #2c3e50;">Rate</th>
                        <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; background-color: #f8f9fa; font-weight: bold; color: #2c3e50;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${bill.items.map((item, index) => `
                        <tr>
                            <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: left;">${index + 1}</td>
                            <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: left;">${item.productName || item.product.name}</td>
                            <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right;">${item.quantity}</td>
                            <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right;">₹${item.price.toFixed(2)}</td>
                            <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right;">₹${item.total.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 15px 0;">

            <!-- Bill Summary -->
            <div style="margin: 20px 0; display: flex; flex-direction: column; align-items: flex-end;">
                <div style="display: flex; justify-content: space-between; width: 300px; padding: 8px 0; border-bottom: 1px solid #eee;">
                    <span>Subtotal:</span>
                    <span>₹${bill.subtotal.toFixed(2)}</span>
                </div>
                ${bill.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; width: 300px; padding: 8px 0; border-bottom: 1px solid #eee;">
                        <span>Discount${bill.discountPercentage ? ` (${bill.discountPercentage.toFixed(1)}%)` : bill.subtotal > 0 ? ` (${((bill.discount / bill.subtotal) * 100).toFixed(1)}%)` : ''}:</span>
                        <span>- ₹${bill.discount.toFixed(2)}</span>
                    </div>
                ` : ''}
                ${bill.tax > 0 ? `
                    <div style="display: flex; justify-content: space-between; width: 300px; padding: 8px 0; border-bottom: 1px solid #eee;">
                        <span>Tax:</span>
                        <span>₹${bill.tax.toFixed(2)}</span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; width: 300px; padding: 8px 0; border-top: 2px solid #2c3e50; border-bottom: 2px solid #2c3e50; font-size: 18px; color: #2c3e50;">
                    <span><strong>Total Amount:</strong></span>
                    <span><strong>₹${bill.total.toFixed(2)}</strong></span>
                </div>
            </div>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 15px 0;">

            <!-- Payment Info -->
            <div style="margin: 20px 0;">
                <p style="margin: 8px 0; font-size: 14px;"><strong>Payment Method:</strong> ${bill.paymentMethod.toUpperCase()}</p>
                <p style="margin: 8px 0; font-size: 14px;"><strong>Payment Status:</strong> ${bill.paymentStatus.toUpperCase()}</p>
                ${bill.notes ? `<p style="margin: 8px 0; font-size: 14px;"><strong>Notes:</strong> ${bill.notes}</p>` : ''}
            </div>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 15px 0;">

            <!-- Signature Section -->
            <div style="margin: 30px 0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 30px; gap: 50px;">
                    <div style="text-align: center; flex: 1; min-height: 80px;">
                        <div style="border-bottom: 2px solid #000; width: 200px; margin: 0 auto 10px; height: 60px; position: relative;"></div>
                        <p style="font-weight: bold; margin: 5px 0 2px; color: #333; font-size: 14px;">Authorized Signatory</p>
                        <p style="font-size: 12px; color: #666; margin: 0; font-style: italic;">(VR Enterprises)</p>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
                <p style="margin: 8px 0; font-size: 14px; color: #666;">Thank you for your business!</p>
                <p style="margin: 8px 0; font-size: 14px; color: #666;">For any queries, contact us at +91 9876543210</p>
                <p style="font-size: 12px; color: #999; margin-top: 20px;">
                    Generated on: ${new Date().toLocaleString('en-IN')}
                </p>
            </div>
        `;
    }

    printBillContent() {
        const printContent = document.getElementById('printBillContent');
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Print Bill</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            margin: 20px; 
                            line-height: 1.4;
                            padding-top: 0;
                        }
                        h1 {
                            margin-top: 0 !important;
                            padding-top: 0 !important;
                        }
                        @media print { 
                            body { margin: 0; padding: 15mm; padding-top: 10mm; }
                            h1 {
                                margin-top: 0 !important;
                                padding-top: 0 !important;
                            }
                            .signature-section { page-break-inside: avoid; }
                            .signature-line { 
                                border-bottom: 2px solid #000 !important; 
                                -webkit-print-color-adjust: exact; 
                                print-color-adjust: exact; 
                            }
                            .terms-section {
                                background: #f9f9f9 !important;
                                border: 1px solid #ddd !important;
                                -webkit-print-color-adjust: exact;
                                print-color-adjust: exact;
                            }
                        }
                    </style>
                </head>
                <body>
                    ${printContent.innerHTML}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    closePrintModal() {
        document.getElementById('printBillModal').classList.remove('show');
    }

    editBillItems(billId) {
        // Navigate to edit bill page with bill ID
        app.showPage('editBillPage', billId);
    }
}

// Create global bills instance
window.bills = new Bills();
