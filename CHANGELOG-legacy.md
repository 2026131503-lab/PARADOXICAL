# V8.9.1 update
Customer stock feedback uses Few left in stock (1-3) or In stock (4+). No new SQL migration is required when upgrading from V8.9. Copy your existing js/cloud-config.js.

# PARADOXICAL V8.6 — Navigation Cleanup
IMS566 Advanced Web Design Development and Content Management. Academic streetwear resale prototype; no actual payments or fulfillment.

## Upgrade from V7.5
1. Back up the existing Supabase project and local website folder.
2. Run only `migration-v8.sql` in the existing project's SQL Editor after V7.5 migrations. Do not reset the database.
3. Copy your working V7.5 `js/cloud-config.js` into this folder. Use only the public anon key, never service-role credentials.
4. Open this folder in VS Code, start Live Server on index.html, and hard refresh Chrome.
5. Sign in using your existing Supabase admin account. Admin lands on Dashboard. Existing customer accounts remain unchanged.

## Features
Admin dashboard (Chart.js with SVG fallback), inventory search/archive/restore/duplicate/featured products/bulk archive, product descriptions and measurements, simulated order fulfillment and tracking, customer activity directory, content editor, submission review and publishing, multi-photo messaging and unread badges. Customers have a profile, order tracking, wishlist, bag and submissions.

## Login testing
Admin: existing configured Supabase admin account; password supplied privately by project owner. Customer: existing confirmed Supabase account or register. Local demo: demo@paradoxical.my / demo123 (fictional only; cloud operations unavailable). Do not publish admin credentials in this repository.

## Technology
HTML, CSS, JavaScript, Bootstrap 5, Chart.js 4.4.7 CDN, Supabase Auth/PostgREST/Storage with RLS. Existing migration history and original assets retained. See README-legacy.md for historical setup instructions, not current upgrade instructions.

## Deployment
Upload folder contents to GitHub, enable Pages from main branch root in Settings > Pages, and test the resulting URL. Add your real repository and Pages URLs here before submission. Configure Supabase allowed redirect URLs as applicable.

## Limitations
Demo checkout does not reserve shared stock or process payments. Customer directory reflects recorded activity, not every registered account. Archive is reversible; permanent deletion is not implemented. Password recovery, cross-device wishlist/bag, advanced submission tracking, and full CMS media editing remain future work. Chart.js requires network access; SVG fallback remains available. Cloud migration and browser end-to-end testing must be completed by project owner.

## V8.1 customer update
Run migration-v8.1.sql after V8.0. Copy your existing js/cloud-config.js into this folder before deploying. Account avatar and contact details are saved to authenticated user metadata (demo accounts use browser storage). Login email is displayed read-only; verified email changes are not implemented. Use fictional personal details. Admin sizes and quantities use one line per size, e.g. S:2, M:3 on separate lines. Existing single-size products remain compatible. Stock deduction is local demo simulation, not shared reservation; no real payments. Back navigation uses same-origin referrer with safe fallback and saves shop filters locally. 

## V8.2
Dynamic size rows, custom size names, removal and per-size availability. Uses the existing V8.1 variants JSONB column; no new migration required if V8.1 is installed. Copy your existing cloud-config.js before deploying. Checkout stock remains a local simulation.

## V8.3
Customer product size tiles replace the dropdown. Explicit size selection is required; unavailable sizes are disabled. No new SQL migration.

## V8.6
Upgrade from V8.5: copy existing js/cloud-config.js. No new SQL migration. Removed the redundant admin management button row and standalone Content Management page. Management dropdown retains Inventory, Orders and Customers; Customer Submissions remains in main navigation. About story editing and existing saved content remain intact.

## V8.7
Customer logout is in the account dropdown. Submission messages remain accessible per submission; unread counts appear on Sell your piece and My submissions. Both submission pages share the Sell your piece heading. No new migration required.

## V8.8
Run migration-v8.8.sql once for listing timestamps. Existing products without timestamps use descending ID as a fallback (not verified chronological order). Available stock is the sum of enabled size quantities; low stock means 1–3 units. Demo checkout does not reserve or decrement shared stock. Admin saves are read back from Supabase before confirmation. Copy your existing public cloud-config.js.

## V8.9 purchase button fix
Single size selection handler updates button text, disabled state and stock feedback together. No new SQL migration; retain existing cloud-config.js.

