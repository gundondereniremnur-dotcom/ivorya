-- Ivorya Cafe - Cloudflare D1 Schema
-- Access Control Policy (Enforced at Workers API Boundary):
--   Public (Unauthenticated):
--     - READ  products (available = 1)
--     - READ  reviews
--     - WRITE reviews (validated: 1..5 rating, 5..500 chars)
--     - WRITE orders (server-calculated totals; card details NEVER stored)
--     - READ  reservations availability (aggregated seat counts only, no PII)
--     - WRITE reservations (atomic hourly capacity check)
--     - WRITE contact_messages
--   Admin (HMAC-SHA256 HttpOnly Session Required):
--     - FULL CRUD products
--     - READ / UPDATE status orders
--     - READ / UPDATE status reservations
--     - READ / DELETE reviews

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK(category IN ('coffee', 'dessert', 'breakfast', 'cold')),
  price REAL NOT NULL CHECK(price >= 0),
  description TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  allergens TEXT NOT NULL DEFAULT '',
  allergens_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0 CHECK(featured IN (0, 1)),
  available INTEGER NOT NULL DEFAULT 1 CHECK(available IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  order_type TEXT NOT NULL DEFAULT 'pickup' CHECK(order_type IN ('pickup', 'table', 'delivery')),
  notes TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL,
  total_amount REAL NOT NULL CHECK(total_amount >= 0),
  payment_method TEXT NOT NULL DEFAULT 'card_demo',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'preparing', 'completed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  reservation_date TEXT NOT NULL,
  reservation_time TEXT NOT NULL,
  party_size INTEGER NOT NULL CHECK(party_size >= 1 AND party_size <= 12),
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'preparing', 'completed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category, available);
CREATE INDEX IF NOT EXISTS idx_reservations_slot ON reservations(reservation_date, reservation_time);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_created ON reviews(created_at);
