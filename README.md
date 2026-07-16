# Kirana Cart — Simple E-commerce Store
CodeAlpha Full Stack Development Internship — Task 1

A basic e-commerce store with product listings, product detail pages, cart, user auth, and order processing, built with Node.js/Express/MySQL on the backend and vanilla HTML/CSS/JS on the frontend.

## Features
- User registration & login (JWT-based auth, passwords hashed with bcrypt)
- Product listing with category filter + search
- Product detail page with quantity selector and stock display
- Shopping cart (add / update quantity / remove), persisted per user in MySQL
- Checkout with shipping address form
- Order processing: places order, decrements stock, clears cart (done as a DB transaction)
- Order history page

## Tech Stack
- **Backend:** Node.js, Express.js, MySQL (mysql2), JWT, bcryptjs
- **Frontend:** HTML, CSS, vanilla JavaScript (fetch API)

## Project Structure
```
CodeAlpha_EcommerceStore/
├── backend/
│   ├── config/db.js         # MySQL connection pool
│   ├── middleware/auth.js   # JWT verification middleware
│   ├── models/schema.sql    # Database schema
│   ├── routes/              # auth, products, cart, orders
│   ├── seed.js              # Sample product data
│   ├── server.js            # Express app entry point
│   └── .env.example
└── frontend/
    ├── index.html            # Product listing
    ├── product.html          # Product detail
    ├── cart.html
    ├── checkout.html
    ├── login.html / register.html
    ├── orders.html           # Order history
    ├── css/style.css
    └── js/                   # api.js, main.js, product.js, cart.js, checkout.js, auth.js, orders.js
```

## Setup Instructions

### 1. Database
Install MySQL locally if you don't have it, then run:
```bash
mysql -u root -p < backend/models/schema.sql
```
This creates the `kirana_cart` database and all tables.

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and fill in your MySQL password and a random `JWT_SECRET`.

Seed sample products:
```bash
npm run seed
```

Start the server:
```bash
npm start
```
The API runs at `http://localhost:5000`.

### 3. Frontend
The frontend is plain HTML/CSS/JS — no build step. Easiest way to serve it:
- **VS Code:** right-click `frontend/index.html` → "Open with Live Server", or
- **Python:** `cd frontend && python3 -m http.server 5500`, then open `http://localhost:5500`

If your backend runs on a different port, update `API_BASE` in `frontend/js/api.js`.

## API Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Log in, returns JWT |
| GET | /api/products | No | List products (`?category=`, `?search=`) |
| GET | /api/products/:id | No | Product detail |
| GET | /api/cart | Yes | Get logged-in user's cart |
| POST | /api/cart | Yes | Add item to cart |
| PUT | /api/cart/:cartItemId | Yes | Update quantity |
| DELETE | /api/cart/:cartItemId | Yes | Remove item |
| POST | /api/orders | Yes | Place order (checkout) |
| GET | /api/orders | Yes | Order history |

## Notes for Submission
- Rename this folder / repo to `CodeAlpha_EcommerceStore` before pushing to GitHub (per the task instructions).
- Record a short screen recording walking through: browse products → sign up → add to cart → checkout → view order history.
- Post the video + GitHub link on LinkedIn tagging @CodeAlpha.
