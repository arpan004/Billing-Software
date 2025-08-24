// Products component
class Products {
    constructor() {
        this.products = [];
        this.categories = [];
        this.currentPage = 1;
        this.totalPages = 1;
        this.searchTimeout = null;
        // Add these to maintain search state
        this.currentSearch = '';
        this.currentCategory = '';
    }

    async render() {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading products...');

        try {
            await this.loadCategories();
            await this.loadProducts();
            this.renderProducts(content);
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    async loadCategories() {
        try {
            const response = await api.getCategories();
            if (response.success) {
                this.categories = response.categories;
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async loadProducts(params = {}) {
        try {
            // Always include current search and category filters
            const searchParams = {
                page: this.currentPage,
                limit: 10,
                search: this.currentSearch,
                category: this.currentCategory,
                ...params
            };
            
            const response = await api.getProducts(searchParams);
            
            if (response.success) {
                this.products = response.products;
                this.currentPage = response.pagination.current;
                this.totalPages = response.pagination.pages;
                this.updateProductTable();
            }
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    renderProducts(content) {
        content.innerHTML = `
            <div class="mb-8">
                <div class="flex justify-between items-center">
                    <div>
                        <h1 class="text-3xl font-bold text-gray-900 mb-2">Products</h1>
                        <p class="text-gray-600">Manage your product inventory</p>
                    </div>
                    <button onclick="products.showAddModal()" class="btn btn-primary">
                        <i class="fas fa-plus mr-2"></i>Add Product
                    </button>
                </div>
            </div>

            <!-- Search and Filter Bar -->
            <div class="search-filter-bar">
                <div class="flex flex-wrap gap-4 items-center">
                    <div class="flex-1 min-w-64">
                        <input type="text" id="productSearch" placeholder="Search products..." 
                            class="form-input" value="${this.currentSearch}" onkeyup="products.handleSearch(this.value)">
                    </div>
                    <div>
                        <select id="categoryFilter" class="form-input" onchange="products.handleFilter()">
                            <option value="">All Categories</option>
                            ${this.categories.map(cat => `<option value="${cat}" ${cat === this.currentCategory ? 'selected' : ''}>${cat}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <button onclick="products.exportProducts()" class="btn btn-secondary">
                            <i class="fas fa-download mr-2"></i>Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- Products Table -->
            <div class="bg-white rounded-lg shadow">
                <div class="table-container">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost Price</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MRP</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="productsTableBody" class="bg-white divide-y divide-gray-200">
                            <!-- Products will be loaded here -->
                        </tbody>
                    </table>
                </div>
                
                <!-- Pagination -->
                <div class="pagination" id="productsPagination">
                    <!-- Pagination will be loaded here -->
                </div>
            </div>

            <!-- Add/Edit Product Modal -->
            <div id="productModal" class="modal">
                <div class="modal-content">
                    <div class="flex justify-between items-center mb-6">
                        <h2 id="productModalTitle" class="text-xl font-bold">Add Product</h2>
                        <button onclick="products.closeModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    <form id="productForm">
                        <input type="hidden" id="productId">
                        
                        <div class="form-group">
                            <label class="form-label">Product Name *</label>
                            <input type="text" id="productName" class="form-input" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">SKU *</label>
                            <input type="text" id="productSku" class="form-input" required>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Category *</label>
                                <input type="text" id="productCategory" class="form-input" required list="categories">
                                <datalist id="categories">
                                    ${this.categories.map(cat => `<option value="${cat}">`).join('')}
                                </datalist>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">Unit</label>
                                <select id="productUnit" class="form-input">
                                    <option value="pcs">Pieces</option>
                                    <option value="kg">Kilograms</option>
                                    <option value="ltr">Liters</option>
                                    <option value="box">Box</option>
                                    <option value="mtr">Meters</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Cost Price *</label>
                                <input type="number" id="productCostPrice" class="form-input" step="0.01" min="0" required>
                            </div>
                            
                            <div class="form-group">
                                <label class="form-label">MRP (Selling Price) *</label>
                                <input type="number" id="productMrp" class="form-input" step="0.01" min="0" required>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div class="form-group">
                                <label class="form-label">Stock *</label>
                                <input type="number" id="productStock" class="form-input" min="0" required>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Description</label>
                            <textarea id="productDescription" class="form-input" rows="3"></textarea>
                        </div>
                        
                        <div class="flex justify-end gap-3 mt-6">
                            <button type="button" onclick="products.closeModal()" class="btn btn-secondary">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save Product</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this.updateProductTable();
        this.setupEventListeners();
    }

    updateProductTable() {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        if (this.products.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-4 text-center text-gray-500">
                        No products found
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = this.products.map(product => `
                <tr>
                    <td class="px-6 py-4">
                        <div>
                            <div class="font-medium text-gray-900">${product.name}</div>
                            <div class="text-sm text-gray-500">${product.description || ''}</div>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-sm text-gray-900">${product.sku}</td>
                    <td class="px-6 py-4 text-sm text-gray-900">${product.category}</td>
                    <td class="px-6 py-4 text-sm text-gray-900">${utils.formatCurrency(product.costPrice || product.price)}</td>
                    <td class="px-6 py-4 text-sm text-gray-900">${utils.formatCurrency(product.mrp || product.price)}</td>
                    <td class="px-6 py-4">
                        <span class="text-sm ${product.stock < 10 ? 'text-red-600 font-medium' : 'text-gray-900'}">
                            ${product.stock} ${product.unit}
                        </span>
                    </td>
                    <td class="px-6 py-4 text-right text-sm font-medium space-x-2">
                        <button onclick="products.editProduct('${product._id}')" class="text-blue-600 hover:text-blue-900">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="products.deleteProduct('${product._id}')" class="text-red-600 hover:text-red-900">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }

        this.updatePagination();
    }

    updatePagination() {
        const pagination = document.getElementById('productsPagination');
        if (!pagination) return;

        const prevDisabled = this.currentPage <= 1;
        const nextDisabled = this.currentPage >= this.totalPages;

        pagination.innerHTML = `
            <button onclick="products.changePage(${this.currentPage - 1})" ${prevDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
            <span class="px-4 py-2">Page ${this.currentPage} of ${this.totalPages}</span>
            <button onclick="products.changePage(${this.currentPage + 1})" ${nextDisabled ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
    }

    setupEventListeners() {
        // Product form submission
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProduct();
        });
    }

    handleSearch = utils.debounce((searchTerm) => {
        this.currentSearch = searchTerm;
        this.currentPage = 1; // Reset to first page when searching
        this.loadProducts();
    }, 300);

    handleFilter() {
        const category = document.getElementById('categoryFilter').value;
        this.currentCategory = category;
        this.currentPage = 1; // Reset to first page when filtering
        this.loadProducts();
    }

    changePage(page) {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadProducts(); // This will now preserve search and filter
        }
    }

    showAddModal() {
        document.getElementById('productModalTitle').textContent = 'Add Product';
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';
        document.getElementById('productModal').classList.add('show');
    }

    async editProduct(id) {
        try {
            const response = await api.getProduct(id);
            if (response.success) {
                const product = response.product;
                
                document.getElementById('productModalTitle').textContent = 'Edit Product';
                document.getElementById('productId').value = product._id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productSku').value = product.sku;
                document.getElementById('productCategory').value = product.category;
                document.getElementById('productUnit').value = product.unit;
                document.getElementById('productCostPrice').value = product.costPrice || product.price;
                document.getElementById('productMrp').value = product.mrp || product.price;
                document.getElementById('productStock').value = product.stock;
                document.getElementById('productDescription').value = product.description || '';
                
                document.getElementById('productModal').classList.add('show');
            }
        } catch (error) {
            alert('❌ Error loading product: ' + error.message);
        }
    }

    async saveProduct() {
        const productData = {
            name: document.getElementById('productName').value.trim(),
            sku: document.getElementById('productSku').value.trim(),
            category: document.getElementById('productCategory').value.trim(),
            unit: document.getElementById('productUnit').value,
            costPrice: parseFloat(document.getElementById('productCostPrice').value),
            mrp: parseFloat(document.getElementById('productMrp').value),
            price: parseFloat(document.getElementById('productMrp').value), // For backward compatibility
            stock: parseInt(document.getElementById('productStock').value),
            description: document.getElementById('productDescription').value.trim()
        };

        const productId = document.getElementById('productId').value;

        try {
            let response;
            if (productId) {
                response = await api.updateProduct(productId, productData);
            } else {
                response = await api.createProduct(productData);
            }

            if (response.success) {
                this.closeModal();
                await this.loadProducts();
                alert('✅ Product saved successfully!');
            }
        } catch (error) {
            alert('❌ Error saving product: ' + error.message);
        }
    }

    async deleteProduct(id) {
        if (utils.confirm('Are you sure you want to delete this product?')) {
            try {
                const response = await api.deleteProduct(id);
                if (response.success) {
                    await this.loadProducts();
                    alert('✅ Product deleted successfully!');
                }
            } catch (error) {
                alert('❌ Error deleting product: ' + error.message);
            }
        }
    }

    async exportProducts() {
        try {
            const blob = await api.exportProducts();
            utils.downloadFile(blob, 'products.xlsx');
        } catch (error) {
            alert('❌ Error exporting products: ' + error.message);
        }
    }

    closeModal() {
        document.getElementById('productModal').classList.remove('show');
    }
}

// Create global products instance
window.products = new Products();
