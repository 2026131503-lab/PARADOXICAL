# PARADOXICAL — V9.9.8

IMS566 Advanced Web Design Development and Content Management. Independent Malaysian streetwear resale academic prototype for local and international brands.

## Features
- Customer registration, login, catalogue, filters, wishlist, bag, checkout, order history, profile and seller submissions.
- Admin business overview, analytics, inventory, orders, customers and submission review.
- Responsive desktop, tablet and mobile interfaces.
- Supabase integration; checkout and tracking are academic simulations, not real payments or courier services.

## Run locally
Open the project folder in VS Code and start Live Server on `index.html`. Existing V9.9.7 users do not need a new SQL migration. Retain the working public Supabase configuration. Never publish service-role keys or private passwords.

## Login testing
Use an existing configured admin account or register a customer account. Local demo credentials: `demo@paradoxical.my` / `demo123` (cloud operations unavailable in local demo). Admin credentials should be supplied privately.

## Source code guide
HTML files in the root define individual pages. `css/` contains stylesheets, `js/` contains application modules, and `assets/` contains media. Bootstrap vendor CSS is intentionally left unchanged. Existing SQL migration files are retained for compatibility.

### JavaScript modules
- `app.js` — Application startup and shared event handlers.
- `archive91.js` — Storefront archive and category presentation.
- `business.js` — Business activity and analytics.
- `charts.js` — Chart rendering helpers.
- `cloud.js` — Supabase communication.
- `customer81.js` — Customer profile and shopping features.
- `management.js` — Administrative management views.
- `messages.js` — Submission messaging.
- `mobile997.js` — Responsive table accessibility and mobile labels.
- `motion999.js` — Interface motion effects.
- `navigation.js` — Navigation and dropdown controls.
- `products.js` — Initial product catalogue.
- `router.js` — Page routing.
- `state.js` — Shared application state.
- `store-editor.js` — Product editing controls.
- `unified99.js` — Shared interface layout enhancements.
- `views.js` — Page rendering functions.
- `cloud-config.js` — Supabase public configuration.

## Technologies
HTML, CSS, JavaScript, Bootstrap 5, Chart.js and Supabase.

## Deployment
Upload project contents to GitHub and enable GitHub Pages from the main branch root. Add the actual repository and live URLs before submission. Configure Supabase redirect URLs as required.

## Maintenance
V9.9.8 is a readability-only revision of V9.9.7. Historical setup and version notes are in `CHANGELOG-legacy.md` and `README-legacy.md`. Browser and cloud integration should be tested before submission.
