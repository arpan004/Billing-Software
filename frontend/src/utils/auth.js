// Authentication utilities
class Auth {
    constructor() {
        this.currentUser = null;
        this.token = localStorage.getItem('token');
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token;
    }

    // Get current user data
    async getCurrentUser() {
        if (!this.token) return null;
        
        try {
            const response = await api.getCurrentUser();
            if (response.success) {
                this.currentUser = response.user;
                return this.currentUser;
            }
        } catch (error) {
            console.error('Error getting current user:', error);
            this.logout();
        }
        return null;
    }

    // Login user
    async login(username, password) {
        try {
            const response = await api.login({ username, password });
            if (response.success) {
                this.token = response.token;
                this.currentUser = response.user;
                return { success: true, user: response.user };
            }
            return { success: false, message: response.message };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    // Logout user
    logout() {
        this.token = null;
        this.currentUser = null;
        api.clearToken();
        localStorage.removeItem('token');
        
        // Redirect to login
        this.showLogin();
    }

    // Show login page
    showLogin() {
        document.getElementById('loginPage').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
    }

    // Show dashboard
    showDashboard() {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        
        // Update welcome message
        if (this.currentUser) {
            document.getElementById('welcomeUser').textContent = `Welcome, ${this.currentUser.username}`;
        }
    }

    // Initialize authentication
    async init() {
        if (this.isAuthenticated()) {
            const user = await this.getCurrentUser();
            if (user) {
                this.showDashboard();
                return true;
            }
        }
        this.showLogin();
        return false;
    }
}

// Utility functions
const utils = {
    // Show loading state
    showLoading(element, text = 'Loading...') {
        element.innerHTML = `
            <div class="flex items-center justify-center py-8">
                <div class="spinner mr-3"></div>
                <span>${text}</span>
            </div>
        `;
    },

    // Show error message
    showError(element, message) {
        element.innerHTML = `
            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                <div class="flex">
                    <i class="fas fa-exclamation-circle mr-2"></i>
                    <span>${message}</span>
                </div>
            </div>
        `;
    },

    // Show success message
    showSuccess(element, message) {
        element.innerHTML = `
            <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                <div class="flex">
                    <i class="fas fa-check-circle mr-2"></i>
                    <span>${message}</span>
                </div>
            </div>
        `;
    },

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    },

    // Format date
    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN');
    },

    // Format date and time
    formatDateTime(dateString) {
        return new Date(dateString).toLocaleString('en-IN');
    },

    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Download file
    downloadFile(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    },

    // Show confirmation dialog
    confirm(message) {
        return window.confirm(message);
    },

    // Show alert
    alert(message) {
        window.alert(message);
    }
};

// Create global auth instance
window.auth = new Auth();
window.utils = utils;
