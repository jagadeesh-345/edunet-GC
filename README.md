# Green Cart - E-commerce Platform

A complete e-commerce website for fresh groceries built with Node.js, Express.js, MongoDB, and vanilla JavaScript.

## 🚀 Features

- User authentication (login/register)
- Product browsing with categories
- Shopping cart functionality
- Order management
- Responsive design
- Real-time cart updates

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, MongoDB
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: MongoDB Atlas
- **Authentication**: JWT tokens

## 📁 Project Structure

```
jaggu/
├── public/                 # Frontend files
│   ├── css/style.css      # Main stylesheet
│   ├── js/                # JavaScript files
│   ├── images/            # Product images
│   ├── index.html         # Homepage
│   ├── shop.html          # Shop page
│   ├── cart.html          # Cart page
│   └── checkout.html      # Checkout page
├── models/                # Database models
├── routes/                # API routes
├── middleware/            # Custom middleware
├── utils/                 # Utility functions
├── scripts/               # Database scripts
├── server.js             # Main server file
├── package.json          # Dependencies
└── config.env            # Environment variables
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
The `config.env` file is already configured with MongoDB Atlas connection.

### 3. Seed Database
```bash
node scripts/seedDatabase.js
```

### 4. Start Server
```bash
npm run dev
```

### 5. Open Website
Open your browser and go to: **http://localhost:3000**

## 📊 API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/orders` - Create order

## 🛒 How to Use

1. **Browse Products**: Visit the homepage to see featured products
2. **Shop**: Go to Shop page to browse all products by category
3. **Add to Cart**: Click "Add to Cart" on any product
4. **View Cart**: Click the cart icon in the header
5. **Checkout**: Complete your order with shipping details
6. **Register/Login**: Create account or login to track orders

## 🔧 Development

- **Server**: `npm run dev` (uses nodemon for auto-restart)
- **Production**: `npm start`
- **Database**: MongoDB Atlas (cloud database)

## 📱 Features

- ✅ Responsive design (mobile-friendly)
- ✅ User authentication
- ✅ Shopping cart with localStorage
- ✅ Product search and filtering
- ✅ Order management
- ✅ Real-time cart counter
- ✅ Product categories
- ✅ Sale prices and discounts

---

**Green Cart** - Fresh groceries delivered to your doorstep! 🥬🍎🥖 