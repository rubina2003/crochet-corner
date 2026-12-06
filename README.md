# Crochet Corner

**Crochet Corner** is a handmade crochet e-commerce storefront based in Kathmandu, Nepal, featuring 48 handcrafted crochet products priced in Nepalese Rupees (NPR) across six collections.

Built with a **React + Vite** single-page application in the repository root, backed by a **PHP 8.2 REST API** (`api/`) and a **MariaDB / MySQL** database (`database/schema.sql`).

---

## Tech Stack

- **Frontend:** React 19, React Router 7, Vite 6, CSS3, Font Awesome 6 (CDN)
- **Backend:** PHP 8.2+ (PDO with prepared statements & session cookies)
- **Database:** MariaDB / MySQL (`crochet_corner` schema)

---

## Features & Pages

- **Home (`/`)** — Hero banner, Featured Best Sellers, home category highlights, and About preview.
- **Shop (`/shop`) & Category Catalog (`/shop/:slug`)** — All 6 collections (`accessories`, `toys`, `bags`, `hats`, `decors`, `keychains`) loaded dynamically from the database, with image zoom modal, wishlist toggle, and add-to-cart actions.
- **Cart & Checkout (`/cart`)** — Quantity adjustments, item removal, live subtotal/total in NPR, order placement saved to MariaDB (`orders` & `order_items`), and order history for logged-in users. Guest carts persist in `localStorage` and sync into the database upon login/registration.
- **Wishlist (`/wishlist`)** — Saved products with one-click move-to-cart and removal (database-synced when logged in, `localStorage` for guests).
- **Authentication (`/login`, `/register`)** — Session-cookie-based login and registration with bcrypt/Argon2 password hashing (`password_hash`).
- **About (`/about`) & Contact (`/contact`)** — Brand story and customer inquiry form persisted to `contact_messages`.

---

## Project Structure

```text
crochet-corner/
├── README.md
├── index.html
├── package.json
├── vite.config.js
├── scripts/
│   └── start-php.mjs      # Launches PHP built-in server on 127.0.0.1:8000
├── database/
│   └── schema.sql         # 8 tables + 6 categories + 48 products seed data
├── api/
│   ├── config/
│   │   ├── db.php         # PDO MySQL connection (env-configurable)
│   │   └── bootstrap.php  # JSON helpers, CORS, session setup
│   ├── auth.php           # GET ?action=me, POST ?action=register|login|logout
│   ├── categories.php     # GET categories (?featured=1, ?slug=...)
│   ├── products.php       # GET products (?category=..., ?featured=1, ?q=..., ?id=...)
│   ├── cart.php           # Authenticated GET/POST/PUT/DELETE cart items
│   ├── wishlist.php       # Authenticated GET/POST/DELETE wishlist items
│   ├── orders.php         # POST place order (guest/user), GET user order history
│   └── contact.php        # POST contact message
├── public/
│   └── images/            # 54 product, banner, logo, and editorial assets
├── src/
│   ├── api/client.js
│   ├── components/        # Header, Footer, Layout, ProductCard, ImageModal, Toast
│   ├── context/           # AuthContext, StoreContext
│   ├── pages/             # Home, Shop, Category, About, Contact, Cart, Wishlist, Login, Register
│   ├── styles/            # global.css, auth.css
│   ├── App.jsx
│   └── main.jsx
```

---

## Getting Started

### 1. Import the Database

Ensure MySQL / MariaDB (e.g., via XAMPP) is running, then import `database/schema.sql`:

```powershell
Get-Content -Raw database/schema.sql | & 'D:\xampp\mysql\bin\mysql.exe' -u root
```

*(Optional)* Configure custom credentials via environment variables before starting the PHP server: `DB_HOST` (default `127.0.0.1`), `DB_PORT` (`3306`), `DB_NAME` (`crochet_corner`), `DB_USER` (`root`), `DB_PASS` (`""`).

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Run Both Servers

Open two terminals in the project root:

**Terminal 1 — Start PHP API (`http://127.0.0.1:8000`):**
```bash
npm run api
```

**Terminal 2 — Start React / Vite Dev Server (`http://localhost:5173`):**
```bash
npm run dev
```

Vite proxies all `/api/*` requests directly to `http://127.0.0.1:8000`.
