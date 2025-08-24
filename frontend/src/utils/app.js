// Main application controller
class App {
    constructor() {
        this.currentPage = 'dashboardContent';
        this.pages = {
            'dashboardContent': dashboard,
            'productsPage': products,
            'customersPage': customers,
            'billsPage': bills,
            'createBillPage': createBill,
            'editBillPage': editBill
        };
    }

    async init() {
        // Clear any URL parameters on load (security measure)
        if (window.location.search) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
        
        // Initialize authentication
        const isAuthenticated = await auth.init();
        
        if (isAuthenticated) {
            this.setupEventListeners();
            this.showPage('dashboardContent');
        } else {
            this.setupLoginEventListeners();
        }
    }

    setupEventListeners() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.showPage(page);
            });
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            auth.logout();
        });
    }

    setupLoginEventListeners() {
        const loginForm = document.getElementById('loginForm');
        const loginBtn = document.getElementById('loginBtn');
        const loginError = document.getElementById('loginError');

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Clear URL parameters if any
            if (window.location.search) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !password) {
                this.showLoginError('Please enter both username and password');
                return;
            }

            // Show loading state
            loginBtn.innerHTML = '<div class="spinner mr-2"></div>Signing In...';
            loginBtn.disabled = true;
            loginError.classList.add('hidden');

            try {
                const result = await auth.login(username, password);
                
                if (result.success) {
                    auth.showDashboard();
                    this.setupEventListeners();
                    this.showPage('dashboardContent');
                } else {
                    this.showLoginError(result.message || 'Invalid credentials');
                }
            } catch (error) {
                this.showLoginError('Network error. Please try again.');
            } finally {
                // Reset button state
                loginBtn.innerHTML = 'Sign In';
                loginBtn.disabled = false;
            }
        });
    }

    showLoginError(message) {
        const loginError = document.getElementById('loginError');
        loginError.textContent = message;
        loginError.classList.remove('hidden');
    }

    async showPage(pageId, ...params) {
        // Update navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-page="${pageId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Load page content
        this.currentPage = pageId;
        const pageInstance = this.pages[pageId];
        
        if (pageInstance && typeof pageInstance.render === 'function') {
            await pageInstance.render(...params);
        } else {
            console.error(`Page ${pageId} not found or doesn't have a render method`);
        }
    }

    // Utility method to refresh current page
    async refreshCurrentPage() {
        await this.showPage(this.currentPage);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    app.init();
});
