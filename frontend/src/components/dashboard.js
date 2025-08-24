// Dashboard component
class Dashboard {
    constructor() {
        this.stats = null;
    }

    async render() {
        const content = document.getElementById('mainContent');
        utils.showLoading(content, 'Loading dashboard...');

        try {
            const response = await api.getDashboardStats();
            if (response.success) {
                this.stats = response.stats;
                this.renderDashboard(content);
            } else {
                utils.showError(content, 'Failed to load dashboard data');
            }
        } catch (error) {
            utils.showError(content, error.message);
        }
    }

    renderDashboard(content) {
        content.innerHTML = `
            <div class="mb-8">
                <h1 class="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p class="text-gray-600">Welcome to VR Enterprises Billing System</p>
            </div>

            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div class="stats-card">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-gray-600">Total Bills</p>
                            <p class="text-2xl font-bold text-gray-900">${this.stats.totalBills}</p>
                        </div>
                        <div class="bg-blue-100 p-3 rounded-full">
                            <i class="fas fa-file-invoice text-blue-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-gray-600">Today's Bills</p>
                            <p class="text-2xl font-bold text-gray-900">${this.stats.todayBills}</p>
                        </div>
                        <div class="bg-green-100 p-3 rounded-full">
                            <i class="fas fa-calendar-day text-green-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-gray-600">Total Revenue</p>
                            <p class="text-2xl font-bold text-gray-900">${utils.formatCurrency(this.stats.totalRevenue)}</p>
                        </div>
                        <div class="bg-purple-100 p-3 rounded-full">
                            <i class="fas fa-rupee-sign text-purple-600 text-xl"></i>
                        </div>
                    </div>
                </div>

                <div class="stats-card">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm font-medium text-gray-600">Today's Revenue</p>
                            <p class="text-2xl font-bold text-gray-900">${utils.formatCurrency(this.stats.todayRevenue)}</p>
                        </div>
                        <div class="bg-yellow-100 p-3 rounded-full">
                            <i class="fas fa-chart-line text-yellow-600 text-xl"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Recent Bills -->
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-lg font-semibold text-gray-900">Quick Actions</h2>
                    </div>
                    <div class="space-y-3">
                        <button onclick="app.showPage('createBillPage')" class="w-full btn btn-primary flex items-center justify-center">
                            <i class="fas fa-plus mr-2"></i>Create New Bill
                        </button>
                        <button onclick="app.showPage('productsPage')" class="w-full btn btn-secondary flex items-center justify-center">
                            <i class="fas fa-box mr-2"></i>Manage Products
                        </button>
                        <button onclick="app.showPage('customersPage')" class="w-full btn btn-secondary flex items-center justify-center">
                            <i class="fas fa-users mr-2"></i>Manage Customers
                        </button>
                    </div>
                </div>

                <!-- Alerts -->
                <div class="bg-white rounded-lg shadow p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-lg font-semibold text-gray-900">System Alerts</h2>
                    </div>
                    <div class="space-y-3">
                        ${this.stats.pendingBills > 0 ? `
                            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                                <div class="flex">
                                    <i class="fas fa-exclamation-triangle text-yellow-400 mr-3 mt-1"></i>
                                    <div>
                                        <p class="text-sm text-yellow-700">
                                            <span class="font-medium">${this.stats.pendingBills}</span> pending bills require attention
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                        
                        ${this.stats.lowStockProducts > 0 ? `
                            <div class="bg-red-50 border-l-4 border-red-400 p-4">
                                <div class="flex">
                                    <i class="fas fa-exclamation-circle text-red-400 mr-3 mt-1"></i>
                                    <div>
                                        <p class="text-sm text-red-700">
                                            <span class="font-medium">${this.stats.lowStockProducts}</span> products have low stock
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                        
                        ${this.stats.pendingBills === 0 && this.stats.lowStockProducts === 0 ? `
                            <div class="bg-green-50 border-l-4 border-green-400 p-4">
                                <div class="flex">
                                    <i class="fas fa-check-circle text-green-400 mr-3 mt-1"></i>
                                    <div>
                                        <p class="text-sm text-green-700">
                                            All systems running smoothly!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }
}

// Create global dashboard instance
window.dashboard = new Dashboard();
