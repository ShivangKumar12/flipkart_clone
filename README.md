# 🛒 Flipkart Clone — Full-Stack E-Commerce Web Application

A production-ready, full-stack e-commerce web application that closely replicates **Flipkart's design and user experience**. Built with **React.js** (Vite) for the frontend and **Node.js/Express.js** with **PostgreSQL** (Prisma ORM) for the backend.

> **No Login Required** — The application uses a pre-seeded default user so all features (cart, checkout, orders, wishlist) work immediately without authentication.

---

## 📸 Screenshots

| Homepage | Product Detail | Shopping Cart |
|----------|---------------|---------------|
| Product grid with filters, search, sort | Image gallery, specs, add to cart | Flipkart-style price details sidebar |

| Checkout | Order Confirmation | Order History |
|----------|-------------------|---------------|
| 4-step accordion flow | Order ID, tracking, items | Past orders with status |

---

## 🛠️ Tech Stack

| Layer        | Technology                          | Version  |
|-------------|-------------------------------------|----------|
| **Frontend** | React.js (Vite SPA)                | 19.2     |
| **Routing**  | React Router DOM                   | 7.13     |
| **Icons**    | Lucide React                       | 1.7      |
| **HTTP**     | Axios                              | 1.14     |
| **Backend**  | Node.js + Express.js               | 5.2      |
| **Database** | PostgreSQL                         | 15+      |
| **ORM**      | Prisma                             | 7.6      |
| **Auth**     | bcryptjs + jsonwebtoken            | 3.0 / 9.0|
| **Email**    | Nodemailer (Ethereal for dev)      | 8.0      |
| **Dev Tools**| Vite, ESLint, dotenv               | 8.0      |

---

## 📁 Project Structure

```
flipkart-clone/
│
├── backend/                          # Express.js REST API Server
│   ├── prisma/
│   │   ├── schema.prisma             # Database schema (7 models)
│   │   └── seed.js                   # Sample data seeder (21 products)
│   ├── src/
│   │   ├── index.js                  # Server entry point (port 3001)
│   │   ├── prisma.js                 # Prisma client singleton with PG adapter
│   │   ├── middleware/
│   │   │   └── auth.js               # JWT auth + default user fallback
│   │   ├── routes/
│   │   │   ├── auth.js               # POST /signup, /login, GET /me
│   │   │   ├── products.js           # GET /products, /products/:id, /categories
│   │   │   ├── cart.js               # GET/POST/PUT/DELETE /cart
│   │   │   ├── orders.js             # GET/POST /orders, GET /orders/:id
│   │   │   └── wishlist.js           # GET/POST/DELETE /wishlist
│   │   └── services/
│   │       └── email.js              # HTML email templates & sending
│   ├── package.json
│   └── .env                          # Environment variables (not committed)
│
├── frontend/                          # React.js SPA (Vite)
│   ├── public/
│   ├── src/
│   │   ├── App.jsx                   # Router configuration
│   │   ├── api.js                    # Centralized Axios API client
│   │   ├── components/
│   │   │   ├── Header.jsx / .css     # Flipkart blue navigation bar
│   │   │   ├── Footer.jsx / .css     # Dark multi-column footer
│   │   │   └── ProductCard.jsx / .css # Reusable product card component
│   │   └── pages/
│   │       ├── Home.jsx / .css       # Product listing + filters + search
│   │       ├── ProductDetail.jsx/.css # Product detail + image carousel
│   │       ├── Cart.jsx / .css       # Shopping cart + price summary
│   │       ├── Checkout.jsx / .css   # Multi-step checkout accordion
│   │       ├── OrderSuccess.jsx/.css # Order confirmation + tracker
│   │       ├── OrderHistory.jsx/.css # Past orders list
│   │       └── Wishlist.jsx / .css   # Saved products grid
│   ├── package.json
│   └── vite.config.js
│
└── README.md                          # This file
```

---

## 🗄️ Database Schema Design

