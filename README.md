# Anuradha's Cakes — Website starter

A responsive bakery website built around the supplied Anuradha's Cakes logo and original product photographs.

## Run locally

The recommended way to preview the site is through a local web server (browser storage and the owner preview work more reliably over localhost). Run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Before publishing

1. Open `config.js` and add the official WhatsApp number in international format, e.g. `919876543210` (digits only). Do not use a personal number without the owner's approval.
2. Confirm the Indore branch address and check the supplied Jabalpur address.
3. Confirm product names, flavours, prices, availability, dietary/allergen information and branch contacts with the owner. No prices are displayed at present.
4. Deploy the whole folder to a static host such as Netlify or GitHub Pages.

## Current working features

- Five homepage slides: anniversary, custom cake studio, cakes and desserts, everyday celebrations, and birthday.
- Smooth auto-rotation plus previous/next and slide-dot controls.
- Cake gallery with category filters and enquiry-to-studio actions.
- Custom cake brief form with flavour, weight, shape, finish, occasion, colour, message, preferred branch, date and reference-photo selection.
- WhatsApp message generation once the official number is entered in `config.js`.
- Simple client-side visual concept preview (explicitly not AI-generated).
- Product enquiry links, dessert gallery, brand story and two branch cards.
- Owner Studio can add new products, edit existing product names/details, hide/show or remove items, and edit all five permanent homepage slide headlines/photos.
- `admin.html` provides a local preview dashboard for product visibility/renaming and scheduled seasonal banners.

## Important production work still required

This delivery is a front-end website prototype, not a complete production platform. Browser local storage is device-specific and is not a secure multi-user content-management system. Before a public launch with owner management and customer data, connect:

- Authenticated owner login and role-based access.
- Database-backed products, permanent banners, seasonal banners, enquiries and branch settings.
- Cloud image storage with upload validation and image optimisation.
- A secure server/API function for AI cake image generation. Keep API keys on the server; never expose them in browser JavaScript.
- A WhatsApp Business number and any required approved messaging setup.
- Production checks for privacy notice, consent, retention, spam protection and form validation.

The AI image generation feature is intentionally not represented as active; the current on-page concept preview is a simple CSS illustration. No fake AI image or fake confirmed order is generated.
