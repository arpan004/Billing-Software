// API utility functions
const API_BASE_URL = 'http://localhost:5000/api';

class API {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem('token');
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    // Clear authentication token
    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    // Get headers with authorization
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        return headers;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        try {
            const url = `${this.baseURL}${endpoint}`;
            const config = {
                headers: this.getHeaders(),
                ...options
            };

            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT request
    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // Auth endpoints
    async login(credentials) {
        const response = await this.post('/auth/login', credentials);
        if (response.success && response.token) {
            this.setToken(response.token);
        }
        return response;
    }

    async getCurrentUser() {
        return this.get('/auth/me');
    }

    // Product endpoints
    async getProducts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.get(`/products?${queryString}`);
    }

    async getAllProducts(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.get(`/products/all?${queryString}`);
    }

    async getProduct(id) {
        return this.get(`/products/${id}`);
    }

    async createProduct(productData) {
        return this.post('/products', productData);
    }

    async updateProduct(id, productData) {
        return this.put(`/products/${id}`, productData);
    }

    async deleteProduct(id) {
        return this.delete(`/products/${id}`);
    }

    async getCategories() {
        return this.get('/products/categories');
    }

    async exportProducts() {
        const response = await fetch(`${this.baseURL}/products/export`, {
            headers: this.getHeaders()
        });
        return response.blob();
    }

    // Customer endpoints
    async getCustomers(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.get(`/customers?${queryString}`);
    }

    async getAllCustomers(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.get(`/customers/all?${queryString}`);
    }

    async getCustomer(id) {
        return this.get(`/customers/${id}`);
    }

    async createCustomer(customerData) {
        return this.post('/customers', customerData);
    }

    async updateCustomer(id, customerData) {
        return this.put(`/customers/${id}`, customerData);
    }

    async deleteCustomer(id) {
        return this.delete(`/customers/${id}`);
    }

    async exportCustomers() {
        const response = await fetch(`${this.baseURL}/customers/export`, {
            headers: this.getHeaders()
        });
        return response.blob();
    }

    // Bill endpoints
    async getBills(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.get(`/bills?${queryString}`);
    }

    async getBill(id) {
        return this.get(`/bills/${id}`);
    }

    async createBill(billData) {
        return this.post('/bills', billData);
    }

    async updateBill(id, billData) {
        return this.put(`/bills/${id}`, billData);
    }

    async deleteBill(id) {
        return this.delete(`/bills/${id}`);
    }

    async getDashboardStats() {
        return this.get('/bills/dashboard');
    }

    async exportBills(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const response = await fetch(`${this.baseURL}/bills/export?${queryString}`, {
            headers: this.getHeaders()
        });
        return response.blob();
    }
}

// Create global API instance
window.api = new API();