### Entity Relationship Diagram

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│    User      │     │   Category   │     │   Product    │
├─────────────┤     ├──────────────┤     ├──────────────┤
│ id (UUID PK) │     │ id (UUID PK) │────▶│ id (UUID PK) │
│ name         │     │ name (unique)│     │ categoryId   │
│ email(unique)│     │ slug (unique)│     │ title        │
│ password     │     │ icon         │     │ description  │
│ phone?       │     └──────────────┘     │ price        │
│ address?     │                          │ originalPrice│
│ createdAt    │                          │ discount     │
└──────┬───────┘                          │ stock        │
       │                                  │ image        │
       │ 1:N                              │ images[]     │
       │                                  │ rating       │
       ├───────────────┐                  │ ratingCount  │
       │               │                  │ brand?       │
       ▼               ▼                  │ highlights[] │
┌──────────────┐ ┌──────────────┐         │specifications│
│  CartItem    │ │   Order      │         │ createdAt    │
├──────────────┤ ├──────────────┤         └──────┬───────┘
│ id (UUID PK) │ │ id (UUID PK) │                │
│ userId    FK │ │ userId    FK │                │
│ productId FK │ │ totalAmount  │                │
│ quantity     │ │ status       │                │
│ createdAt    │ │ shippingAddr │                │
│              │ │   (JSON)     │                │
│ @@unique     │ │ createdAt    │                │
│ (userId,     │ └──────┬───────┘                │
│  productId)  │        │                        │
└──────────────┘        │ 1:N                    │
                        ▼                        │
                 ┌──────────────┐                │
       ┌────────│  OrderItem   │────────────────┘
       │        ├──────────────┤
       │        │ id (UUID PK) │
       │        │ orderId   FK │
       │        │ productId FK │
       │        │ quantity     │
       │        │priceAtPurchase│
       │        └──────────────┘
       │
       │        ┌──────────────┐
       └───────▶│  Wishlist    │
                ├──────────────┤
                │ id (UUID PK) │
                │ userId    FK │
                │ productId FK │
                │ createdAt    │
                │              │
                │ @@unique     │
                │ (userId,     │
                │  productId)  │
                └──────────────┘
```

### Schema Design Decisions

| Decision | Rationale |
|----------|-----------|
| **UUID primary keys** | Prevents sequential ID enumeration attacks |
| **Composite unique on CartItem** `(userId, productId)` | Prevents duplicate cart entries; upserts quantity instead |
| **Composite unique on Wishlist** `(userId, productId)` | One wishlist entry per product per user |
| **`shippingAddress` as JSON** | Flexible address structure without extra join table |
| **`priceAtPurchase` on OrderItem** | Captures price at order time — immune to future price changes |
| **`originalPrice` + `discount` on Product** | Enables MRP strikethrough and discount percentage display |
| **`images` as String array** | Supports multi-image carousel without a separate Images table |
| **`specifications` as String (JSON)** | Flexible key-value specs that vary per product category |

---

## 🎯 Features

### 1. Product Listing Page
- **Grid/List toggle** for product display
- **Real-time search** by product name (URL-query driven)
- **Category filter** with product count badges
- **Price range filter** with predefined quick-select ranges
- **Sort** by Relevance, Price (Low→High / High→Low), Popularity, Discount
- **Skeleton loading** states while fetching
- **Empty state** with clear filter CTA

### 2. Product Detail Page
- **Image carousel** with thumbnail navigation and hover-to-preview
- **Flipkart-style pricing** — MRP strikethrough, green discount %, savings amount
- **Bank offers** and delivery info sections
- **Product highlights** as bullet list
- **Detailed specifications** table grouped by category (General, Display, Camera, etc.)
- **Stock availability** indicator
- **Add to Cart** + **Buy Now** buttons with loading states
- **Wishlist toggle** (heart icon)
- **Breadcrumb navigation**

### 3. Shopping Cart
- View all cart items with product images and details
- **Quantity controls** (+/− buttons, max 10)
- **Remove items** from cart
- **Flipkart PRICE DETAILS** sidebar — Price, Discount, Delivery, Total
- Savings summary message
- **PLACE ORDER** CTA → checkout

### 4. Order Placement (Checkout)
- **4-step accordion** matching Flipkart's checkout flow:
  1. Login (pre-filled for default user)
  2. Delivery Address — form with validation (name, 10-digit phone, pincode, city, state)
  3. Order Summary — all items with quantities and prices
  4. Payment — Cash on Delivery
- **Order confirmation page** with:
  - Order ID display
  - Status tracking timeline (Processing → Shipped → Delivered)
  - Delivery address details
  - Ordered items list with links

### 5. Order History
- List of all past orders with ID, date, total, status badge
- Click-through to detailed order view
- Product links from each order item

### 6. Wishlist
- Grid display of saved products
- **Remove** from wishlist
- **Move to Cart** in one click
- Empty state with "Shop Now" CTA

### 7. Responsive Design
- **Desktop** (1024px+): Full sidebar filters, multi-column grid
- **Tablet** (768-1024px): Collapsible filters, 2-column grid
- **Mobile** (≤480px): Single column, bottom-placed actions

### 8. Email Notifications
- Styled HTML email on order placement
- Order details, items list, delivery address
- Uses **Ethereal** (test SMTP) in development
- Configurable SMTP for production

### 9. User Authentication (Optional)
- JWT-based signup/login system exists but is **not required**
- All features work with the pre-seeded default user
- Can be enabled by configuring frontend auth flow

---

## ⚡ Setup Instructions

### Prerequisites

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | ≥ 18.x | Runtime |
| npm | ≥ 9.x | Package manager |
| PostgreSQL | ≥ 15.x | Database |
| Git | Latest | Version control |

### Step 1: Clone Repository

```bash
git clone https://github.com/<your-username>/flipkart-clone.git
cd flipkart-clone
```

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/flipkart_clone"

# Server
PORT=3001

# JWT (optional — for auth feature)
JWT_SECRET="your-secret-key-here"

# Email (optional — uses Ethereal by default)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=your-app-password
```

