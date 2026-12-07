# Marigold Market – Online Shopping System

React (Vite) + Django REST Framework + SQL (SQLite by default, MySQL optional).
UI libraries: react-icons, framer-motion, react-hot-toast, react-router, axios.

## Run it

**1. Backend** (Python 3.10+)
```bash
cd backend
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed          # sample data + admin user (admin / Admin@12345)
python manage.py runserver     # http://127.0.0.1:8000
```

**2. Frontend** (Node 18+)
```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173
```

### Use MySQL instead of SQLite
```bash
pip install mysqlclient
export DB_ENGINE=mysql DB_NAME=marigold_market DB_USER=root DB_PASSWORD=yourpass DB_HOST=127.0.0.1
python manage.py migrate && python manage.py seed
```
(Create the empty database first: `CREATE DATABASE marigold_market;`)

## Logins
- Admin: `admin` / `Admin@12345` (opens the Admin dashboard; also works at http://127.0.0.1:8000/admin/)
- Customer: register on the site.

## 12 compulsory requirements → where they live
| # | Requirement | Where |
|---|---|---|
| 1 | Home page | `pages/Home.jsx` |
| 2 | Registration | `pages/Register.jsx`, `POST /api/auth/register/` |
| 3 | Login / Logout | `pages/Login.jsx`, Navbar logout, JWT in `AuthContext` |
| 4 | User dashboard | `pages/Dashboard.jsx` (+ admin: `admin/AdminDashboard.jsx`) |
| 5 | Add records | Add to cart, checkout, add product/category (admin) |
| 6 | View records | Products, product detail, cart, my orders, admin tables |
| 7 | Update records | Cart quantity, edit product/category, order status |
| 8 | Delete records | Remove cart item, delete product/category/order |
| 9 | Database connectivity | `backend/config/settings.py`, models in `shop/models.py` |
| 10 | Form validation | Client-side in every form + server-side in `serializers.py` |
| 11 | Responsive design | `index.css` (mobile menu, fluid grids, breakpoints) |
| 12 | Basic admin panel | `/admin` React panel + Django admin (`shop/admin.py`) |

## Page → CRUD map (project spec)
| Page | CRUD | File |
|---|---|---|
| Shopping Home | R | `Home.jsx` |
| Product List | R | `Products.jsx` (search + category filter) |
| Product Details | R | `ProductDetail.jsx` |
| Shopping Cart | C R U D | `Cart.jsx` |
| Checkout | C | `Checkout.jsx` (creates order, reduces stock, clears cart) |
| My Orders | R | `MyOrders.jsx` |
| Product Management | C R U D | `admin/ManageProducts.jsx` |
| Category Management | C R U D | `admin/ManageCategories.jsx` |
| Order Management | R U D | `admin/ManageOrders.jsx` |

## API summary
`/api/auth/register|login/` · `/api/categories/` · `/api/products/?category=&search=` · `/api/cart/` ·
`/api/orders/` (POST = checkout, PATCH status = admin) · `/api/stats/me/` · `/api/stats/admin/`
Writes to products/categories/orders-status/delete are admin-only (enforced in `views.py`).
