# VR Enterprises Billing Software

A complete full-stack billing software solution built with Node.js, Express.js, MongoDB, and vanilla JavaScript.

## ✅ Status: FULLY OPERATIONAL

**All systems tested and working perfectly!**

🎯 **Completed Features:**
- ✅ User Authentication (JWT-based)
- ✅ Product Management (CRUD operations)
- ✅ Customer Management (CRUD operations)  
- ✅ Bill Management (CRUD operations)
- ✅ Stock Management & Validation
- ✅ Search & Pagination
- ✅ Excel Export Functionality
- ✅ Responsive Frontend Interface
- ✅ API Documentation & Testing

📊 **Test Results:** All tests passing ✅
🔧 **Last Tested:** May 24, 2025
🌐 **System Status:** Production Ready

## Features

- **User Authentication**: Secure login system with JWT tokens
- **Product Management**: Add, edit, delete, and search products
- **Customer Management**: Maintain customer database with full CRUD operations
- **Bill Management**: Create, update, and track bills
- **Stock Management**: Real-time stock tracking and updates
- **Dashboard**: Overview of business metrics and statistics
- **Data Export**: Export data to Excel format
- **Search & Filter**: Advanced search and filtering capabilities
- **Responsive Design**: Modern and mobile-friendly interface

## Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **xlsx** - Excel file generation

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with Tailwind CSS
- **JavaScript (ES6+)** - Client-side logic
- **Font Awesome** - Icons

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running on localhost:27017)
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (already created) with the following variables:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vr_billing
JWT_SECRET=vr_enterprises_billing_jwt_secret_key_2025
NODE_ENV=development
```

4. Seed the database with admin user:
```bash
node seedAdmin.js
```

5. Start the backend server:
```bash
npm start
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Start a simple HTTP server:
```bash
python3 -m http.server 3000
```

Or use any other static file server like `live-server` or `http-server`.

## Usage

### Default Admin Credentials
- **Username**: admin
- **Password**: admin123

### Accessing the Application

1. Open your browser and navigate to `http://localhost:3000`
2. Login with the admin credentials
3. Start managing your products, customers, and bills

### Main Features

#### 1. Dashboard
- View total products, customers, and bills
- Recent bills overview
- Quick navigation to different sections

#### 2. Product Management
- Add new products with SKU, price, stock, category
- Edit existing products
- Delete products (soft delete)
- Search products by name, SKU, or description
- Filter by category
- Export product data to Excel

#### 3. Customer Management
- Add customer information including contact details and address
- GSTIN support for Indian tax compliance
- Edit and delete customers
- Search customers by name, phone, or email
- Export customer data to Excel

#### 4. Bill Management
- Create new bills with multiple products
- Select customers from dropdown
- Automatic bill number generation (VR-YYYY-NNNN format)
- Calculate totals with tax and discount support
- Update payment status
- View and edit existing bills
- Export bills to Excel

#### 5. Create Bill
- Interactive bill creation interface
- Product search and selection
- Automatic stock validation
- Real-time total calculation
- Support for different payment methods

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products (with pagination and search)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/categories` - Get all categories
- `GET /api/products/export` - Export products to Excel

### Customers
- `GET /api/customers` - Get all customers (with pagination and search)
- `GET /api/customers/:id` - Get single customer
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/customers/export` - Export customers to Excel

### Bills
- `GET /api/bills` - Get all bills (with pagination and search)
- `GET /api/bills/:id` - Get single bill
- `POST /api/bills` - Create new bill
- `PUT /api/bills/:id` - Update bill
- `DELETE /api/bills/:id` - Delete bill
- `GET /api/bills/dashboard` - Get dashboard statistics
- `GET /api/bills/export` - Export bills to Excel

## Project Structure

```
VR-Enterprises-Billing/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── customerController.js
│   │   └── billController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Customer.js
│   │   └── Bill.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── customers.js
│   │   └── bills.js
│   ├── .env
│   ├── package.json
│   ├── seedAdmin.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── dashboard.js
    │   │   ├── products.js
    │   │   ├── customers.js
    │   │   ├── bills.js
    │   │   └── createBill.js
    │   ├── styles/
    │   │   └── main.css
    │   └── utils/
    │       ├── api.js
    │       ├── auth.js
    │       ├── utils.js
    │       └── app.js
    ├── index.html
    └── package.json
```

## Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Protected API routes
- Input validation and sanitization
- CORS protection

## Development Notes

- The application uses MongoDB for data storage
- All API responses follow a consistent format with success/error indicators
- Frontend uses vanilla JavaScript with modular component architecture
- Responsive design using Tailwind CSS utility classes
- Real-time stock validation during bill creation

## Future Enhancements

- Print bill functionality
- Email bill to customers
- Multi-user support with role-based access
- Inventory alerts for low stock
- Sales analytics and reporting
- Dark mode support
- Progressive Web App (PWA) features

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running on localhost:27017
   - Check if the database service is started

2. **CORS Issues**
   - Make sure the backend server is running on port 5000
   - Frontend should be served from port 3000

3. **Authentication Issues**
   - Clear browser localStorage if you encounter token issues
   - Re-login with admin credentials

## Support

For any issues or questions, please check the API endpoints and ensure all services are running correctly.

## License

This project is developed for VR Enterprises and is proprietary software.
