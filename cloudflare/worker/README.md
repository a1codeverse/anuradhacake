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
