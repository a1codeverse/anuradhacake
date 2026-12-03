CREATE TABLE IF NOT EXISTS cake_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  delivery_date TEXT,
  design_json TEXT NOT NULL,
  preview_image_url TEXT,
  notes TEXT,
  order_status TEXT DEFAULT 'New',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cake_orders_created_at
ON cake_orders(created_at);
