CREATE TABLE IF NOT EXISTS site_offers (
  offer_id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_offers_sort ON site_offers(sort_order, offer_id);
