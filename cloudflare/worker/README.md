# Anuradha's Cakes API (Cloudflare Worker)

This Worker connects the GitHub Pages site to the existing Cloudflare D1 database.

## D1 configuration required before first deploy

1. Open Cloudflare Dashboard → Storage & databases → D1 SQL Database.
2. Open the database named `anuradha_cakes_db`.
3. On its Overview page, copy the **Database ID**.
4. Replace `PASTE_YOUR_D1_DATABASE_ID_HERE` in `wrangler.jsonc` with that ID.
5. Keep the binding name as `DB`. The Worker reads the database through `env.DB`.

The `cake_orders` table was created in the D1 console. The migration in `migrations/0001_create_cake_orders.sql` repeats the table definition with `IF NOT EXISTS`, so it is safe to use as the project's schema reference.

## Connect this folder to Cloudflare Workers Builds

When importing the repository in Cloudflare:

- Git repository: `a1codeverse/anuradhacake`
- Branch: `main`
- Root directory: `cloudflare/worker`
- Deploy command: `npx wrangler deploy`

Do not change the GitHub Pages build/source settings for the website at the repository root. Workers Builds should point only to this subfolder.

## API routes

- `GET /api/health` — confirms that the Worker can see the D1 database and `cake_orders` table.
- `POST /api/orders` — accepts a JSON customer enquiry and stores it in D1.

Example request body:

```json
{
  "customer_name": "Customer name",
  "phone": "919876543210",
  "email": "customer@example.com",
  "delivery_date": "2026-12-25",
  "design": {
    "flavour": "Chocolate",
    "shape": "Heart",
    "message": "Happy Birthday"
  },
  "preview_image_url": "https://images.example.com/cake-preview.webp",
  "notes": "Please confirm the final price."
}
```

The public API intentionally has no route to list or read customer orders. A private owner dashboard with authentication must be added before exposing order records. CORS is restricted to the current GitHub Pages origin; CORS is not an authentication system.

## Local validation

Run `npm install`, then `npm run check`.


## Secure Cloud Orders owner desk

The Owner Studio includes a Cloud Order Desk. Customer order listing and status updates require an owner sign-in. The Worker issues a six-hour HMAC-signed bearer session; the browser keeps it in session storage.

### Configure these two secrets before using owner login

In Cloudflare Dashboard:

1. Open **Workers & Pages** → **anuradha-cakes-api** → **Settings**.
2. Under **Variables and Secrets**, choose **Add** → **Secret**.
3. Add \`ADMIN_PASSWORD\` with a strong password of at least 16 characters.
4. Add \`SESSION_SECRET\` with a separate random secret of at least 32 characters. Generate it with a password manager.
5. Save/deploy the Worker so the secrets become active.

Do not place either value in GitHub, \`config.js\`, or browser JavaScript. Do not share these secrets in chat.

Open \`https://a1codeverse.github.io/anuradhacake/admin.html\`, sign in with \`ADMIN_PASSWORD\`, then use **Cloud order desk** to view the latest 100 enquiries, search/filter, contact the customer on WhatsApp, and update order status. The session expires after six hours. The older product/banner/blog preview tools still save to browser local storage and are not yet a shared cloud CMS.

API routes:
- \`POST /api/admin/login\` — verifies owner password and issues a signed session.
- \`GET /api/admin/orders\` — requires a valid owner bearer token.
- \`PATCH /api/admin/orders/:id/status\` — requires a valid owner bearer token.


## First-time website content setup

Before using the Website Content Manager, open Cloudflare D1 → \`anuradha_cakes_db\` → **Console**, then run the SQL in \`migrations/0002_site_content.sql\` once. It creates the shared \`site_content\` table and seeds the current 14 products and five homepage banners. \`INSERT OR IGNORE\` makes the seed safe to re-run without overwriting owner edits.

After the migration is applied and the Worker redeploys, the public website reads products, hero/seasonal banners and published blogs from \`GET /api/site-content\`. Owner edits use the authenticated \`/api/admin/content\` endpoints and are shared across every visitor device.

The Website Content Manager can select existing website photos by filename or use a public HTTPS image URL. Direct file upload to Cloudflare storage is a separate integration and is not part of this version.


The Wrangler `name` field must match the Cloudflare Worker project connected to Workers Builds. This repository is configured for the existing Worker name `anuradhacake`.


## Special Offers Manager

The Owner Studio has a Special Offers tab. Owners can set a title, offer label/discount, description, image, start/end dates, button text/link, and enable/featured state. Offers appear in the highlighted public Offers section only while enabled and within their validity dates. Owners can edit, hide or delete them.

Apply `migrations/0003_site_offers.sql` in D1 once before this Worker version deploys. Offers use a dedicated `site_offers` table.

Customer enquiries are sent to WhatsApp only and are not saved as order records in D1. Order list/status API routes are removed from the owner panel.


## Upload images from the Owner Studio (Cloudinary)

The five image-enabled CMS forms (products, homepage banners, seasonal banners, offers and blog covers) include a local-device file upload control. Images must be JPG, PNG, WEBP, GIF or AVIF and no larger than 8 MB.

The authenticated Worker validates the file signature, creates a signed Cloudinary Upload API request, and proxies the image to the Cloudinary account. The Cloudinary API secret remains only in a Cloudflare Worker secret and is never sent to the browser.

Add these Worker runtime variables/secrets under **Settings → Variables and Secrets → Production**:
- `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name (plain variable is sufficient).
- `CLOUDINARY_API_KEY` — Cloudinary API key (plain variable is sufficient).
- `CLOUDINARY_API_SECRET` — Cloudinary API secret (must be a Secret).

No R2 bucket or R2 binding is needed for this upload flow.
