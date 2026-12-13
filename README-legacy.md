# PARADOXICAL V4 — Admin and HTTPS-ready edition
Original V3.1 member website and 25 products preserved. Member accounts, orders and checkout remain browser-local academic simulations. Admin image publishing uses a real Supabase backend once configured.

## Cloud setup (required for admin)
1. Create a Supabase project. In SQL Editor run supabase-setup.sql once.
2. Authentication > Users > Add user. Create admin@paradoxical.my with a strong unique password of your choice; confirm the user. Copy its UUID. Disable public signups in Supabase Auth settings (member demo registration is independent).
3. Run `insert into public.catalogue_admins(user_id) values ('YOUR-ADMIN-UUID');` with the actual UUID.
4. In js/cloud-config.js enter project HTTPS URL and public anon key (not service role or secret key). No admin password belongs in source code.
5. Test admin.html via Live Server. Sign in with the account created above, select a product and image slot, upload and publish. Open shop.html in another browser and reload after signing into the demo account.

## HTTPS hosting
Upload the entire extracted folder to Netlify Drop (https://app.netlify.com/drop) after signing in. Choose a short available site name in project settings, e.g. paradoxical-my. Netlify assigns the HTTPS address; availability is not guaranteed. Alternatively publish via GitHub Pages to meet the assignment requirement. No deployment has been performed.

## Demo member login
 demo@paradoxical.my / demo123. Do not use real personal or payment information. Member accounts are local to each browser. Admin image changes are shared via Supabase. Original images remain available if cloud reads fail. Uploaded images are public catalogue content; do not upload private photos. Old uploaded objects remain in storage; remove unused objects manually in Supabase dashboard. Admin session expires and requires re-login. Backend and mobile browser testing require actual configured hosting.

## V5 upgrade from V4
Run migration-v5.sql in the existing Supabase SQL Editor (do not rerun V4 setup). Copy your existing configured js/cloud-config.js from V4 into V5. Use the same admin email and password on the normal login page. Both roles land on homepage; dashboard remains in navigation. Admin can edit existing listings and photos on shop/home/product pages. Removed photos are removed from the catalogue, not physically deleted from storage. Customer transactions remain local simulations. Legacy anon key is still supported by this build; migrate before Supabase retires it. Test online before replacing the existing deployment. Admin session expires with the access token; sign in again. No new product creation/deletion in this version.

## V6 upgrade
Copy your configured V5 js/cloud-config.js into this folder. Run migration-v6.sql in the existing Supabase SQL editor AFTER migration-v5.sql. Login as administrator, open Shop, select Add product, enter fields and select one or more JPG/PNG/WebP images (2 MB each, max 21). Publish. Existing products and edits remain. New IDs are random positive integers; collisions are rejected. No real payment or shared customer orders. No delete/hide/duplicate yet. Test before deploying.

## V7 upgrade
Copy your existing configured `js/cloud-config.js` from V6 (public anon key only). Run `migration-v7.sql` once on the same Supabase project, after V5 and V6. Do not rerun the initial setup. Existing catalogue rows remain. Admin login uses existing Supabase credentials. Cloud customers sign up and sign in with Supabase Auth; email confirmation depends on project settings. Demo account remains local and does not contribute to shared analytics. Existing local orders/submissions are not migrated. Shared orders are simulated client-reported activity, not verified payments or globally reserved stock. Customer growth counts cloud accounts recorded on first login. About story is editable; video is bundled. Charts use local SVG/CSS rather than an external CDN. Cloud password recovery requires administrator assistance. Test with fictional data only.

## V7.1
Product status uses existing condition field: Brand New or pre-owned rating. No new SQL migration. Copy existing js/cloud-config.js before deploying. Existing records preserved.

## V7.2 submission workflow
Run migration-v7.2.sql after V7. Copy your existing cloud-config.js. Customer cloud accounts submit one required photo (max 1 MB). Admin reviews details, adds remarks, accepts/rejects, then opens a prefilled product editor to publish. Existing submissions without photos require an admin upload. Publication is atomic in the database and duplicate publication is rejected. Uploaded storage objects may remain if publication fails. Demo local submissions do not sync. Test with two cloud accounts before deployment.

## V7.3
Run migration-v7.3.sql once after V7.2. Copy your existing cloud-config.js. Cloud customers can select up to six photos (1 MB each) and remove previews before submission. Open Messages from Submission History; admins use Contact Seller. Threads refresh every 10 seconds while open. Photos in seller replies are included in the publish editor for admin review. Demo accounts cannot send cloud submissions or messages. Existing single-photo records remain supported. Test with two separate authenticated accounts before deployment. SQL and live integration require testing on your Supabase project.

## V7.4
Run migration-v7.4.sql after V7.3. Copy your existing js/cloud-config.js. Multiple chat attachments accumulate across file selections (six per message, 1 MB each), with preview/removal. Notifications poll every ten seconds and read receipts are stored in Supabase; old messages initially count as unread. Admin navigation combines unread messages and pending submissions. Customer Messages links to submission history. Catalogue image framing is standardized with extra inset for OPT blue (ID 18). No push notifications. Test with two cloud accounts before deployment.

### V7.5
Run migration-v7.5.sql after V7.4. New cloud registrations save full_name in Auth metadata. Conversation display names are retrieved through an access-checked RPC; existing accounts without metadata fall back to their email username. Brand autocomplete accepts custom names and remembers successfully submitted brands locally. Description is optional. Copy your existing cloud-config.js before deploying.
