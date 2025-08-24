// Customers component
class Customers {
    constructor() {
        this.customers = [];
        this.currentPage = 1;
        this.totalPages = 1;
        this.searchTimeout = null;
        // Add these to maintain search state
        this.currentSearch = '';
    }

    async render() {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading customers...');

        try {
            await this.loadCustomers();
            this.renderCustomers(content);
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    async loadCustomers(params = {}) {
        try {
            // Always include current search filter
            const searchParams = {
                page: this.currentPage,
                limit: 10,
                search: this.currentSearch,
                ...params
            };
            
            const response = await api.getCustomers(searchParams);
            
            if (response.success) {
                this.customers = response.customers;
                this.currentPage = response.pagination.current;
                this.totalPages = response.pagination.pages;
                this.updateCustomerTable();
                this.updateSearchUI();
            }
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    renderCustomers(content) {
        content.innerHTML = `
            <div class="mb-8">
                <div class="flex justify-between items-center">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">Customers</h1>
                        <p class="text-gray-600">Manage your customer database</p>
                    </div>
                    <button onclick="customers.showAddModal()" class="btn btn-primary">
                        <i class="fas fa-plus mr-2"></i>Add Customer
                    </button>
                </div>
            </div>

            <!-- Search and Filter Bar -->
            <div class="search-filter-bar">
                <div class="flex flex-wrap gap-4 items-center">
                    <div class="flex-1 min-w-64">
                        <input type="text" id="customerSearch" placeholder="Search customers..." 
                            class="form-input" onkeyup="customers.handleSearch(this.value)">
                    </div>
                    <div>
                        <button onclick="customers.exportCustomers()" class="btn btn-secondary">
                            <i class="fas fa-download mr-2"></i>Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- Customers Table -->
            <div class="bg-white rounded-lg shadow">
                <div class="table-container">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GSTIN</th>
                                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="customersTableBody" class="bg-white divide-y divide-gray-200">
                            <!-- Customers will be loaded here -->
                        </tbody>
                    </table>
                </div>
                
                <!-- Pagination -->
                <div class="pagination" id="customersPagination">
                    <!-- Pagination will be loaded here -->
                </div>
            </div>

            <!-- Add/Edit Customer Modal -->
            <div id="customerModal" class="modal">
                <div class="modal-content">
                    <div class="flex justify-between items-center mb-6">
                        <h2 id="customerModalTitle" class="text-xl font-bold">Add Customer</h2>
                        <button onclick="customers.closeModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <form id="customerForm">
                        <input type="hidden" id="customerId">
                        
                        <div class="form-group">
                            <label class="form-label">Customer Name *</label>
                            <input type="text" id="customerName" class="form-input" required>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Email</label>
                                <input type="email" id="customerEmail" class="form-input">
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Phone *</label>
                                <input type="tel" id="customerPhone" class="form-input" required>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Street Address</label>
                            <input type="text" id="customerStreet" class="form-input">
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">City</label>
                                <input type="text" id="customerCity" class="form-input">
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">State</label>
                                <input type="text" id="customerState" class="form-input">
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Zip Code</label>
                                <input type="text" id="customerZipCode" class="form-input">
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Country</label>
                                <input type="text" id="customerCountry" class="form-input" value="India">
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">GSTIN</label>
                            <input type="text" id="customerGstin" class="form-input" placeholder="15-digit GSTIN">
                        </div>
                        
                        <div class="flex justify-end gap-3 mt-6">
                            <button type="button" onclick="customers.closeModal()" class="btn btn-secondary">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save Customer</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.updateCustomerTable();
        this.setupEventListeners();
        this.updateSearchUI();
    }

    updateSearchUI() {
        // Update search input to show current search value
        const searchInput = document.getElementById('customerSearch');
        if (searchInput) {
            searchInput.value = this.currentSearch;
        }
    }

    updateCustomerTable() {
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;

        if (this.customers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                        No customers found
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = this.customers.map(customer => `
                <tr>
                    <td class="px-6 py-4">
                        <div>
                            <div class="font-medium text-gray-900">${customer.name}</div>
                        </div>
                    </td>
                    <td class="px-6 py-4">
                        <div class="text-sm text-gray-900">${customer.phone}</div>
                        <div class="text-sm text-gray-500">${customer.email || 'N/A'}</div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-900">
                        ${customer.address ? `${customer.address.street || ''}, ${customer.address.city || ''}, ${customer.address.state || ''}`.replace(/^,\s*|,\s*$/, '') : 'N/A'}
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-900">${customer.gstin || 'N/A'}</td>
                    <td class="px-6 py-4 text-right text-sm font-medium space-x-2">
                        <button onclick="customers.editCustomer('${customer._id}')" class="text-blue-600 hover:text-blue-900">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="customers.deleteCustomer('${customer._id}')" class="text-red-600 hover:text-red-900">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        this.updatePagination();
    }

    updatePagination() {
        const pagination = document.getElementById('customersPagination');
        if (!pagination) return;

        const prevDisabled = this.currentPage <= 1;
        const nextDisabled = this.currentPage >= this.totalPages;

        pagination.innerHTML = `
            <button onclick="customers.changePage(${this.currentPage - 1})" ${prevDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
            <span class="px-4 py-2">Page ${this.currentPage} of ${this.totalPages}</span>
            <button onclick="customers.changePage(${this.currentPage + 1})" ${nextDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
    }

    setupEventListeners() {
        // Customer form submission
        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCustomer();
        });
    }

    handleSearch = utils.debounce((searchTerm) => {
        this.currentSearch = searchTerm;
        this.currentPage = 1;
        this.loadCustomers();
    }, 300);

    changePage(page) {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadCustomers();
        }
    }

    showAddModal() {
        document.getElementById('customerModalTitle').textContent = 'Add Customer';
        document.getElementById('customerForm').reset();
        document.getElementById('customerId').value = '';
        document.getElementById('customerCountry').value = 'India';
        document.getElementById('customerModal').classList.add('show');
    }

    async editCustomer(id) {
        try {
            const response = await api.getCustomer(id);
            if (response.success) {
                const customer = response.customer;
                
                document.getElementById('customerModalTitle').textContent = 'Edit Customer';
                document.getElementById('customerId').value = customer._id;
                document.getElementById('customerName').value = customer.name;
                document.getElementById('customerEmail').value = customer.email || '';
                document.getElementById('customerPhone').value = customer.phone;
                document.getElementById('customerStreet').value = customer.address?.street || '';
                document.getElementById('customerCity').value = customer.address?.city || '';
                document.getElementById('customerState').value = customer.address?.state || '';
                document.getElementById('customerZipCode').value = customer.address?.zipCode || '';
                document.getElementById('customerCountry').value = customer.address?.country || 'India';
                document.getElementById('customerGstin').value = customer.gstin || '';
                
                document.getElementById('customerModal').classList.add('show');
            }
        } catch (error) {
            alert('❌ Error loading customer: ' + error.message);
        }
    }

    async saveCustomer() {
        const customerData = {
            name: document.getElementById('customerName').value.trim(),
            email: document.getElementById('customerEmail').value.trim() || undefined,
            phone: document.getElementById('customerPhone').value.trim(),
            address: {
                street: document.getElementById('customerStreet').value.trim(),
                city: document.getElementById('customerCity').value.trim(),
                state: document.getElementById('customerState').value.trim(),
                zipCode: document.getElementById('customerZipCode').value.trim(),
                country: document.getElementById('customerCountry').value.trim()
            },
            gstin: document.getElementById('customerGstin').value.trim() || undefined
        };

        const customerId = document.getElementById('customerId').value;

        try {
            let response;
            if (customerId) {
                response = await api.updateCustomer(customerId, customerData);
            } else {
                response = await api.createCustomer(customerData);
            }

            if (response.success) {
                this.closeModal();
                await this.loadCustomers();
                alert('✅ Customer saved successfully!');
            }
        } catch (error) {
            alert('❌ Error saving customer: ' + error.message);
        }
    }

    async deleteCustomer(id) {
        if (utils.confirm('Are you sure you want to delete this customer?')) {
            try {
                const response = await api.deleteCustomer(id);
                if (response.success) {
                    await this.loadCustomers();
                    alert('✅ Customer deleted successfully!');
                }
            } catch (error) {
                alert('❌ Error deleting customer: ' + error.message);
            }
        }
    }

    async exportCustomers() {
        try {
            const blob = await api.exportCustomers();
            utils.downloadFile(blob, 'customers.xlsx');
        } catch (error) {
            alert('❌ Error exporting customers: ' + error.message);
        }
    }

    closeModal() {
        document.getElementById('customerModal').classList.remove('show');
    }
}

// Create global customers instance
window.customers = new Customers();