```bash
# Push schema to database
npx prisma db push

# Generate Prisma client
npx prisma generate

# Seed database with sample data (21 products, 6 categories, 1 default user)
node prisma/seed.js

# Start backend server
node src/index.js
```

✅ Backend is now running at `http://localhost:3001`

### Step 3: Frontend Setup

```bash
# Open new terminal — navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

✅ Frontend is now running at `http://localhost:5173`

### Step 4: Open Application

Visit **http://localhost:5173** in your browser. All features work immediately — no login required!

---

## 🔗 API Reference

### Products

| Method | Endpoint | Description | Query Params |
|--------|----------|-------------|-------------|
| `GET` | `/api/products` | List all products | `search`, `category`, `sort`, `minPrice`, `maxPrice` |
| `GET` | `/api/products/:id` | Get product details | — |
| `GET` | `/api/products/categories` | List categories with product counts | — |

**Sort options:** `price_asc`, `price_desc`, `rating`, `discount`, `newest`

### Cart

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `GET` | `/api/cart` | Get user's cart items | — |
| `POST` | `/api/cart` | Add/upsert item | `{ productId, quantity }` |
| `PUT` | `/api/cart/:id` | Update quantity | `{ quantity }` |
| `DELETE` | `/api/cart/:id` | Remove item | — |

### Orders

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `GET` | `/api/orders` | Get order history | — |
| `GET` | `/api/orders/:id` | Get order details | — |
| `POST` | `/api/orders` | Place order (clears cart) | `{ shippingAddress }` |

**shippingAddress format:**
```json
{
  "fullName": "John Doe",
  "phone": "9876543210",
  "pincode": "560034",
  "address": "123 Main St",
  "city": "Bangalore",
  "state": "Karnataka"
}
```

### Wishlist

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `GET` | `/api/wishlist` | Get wishlist items | — |
| `POST` | `/api/wishlist` | Add to wishlist | `{ productId }` |
| `DELETE` | `/api/wishlist/:id` | Remove from wishlist | — |

### Authentication (Optional)

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| `POST` | `/api/auth/signup` | Create account | `{ name, email, password }` |
| `POST` | `/api/auth/login` | Login | `{ email, password }` |
| `GET` | `/api/auth/me` | Get profile | Header: `Authorization: Bearer <token>` |

