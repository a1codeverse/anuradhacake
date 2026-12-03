CREATE TABLE IF NOT EXISTS site_content (
  content_type TEXT NOT NULL CHECK (content_type IN ('products', 'banners', 'blogs')),
  content_id TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (content_type, content_id)
);

CREATE INDEX IF NOT EXISTS idx_site_content_type_sort
ON site_content(content_type, sort_order);

INSERT OR IGNORE INTO site_content
(content_type, content_id, payload_json, sort_order)
VALUES
('products','floral','{"id":"floral","name":"Blush Garden Cake","category":"Celebration Cakes","description":"Soft florals, delicate details and a little romance.","image":"pink-floral-cake.webp","tag":"Bestseller","active":true}',1),
('products','chocolate','{"id":"chocolate","name":"Chocolate Cloud Drip","category":"Premium Cakes","description":"A rich chocolate finish topped with creamy swirls.","image":"chocolate-drip-cake.webp","tag":"Chocolate lover","active":true}',2),
('products','pokemon','{"id":"pokemon","name":"Little Explorer Theme Cake","category":"Theme Cakes","description":"A playful custom creation for a big little day.","image":"pokemon-theme-cake.jpeg","tag":"Made to order","active":true}',3),
('products','boss','{"id":"boss","name":"Little Boss Celebration","category":"Theme Cakes","description":"A fun character-inspired cake for the star of the day.","image":"boss-baby-theme-cake.jpeg","tag":"Custom theme","active":true}',4),
('products','halfhalf','{"id":"halfhalf","name":"The Two-Tone Classic","category":"Premium Cakes","description":"A beautiful blend of chocolate and vanilla finishes.","image":"half-chocolate-vanilla-cake.jpeg","tag":"Signature look","active":true}',5),
('products','rosette','{"id":"rosette","name":"Vanilla Rosette Cake","category":"Celebration Cakes","description":"Classic white frosting with elegant piped rosettes.","image":"vanilla-rosette-cake.jpeg","tag":"Timeless","active":true}',6),
('products','cherry','{"id":"cherry","name":"Cherry & Cream Cake","category":"Celebration Cakes","description":"Cloud-soft cream, cherries and a golden finish.","image":"white-cherry-cake.jpeg","tag":"Celebration pick","active":true}',7),
('products','oreo','{"id":"oreo","name":"Cookies & Cream Drip","category":"Premium Cakes","description":"Chocolate drip, cookie crunch and creamy frosting.","image":"oreo-drip-cake.jpeg","tag":"Fan favourite","active":true}',8),
('products','birthday','{"id":"birthday","name":"Sweet Little Birthday","category":"Celebration Cakes","description":"A personal message and a cake made for the moment.","image":"heart-message-cake.jpeg","tag":"Personalised","active":true}',9),
('products','cricket','{"id":"cricket","name":"Match Day Theme Cake","category":"Theme Cakes","description":"A cricket-inspired design for the biggest fan.","image":"cricket-theme-cake.jpeg","tag":"Custom theme","active":true}',10),
('products','mug','{"id":"mug","name":"Coffee Mug Cake","category":"Theme Cakes","description":"A playful coffee-inspired cake for a special surprise.","image":"coffee-mug-cake.jpeg","tag":"Quirky favourite","active":true}',11),
('products','tea','{"id":"tea","name":"Almond Tea Cake","category":"Desserts & More","description":"A homely tea-time favourite with a nutty finish.","image":"dry-fruit-tea-cake.jpeg","tag":"Tea time","active":true}',12),
('products','choccream','{"id":"choccream","name":"Classic Chocolate Cream","category":"Premium Cakes","description":"A rich cocoa cake with a smooth, classic finish.","image":"chocolate-cream-cake.jpeg","tag":"Chocolate classic","active":true}',13),
('products','fruittea','{"id":"fruittea","name":"Fruit Tea Cake","category":"Desserts & More","description":"A lovely tea-time bake with a generous fruit finish.","image":"fruit-tea-cake.jpeg","tag":"Tea time","active":true}',14),
('banners','hero-1','{"id":"hero-1","slot":"hero","name":"Anniversary","eyebrow":"CLASSIC CELEBRATIONS","line1":"A little romance","line2":"in every layer.","copy":"Elegant rosettes, soft vanilla layers and thoughtful finishing touches.","image":"vanilla-rosette-cake.jpeg","position":"center 48%","link":"#cakes","cta":"Explore celebration cakes","enabled":true}',1),
('banners','hero-2','{"id":"hero-2","slot":"hero","name":"Custom Cake Studio","eyebrow":"TWO FLAVOURS, ONE MOMENT","line1":"A little choice","line2":"for every sweet tooth.","copy":"Beautifully balanced flavours for the people who cannot pick just one.","image":"half-chocolate-vanilla-cake.jpeg","position":"center 48%","link":"#cakes","cta":"Find your favourite","enabled":true}',2),
('banners','hero-3','{"id":"hero-3","slot":"hero","name":"Cakes & Desserts","eyebrow":"MADE FOR CHOCOLATE LOVERS","line1":"A little chocolate","line2":"goes a long way.","copy":"Rich chocolate, creamy swirls and a glossy drip for the sweetest celebrations.","image":"chocolate-drip-cake.webp","position":"center 50%","link":"#cakes","cta":"Explore chocolate cakes","enabled":true}',3),
('banners','hero-4','{"id":"hero-4","slot":"hero","name":"Everyday Celebrations","eyebrow":"FLOWERS, COLOUR & JOY","line1":"A little beauty","line2":"in every detail.","copy":"Delicate floral touches and soft colours, made for memorable moments.","image":"pink-floral-cake.webp","position":"center 48%","link":"#studio","cta":"Create a floral cake","enabled":true}',4),
('banners','hero-5','{"id":"hero-5","slot":"hero","name":"Birthday","eyebrow":"SWEET MOMENTS TO SHARE","line1":"Make a wish.","line2":"We will make it sweeter.","copy":"Fresh cream, pretty details and a cake that makes the whole table smile.","image":"white-cherry-cake.jpeg","position":"center 48%","link":"#studio","cta":"Design your cake","enabled":true}',5);
