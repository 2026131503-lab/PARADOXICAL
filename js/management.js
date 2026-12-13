/* PARADOXICAL | Administrative management views. */

// V8 management views. Existing Supabase policies enforce admin-only writes.
let inventoryAll = [], contentSettings = {}, inventoryFilter = 'all';
const adminPages = ['inventory', 'manageorders', 'customers'];
Object.assign(pageNames, { inventory: 'inventory', manageorders: 'manage-orders', customers: 'customers', profile: 'profile' });
const table8 = (heads, rows) => `<div class="table-responsive"><table class="table px8-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${heads.length}">No records found.</td></tr>`}</tbody></table></div>`;
const productData = p => Object.fromEntries(['name', 'brand', 'category', 'size', 'condition', 'price', 'stock', 'images', 'archived', 'featured', 'description', 'measurements', 'variants'].map(k => [k, k === 'variants' ? variantsOf(p) : k === 'stock' ? availableStock(p) : p[k] ?? (['archived', 'featured'].includes(k) ? false : '')]));
async function updateProduct8(p, patch) { await cloudRequest('/rest/v1/catalogue_edits?on_conflict=product_id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ ...productData(p), ...patch, product_id: p.id }) }, adminToken); Object.assign(p, patch); }
function inventoryView() { return section('Inventory', `<div class="bi-kpis">${[['Total', inventoryAll.length], ['Available', inventoryAll.filter(p => !p.archived && availableStock(p) > 0).length], ['Sold Out', inventoryAll.filter(p => !p.archived && availableStock(p) === 0).length], ['Low Stock', inventoryAll.filter(p => !p.archived && availableStock(p) > 0 && availableStock(p) <= 3).length], ['Archived', inventoryAll.filter(p => p.archived).length]].map(([k, v]) => `<div class="panel"><small>${k}</small><div class="metric">${v}</div></div>`).join('')}</div><div class="px8-tools"><input id="invSearch" class="form-control" placeholder="Search name, brand or SKU"><select id="invFilter" class="form-select"><option value="all">All products</option><option value="active">Active</option><option value="archived">Archived</option><option value="sold">Sold out</option><option value="featured">Featured</option><option value="low">Low stock (1–3)</option></select><button class="btnx" data-new-product>+ Add product</button><button class="btnx outline" id="bulkArchive">Archive selected</button></div><div id="invRows"></div>`); }
function drawInventory() { const q = $('#invSearch').value.toLowerCase(), f = $('#invFilter').value; $('#invRows').innerHTML = table8(['Select', 'Product / SKU', 'Price', 'Stock', 'Status', 'Actions'], inventoryAll.filter(p => (p.name + ' ' + p.brand + ' PX-' + p.id).toLowerCase().includes(q) && (f === 'all' || f === 'archived' && p.archived || f === 'active' && !p.archived || f === 'sold' && !p.archived && !availableStock(p) || f === 'featured' && !p.archived && p.featured || f === 'low' && !p.archived && availableStock(p) > 0 && availableStock(p) <= 3)).map(p => `<tr><td><input type="checkbox" aria-label="Select ${esc(p.name)}" value="${p.id}" data-inv-check></td><td><img class="px8-thumb" src="${esc(p.image)}" alt=""> ${esc(p.name)}<small>PX-${p.id} · ${esc(p.brand)}</small></td><td>${money(p.price)}</td><td>${availableStock(p)}</td><td>${p.archived ? 'Archived' : availableStock(p) ? 'Available' : 'Sold out'}${p.featured ? ' · Featured' : ''}</td><td><button class="btnx outline" data-edit="${p.id}">Edit</button> <button class="btnx outline" data-duplicate="${p.id}">Duplicate</button> <button class="btnx outline" data-archive="${p.id}">${p.archived ? 'Restore' : 'Archive'}</button> <button class="btnx outline" data-feature="${p.id}">${p.featured ? 'Remove featured' : 'Set as featured'}</button></td></tr>`)); }
const fulfillment = ['Placed Order', 'Waiting for Courier', 'In Transit', 'Out for Delivery', 'Delivered', 'Cancelled'];
function manageOrders() { return section('Order management', `<p>Simulated orders only. No real fulfillment or payments.</p>` + table8(['Reference / date', 'Customer', 'Items', 'Total', 'Fulfillment / tracking'], activity.filter(r => r.kind === 'order').map(r => `<tr><td>${esc(r.id.slice(0, 8))}<small>${esc(r.created_at.slice(0, 10))}</small></td><td>${esc(r.payload.recipient || r.payload.email || r.owner.slice(0, 8))}</td><td>${(r.payload.items || []).map(x => esc(x.name) + ' × ' + Number(x.qty)).join('<br>')}</td><td>${money(r.payload.total)}</td><td><form data-order-update="${r.id}"><select name="fulfillment" class="form-select">${fulfillment.map(s => `<option ${s === (r.fulfillment || 'Placed Order') ? 'selected' : ''}>${s}</option>`).join('')}</select><input name="tracking" class="form-control" readonly placeholder="Generated on save" value="${esc(r.tracking || '')}"><button class="btnx outline">Save</button></form></td></tr>`))); }
function customerView() { const ids = [...new Set(activity.map(r => r.owner))]; return section('Customers', `<p>Customers with recorded activity, not a complete authentication directory.</p>` + table8(['Name / reference', 'Orders', 'Submissions', 'Demo spending'], ids.map(id => { const a = activity.filter(r => r.owner === id), c = a.find(r => r.kind === 'customer'), o = a.filter(r => r.kind === 'order'); return `<tr><td>${esc(c?.payload.full_name || a.find(r => r.payload.email)?.payload.email || id.slice(0, 8))}</td><td>${o.length}</td><td>${a.filter(r => r.kind === 'submission').length}</td><td>${money(o.reduce((s, r) => s + Number(r.payload.total || 0), 0))}</td></tr>`; }))); }
function profileView() { return section('My account', `<div class="px8-links"><a href="submissions.html">My submissions & messages</a><a href="wishlist.html">Wishlist</a></div><form id="profileForm" class="panel"><p>${esc(user)}</p><label>Full name<input name="full_name" class="form-control" required maxlength="120" value="${esc(read('names', {})[user] || activity.find(r => r.kind === 'customer')?.payload.full_name || '')}"></label><button class="btnx">Save profile</button></form>`); }
function cloudOrdersView() { const rows = activity.filter(r => r.kind === 'order'); return section('My orders', `<div class="record-heading"><div><h3>Order history</h3><p>${rows.length} orders · Follow your delivery progress.</p></div><a class="btnx outline" href="shop.html">Continue shopping</a></div><div class="record-grid">${rows.map(r => `<article class="record-card"><div class="record-top"><small>Order #${esc(r.id.slice(0, 8))}</small>${customerStatus(r.fulfillment || 'Placed Order')}</div><h3>${money(r.payload.total)}</h3><dl>${recordField('Date', esc(r.created_at.slice(0, 10)))}${recordField('Items', (r.payload.items || []).map(x => esc(x.name) + ' × ' + Number(x.qty)).join('<br>'))}</dl><div class="record-note"><small>Tracking reference</small><strong>${esc(r.tracking || 'Awaiting confirmation')}</strong>${r.tracking ? '<small>PARADOXICAL internal tracking</small>' : ''}</div></article>`).join('') || '<p class="record-card">No orders yet.</p>'}</div>`); }
function setup8() {
    const nav = $('#nav .navbar-nav');
    if (adminToken) {
        if (!nav.querySelector('[href="inventory.html"]'))
            nav.querySelector('[data-logout]').insertAdjacentHTML('beforebegin', '<a href="inventory.html">Management</a>');
    }
    else if (user && !nav.querySelector('[href="profile.html"]'))
        nav.querySelector('[data-logout]').insertAdjacentHTML('beforebegin', '<a href="profile.html">Account</a>');
    if ($('#invRows')) {
        drawInventory();
        $('#invSearch').oninput = drawInventory;
        $('#invFilter').onchange = drawInventory;
        $('#bulkArchive').onclick = async () => {
            const ids = [...document.querySelectorAll('[data-inv-check]:checked')].map(x => Number(x.value));
            if (!ids.length || !confirm('Archive selected products?'))
                return;
            try {
                for (const id of ids)
                    await updateProduct8(find(id), { archived: true });
                refreshLocalCatalogue96();
                render();
            }
            catch (e) {
                notify(e.message);
            }
        };
    }
    if (contentSettings.announcement)
        $('.signal').firstChild.textContent = contentSettings.announcement + ' ';
    if (contentSettings.footer)
        document.querySelector('footer p').textContent = contentSettings.footer;
    if (document.body.dataset.page === 'home' && contentSettings.hero)
        $('.hero h1').textContent = contentSettings.hero;
    if (document.body.dataset.page === 'about' && contentSettings.aboutTitle)
        $('#app h2').textContent = contentSettings.aboutTitle;
    if (document.body.dataset.page === 'product' && contentSettings.shipping)
        $('#app .col-md-5')?.insertAdjacentHTML('beforeend', `<details><summary>Shipping & returns</summary><p>${esc(contentSettings.shipping)}</p></details>`);
}
document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-archive],[data-feature],[data-duplicate]');
    if (!b || !adminToken)
        return;
    const p = find(b.dataset.archive || b.dataset.feature || b.dataset.duplicate);
    if (!p)
        return;
    if (b.dataset.duplicate) {
        let id;
        do {
            id = 26 + crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000;
        } while (find(id));
        return openEditor({ ...p, id, name: p.name + ' — Copy', archived: false, featured: false }, true);
    }
    b.disabled = true;
    try {
        await updateProduct8(p, b.dataset.archive ? { archived: !p.archived } : { featured: !p.featured });
        refreshLocalCatalogue96();
        render();
    }
    catch (err) {
        notify(err.message);
        b.disabled = false;
    }
});
document.addEventListener('submit', async (e) => {
    const f = e.target;
    if (!f.matches('[data-order-update]'))
        return;
    e.preventDefault();
    const b = f.querySelector('button');
    b.disabled = true;
    try {
        const data = { fulfillment: f.elements.fulfillment.value };
        if (!adminToken)
            throw new Error('Admin required');
        const rows = await cloudRequest('/rest/v1/px_activity?id=eq.' + f.dataset.orderUpdate + '&kind=eq.order', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(data) }, adminToken);
        if (!rows?.length)
            throw new Error('Order not updated');
        Object.assign(activity.find(r => r.id === f.dataset.orderUpdate) || {}, rows[0]);
        f.elements.tracking.value = rows[0].tracking;
        notify('Saved');
    }
    catch (err) {
        notify(err.message);
    }
    finally {
        b.disabled = false;
    }
});