**Note:** All cart/order/wishlist endpoints identify the user via the `X-User-Id` header. The default user ID is `default-user-id-001`.

---

## 🎨 UI/UX Design Patterns

The application replicates Flipkart's visual design language:

| Element | Implementation |
|---------|---------------|
| **Primary Blue** | `#2874F0` — Header, buttons, links |
| **Action Orange** | `#FB641B` — Buy Now, CTAs |
| **Rating Green** | `#388E3C` — Rating badges, in-stock, savings |
| **Background** | `#F1F3F6` — Page background |
| **Typography** | Roboto font family |
| **Header** | Blue top bar (logo + search + actions) + white category bar |
| **Product Cards** | Image, brand, title, rating badge, price, discount, assured badge |
| **Price Display** | ₹Price  ~~₹MRP~~  XX% off |
| **Cart Sidebar** | PRICE DETAILS — Price, Discount, Delivery, Total |
| **Checkout** | Step-by-step accordion (Login → Address → Summary → Payment) |
| **Footer** | Dark 4-column layout (About, Help, Consumer Policy, Social) |

---

## 📝 Assumptions & Design Decisions

1. **Default User**: A pre-seeded user (`default-user-id-001`) is assumed logged in. The auth middleware falls back to this user if no JWT is provided, ensuring all features work without login.

2. **No Login Required**: The authentication system (JWT signup/login) exists as infrastructure but is not required for any core feature. This matches the evaluation criteria.

3. **Product Images**: Images are sourced from Unsplash (always accessible, no CORS restrictions) for electronics/fashion/home/appliances, and Amazon CDN for book covers.

4. **Payment Simulation**: Only Cash on Delivery is implemented. No real payment gateway integration.

5. **Email in Development**: Uses [Ethereal](https://ethereal.email/) fake SMTP for testing. Configure real SMTP credentials in `.env` for production.

6. **Sample Data**: Database is seeded with **21 products** across **6 categories** (Mobiles, Electronics, Fashion, Home & Furniture, Appliances, Books).

7. **Price in INR**: All prices are in Indian Rupees (₹) formatted with Indian number system (lakhs/crores separators).

---

## 🚀 Deployment Guide

### Production Build

```bash
# Frontend — build static files
cd frontend
npm run build
# Output: frontend/dist/

# Backend — runs directly with Node.js
cd backend
node src/index.js
```

### Environment Variables (Production)

```env
DATABASE_URL="postgresql://user:pass@db-host:5432/flipkart_clone"
PORT=3001
NODE_ENV=production
JWT_SECRET="strong-random-secret-key"
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Deploy with Nginx (VPS)

```nginx
# /etc/nginx/sites-available/flipkart-clone
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend — serve static build
    location / {
        root /var/www/flipkart-clone/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API — reverse proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Process Management (PM2)

```bash
# Install PM2 globally
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start src/index.js --name flipkart-api

# Save PM2 config for auto-restart
pm2 save
pm2 startup
```

---

## 🧪 Testing Checklist

| Feature | Test | Expected Result |
|---------|------|-----------------|
| Homepage | Open `/` | Product grid with images, filters, search |
| Search | Type "iPhone" in search | Filtered products matching query |
| Category | Click "Mobiles" in sidebar | Only mobile products shown |
| Product Detail | Click any product | Image carousel, specs, price, buttons |
| Add to Cart | Click "ADD TO CART" | Item appears in cart |
| Cart | Navigate to `/cart` | Items with quantity controls, price summary |
| Checkout | Click "PLACE ORDER" | 4-step form with address validation |
| Order Success | Complete checkout | Order ID, status tracker, item list |
| Order History | Navigate to `/orders` | List of past orders |
| Wishlist | Click heart icon | Product saved, toggleable |
| Responsive | Resize browser | Layout adapts to mobile/tablet/desktop |

---

## 👤 Author

Built as a full-stack e-commerce assessment project demonstrating:
- React.js SPA with complex state management
- RESTful API design with Express.js
- PostgreSQL database design with Prisma ORM
- Responsive UI replicating a production-grade e-commerce platform
- Clean code architecture with separation of concerns

---

## 📄 License

This project is built for educational and assessment purposes.