### V8.9.2 order tracking
Run migration-v8.9.2.sql in Supabase SQL Editor after existing migrations. Existing statuses are mapped to the new vocabulary. Save an order status as admin to assign an immutable internal tracking reference if absent (except cancelled orders). Existing tracking references are preserved. Customers see the reference and status in Account > Order history after reopening or refreshing the page. No email, courier integration or real shipment is implied. Copy your existing cloud-config.js into js/ before running locally.

### V8.9.3 admin navigation
Admin account dropdown at the right of navigation contains Logout; no admin profile page. Includes V8.9.2 tracking migration. If already applied, no additional SQL is needed. Retain existing cloud-config.js.

## V8.9.4
Business Overview navigation and colored analytics, including order fulfillment pie chart. No additional SQL migration. Existing cloud configuration must be copied from your working installation.

## V8.9.5 performance patch
Parallel startup requests, skip unrelated activity on storefront pages, nonblocking optional Chart.js, eight-second per-request timeout. Copy your existing cloud-config.js. No SQL migration.

## V8.9.6 — Seamless navigation

- Same-document navigation for authenticated storefront and admin routes.
- Browser history and in-app back navigation; full reload for authentication and unsupported routes.
- Existing screen stays visible while required activity records load. Activity reads are reused for up to 15 seconds; catalogue is retained for the current document session. Reload to fetch external catalogue changes.
- Initial content area reserves space to reduce footer jumps. No new database migration.
- Source formatting improved using a syntax-aware JavaScript printer and CSS parser; third-party Bootstrap remains minified.
- Test login, admin and customer navigation, back/forward, product editing, checkout and logout in Chrome with the configured Supabase project before deployment.

## V8.9.7

- Admin login opens Homepage.
- Admin identity is inside the profile dropdown.
- Back control is in the shared header, using the existing History API router.
- Compact monochrome navigation styling.

## V8.9.8
Run migration-v8.9.8.sql in Supabase SQL Editor before using Remove. Removal permanently deletes unpublished submissions and their messages. Undo Approval returns accepted submissions to pending.

## V8.9.9 — Motion & Depth
Local campaign GIF derived from existing campaign video, scroll entrance effects and shared card surfaces. No new database migration; retain V8.9.8 migration.

## V8.9.10 — Compact footer

Reduced global footer padding, logo width and paragraph spacing. No database or JavaScript changes.

## V9.1 — Urban Archive and analytics
Simulated analytics are fictional, fixed through 2026-12-12 and separate from recorded Supabase activity. Use the source tabs and period selector; CSV exports identify simulated records. No new migration. Storefront includes category links, horizontal collection and bag drawer.

## V9.2 — The Streetwear Archive
Product hero restored, marquee below hero, repeated GIFs removed from homepage, and fictional editorial About story with local garment imagery and scroll entrance effects. Existing cloud configuration and analytics retained.

## V9.3 — Local Roots, Global Culture
About now positions PARADOXICAL as an independent retailer and reseller of Malaysian and international streetwear. Existing editorial product photography and scroll animations are retained. Creative copy is illustrative; no invented partnerships or operating history.

## V9.4 — Hero alignment

Local transparent campaign assets, shared grey canvas, no panel gaps, and contained garment alignment. Original catalogue assets are unchanged.

## V9.5 — Lifestyle editorial
Four user-supplied reference photographs are stored locally and used in About. No database changes.

## V9.6
Homepage product grid restored; story teaser uses the existing user-supplied group editorial. External ForceParkBois photo could not be downloaded.

## V9.7
Category editorial banners use local supplied lifestyle photos and category product examples. No database migration.

## V9.9 — Unified Interface
Shared admin card styling, responsive tables, status labels and analytics surfaces. No database migration required.

### V9.9.1
Fixed overlapping sold-out product photos and duplicate card status text. Replaced All Products editorial banner with supplied photograph. No database migration.

### V9.9.2
Customer page styling unified with homepage cards; presentation-only update, no database migration.

### V9.9.3
Added My Orders shortcuts to customer bag menu, bag page and bag drawer. No database migration required.


## V9.9.4 — Responsive device layout
Final responsive CSS layer for phones and tablets, including navigation, product grids, charts, tables, forms and dialogs. No database migration required.

### V9.9.6
Removed order shortcuts from account/profile; Bag retains My Orders. Fixed status chip collision with Bootstrap progress class and long tracking reference wrapping. No database changes.

## V9.9.7 mobile and tablet
Responsive navigation, mobile table cards with original column labels, stacked forms and charts, and touch-sized controls. No database or business logic changes. Use the existing public Supabase configuration. To access on a phone, deploy via HTTPS (GitHub Pages) or use a reachable LAN development server; localhost on a phone is the phone itself.
