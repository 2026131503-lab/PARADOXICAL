/* PARADOXICAL | Product editing controls. */

// Shared storefront editor. Database policies, not the UI, enforce permissions.
let adminToken = null;
const adminEmail = 'admin@paradoxical.my';
async function adminSignIn(email, password) {
    const session = await cloudRequest('/auth/v1/token?grant_type=password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    if (!await checkAdmin(session.access_token))
        throw Error('Administrator permission denied.');
    sessionStorage.setItem('px5_admin_token', session.access_token);
}
function checkAdmin(token) { return cloudRequest('/rest/v1/rpc/is_catalogue_admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }, token); }
function adminSignOut() {
    const t = adminToken || sessionStorage.getItem('px5_admin_token');
    adminToken = null;
    sessionStorage.removeItem('px5_admin_token');
    if (t)
        cloudRequest('/auth/v1/logout', { method: 'POST' }, t).catch(() => { });
}
async function initializeStore() {
    // Validate admin and fetch public catalogue concurrently; apply image overrides first.
    const verify = (async () => {
        if (user === adminEmail) {
            try {
                const t = sessionStorage.getItem('px5_admin_token');
                if (!t || !await checkAdmin(t))
                    throw Error('Sign in again');
                adminToken = t;
            }
            catch (e) {
                adminSignOut();
                sessionStorage.removeItem('px3_user');
                user = null;
            }
        }
    })();
    const images = loadCatalogueImages().catch(e => console.warn(e));
    const edits = (async () => {
        try {
            if (configured()) {
                const rows = [];
                for (let offset = 0;; offset += 500) {
                    const batch = await cloudRequest('/rest/v1/catalogue_edits?select=*&order=product_id.asc&limit=500&offset=' + offset);
                    rows.push(...batch);
                    if (batch.length < 500)
                        break;
                }
                await images;
                for (const r of rows) {
                    let p = find(r.product_id);
                    if (!p) {
                        p = { id: r.product_id };
                        products.push(p);
                    }
                    for (const k of ['name', 'brand', 'category', 'size', 'condition', 'price', 'stock', 'images', 'archived', 'featured', 'description', 'measurements', 'variants', 'listed_at'])
                        p[k] = r[k];
                    p.image = p.images[0];
                    p.stock = availableStock(p);
                }
            }
        }
        catch (e) {
            console.warn('Catalogue edits unavailable', e);
        }
    })();
    await Promise.all([verify, images, edits]);
}
function aboutStory() { return section('Beyond contradiction', `<div class="archive-shop-banner91"><img src="assets/campaign-poster.webp" alt="PARADOXICAL campaign"><h3>INDEPENDENT CULTURE</h3></div><div class="panel"><p class="tag">THE STORY / INDEPENDENT CULTURE</p><h3>Built on contradictions. Defined by individuality.</h3><p>PARADOXICAL was born from the idea that fashion should never be confined by expectations. In a world of changing trends, it represents freedom beyond conventional boundaries.</p><p>Old and new, chaos and simplicity, rebellion and identity: every piece carries a story. More than a streetwear resale platform, PARADOXICAL is an independent archive of expression, giving pre-owned garments a second life.</p><p>Clothing does not lose its value simply because it has been worn before. Its history becomes part of its identity.</p><h3>NOT MADE TO FIT IN. MADE TO STAND APART.</h3><p>PARADOXICAL® — Independent Culture.</p></div><p>Fictional brand story for an academic prototype. No real orders, shipping or payments.</p><a class="btnx" href="shop.html">Explore the archive</a>`); }
function decorateAdmin() {
    if (!adminToken)
        return;
    if (document.body.dataset.page === 'shop')
        document.querySelector('#app .section').insertAdjacentHTML('afterbegin', '<div class="catalogue-tools"><span>CATALOGUE MANAGEMENT</span><button class="btnx" data-new-product>+ Add product</button></div>');
    if (document.body.dataset.page === 'product') {
        const p = find(new URLSearchParams(location.search).get('id'));
        if (p)
            document.querySelector('#app .section').insertAdjacentHTML('afterbegin', `<button class="btnx" data-edit="${p.id}">Edit product & photos</button>`);
    }
}
// Delegated buttons survive filtering and re-rendering.
const originalCards = cards;
cards = function (list) { return (adminToken ? originalCards(list).replace(/<button class="wish"[^>]*>[^<]*<\/button>/g, " ") : originalCards(list)).replace(/<article class="product reveal" data-product="(\d+)">/g, (m, id) => m + (adminToken ? `<button class="btnx edit-product" data-edit="${id}">Edit product</button>` : '')); };
document.addEventListener('click', e => {
    const b = e.target.closest('[data-edit]');
    if (b && adminToken)
        openEditor(find(b.dataset.edit));
});
function openEditor(p, creating = false, submissionId = null) {
    if (!p || !adminToken)
        return;
    const d = document.createElement('dialog');
    d.className = 'store-editor';
    let photos = p.images.slice();
    const fields = ['name', 'brand', 'category', 'condition', 'price'];
    d.innerHTML = `<form><div class="editor-head"><h3>${creating ? 'Add product' : 'Edit product'}</h3><button class="btnx outline editor-action" type="button" data-close>Close</button></div><div class="editor-fields">${fields.map(k => k === 'condition' ? `<div><label>Item status<select class="form-select" data-item-status><option value="used" ${!isBrandNew(p) ? "selected" : ""}>Pre-owned</option><option value="new" ${isBrandNew(p) ? "selected" : ""}>Brand New</option></select></label><label data-rating>Condition rating<input class="form-control" name="condition" list="condition-options" value="${esc(isBrandNew(p) ? "" : p.condition)}" maxlength="120"><datalist id="condition-options"><option value="10/10"><option value="9/10"><option value="8/10"><option value="7/10"><option value="Below 7/10"></datalist></label></div>` : `<label>${k}<input class="form-control" name="${k}" ${['price', 'stock'].includes(k) ? `type="number" min="0" step="${k === 'price' ? '0.01' : '1'}"` : 'maxlength="120"'} required value="${esc(p[k])}"></label>`).join('')}</div><fieldset class="variant-editor"><legend>Sizes & stock</legend><p>Add custom sizes and manage availability individually.</p><div data-size-rows></div><button type="button" class="btnx outline" data-add-size>+ Add size</button><p data-size-total aria-live="polite"></p></fieldset><label>Description<textarea name="description" class="form-control">${esc(p.description || '')}</textarea></label><label>Measurements<textarea name="measurements" class="form-control">${esc(p.measurements || '')}</textarea></label><h4>Product photos</h4><div class="editor-photos"></div><label class="btnx outline editor-upload">+ Add photos<input type="file" accept="image/jpeg,image/png,image/webp" data-add-photo multiple></label><p role="status" class="editor-status"></p><button class="btnx" type="submit">Publish changes</button></form>`;
    document.body.append(d);
    const f = d.querySelector('form'), status = d.querySelector('.editor-status');
    const urls = [];
    const type = d.querySelector("[data-item-status]"), rating = d.querySelector("[data-rating]"), condition = f.elements.condition;
    function syncCondition() { rating.hidden = type.value === "new"; condition.required = type.value !== "new"; }
    type.addEventListener("change", syncCondition);
    syncCondition();
    // Each variant retains its physical stock even when manually unavailable.
    const sizeRows = d.querySelector('[data-size-rows]');
    function addSize(v = { size: '', stock: 1, available: true }) {
        const row = document.createElement('div');
        row.className = 'size-row82';
        row.innerHTML = `<label>Size<input class="form-control" data-size-name maxlength="30" required value="${esc(v.size)}" placeholder="e.g. XL or W32"></label><label>Stock<input class="form-control" data-size-stock type="number" min="0" max="100000" step="1" required value="${esc(v.stock)}"></label><label>Status<select class="form-select" data-size-status><option value="yes">Available</option><option value="no">Unavailable</option></select></label><button type="button" class="btnx outline" data-remove-size>Remove</button>`;
        sizeRows.append(row);
        row.querySelector('[data-size-stock]').dataset.previousStock = String(v.stock);
        row.querySelector('[data-size-status]').value = v.available === false || !v.stock ? 'no' : 'yes';
        refreshSizes();
    }
    function refreshSizes() {
        let total = 0;
        for (const row of sizeRows.children) {
            const stock = Number(row.querySelector('[data-size-stock]').value), sel = row.querySelector('[data-size-status]');
            if (stock <= 0)
                sel.value = 'no';
            sel.options[0].disabled = stock <= 0;
            if (sel.value === 'yes')
                total += stock;
        }
        d.querySelector('[data-size-total]').textContent = 'Available stock: ' + total + ' pieces';
    }
    function collectSizes() {
        const result = Array.from(sizeRows.children, row => ({ size: row.querySelector('[data-size-name]').value.trim().toUpperCase(), stock: Number(row.querySelector('[data-size-stock]').value), available: row.querySelector('[data-size-status]').value === 'yes' }));
        if (!result.length || result.some(v => !v.size || !Number.isSafeInteger(v.stock) || v.stock < 0 || v.stock > 100000) || new Set(result.map(v => v.size)).size !== result.length)
            throw Error('Enter at least one size with unique names and valid stock.');
        return result.map(v => ({ ...v, available: v.available && v.stock > 0 }));
    }
    (creating && !p.size && !p.variants?.length ? [{ size: '', stock: 1 }] : variantsOf(p)).forEach(addSize);
    sizeRows.addEventListener('input', e => {
        if (e.target.matches('[data-size-stock]')) {
            const row = e.target.closest('.size-row82');
            const stock = Number(e.target.value);
            const previous = Number(e.target.dataset.previousStock || 0);
            if (stock > 0 && previous <= 0)
                row.querySelector('[data-size-status]').value = 'yes';
            e.target.dataset.previousStock = String(stock);
        }
        refreshSizes();
    });
    sizeRows.addEventListener('change', refreshSizes);
    d.querySelector('[data-add-size]').onclick = () => { addSize(); sizeRows.lastElementChild.querySelector('input').focus(); };
    sizeRows.addEventListener('click', e => {
        if (e.target.closest('[data-remove-size]')) {
            e.target.closest('.size-row82').remove();
            refreshSizes();
        }
    });
    const preview = x => {
        if (typeof x === 'string')
            return x;
        const u = URL.createObjectURL(x);
        urls.push(u);
        return u;
    };
    function draw() { urls.splice(0).forEach(URL.revokeObjectURL); d.querySelector('.editor-photos').innerHTML = photos.map((x, i) => `<div><img src="${esc(preview(x))}" alt="Photo ${i + 1}"><small>${i === 0 ? 'Main photo' : 'Photo ' + (i + 1)}</small><label class="btnx outline editor-upload">Replace<input type="file" accept="image/jpeg,image/png,image/webp" data-replace="${i}"></label><button class="btnx outline editor-action" type="button" data-delete="${i}">Remove</button></div>`).join(''); }
    function valid(file) { return file && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 2097152; }
    d.addEventListener('change', e => {
        const t = e.target;
        if (!t.matches('[data-add-photo],[data-replace]'))
            return;
        const file = t.files[0];
        if (!Array.from(t.files).every(valid) || !valid(file)) {
            status.textContent = 'Choose JPG, PNG or WEBP under 2 MB.';
            return;
        }
        if (t.hasAttribute('data-add-photo')) {
            if (photos.length + t.files.length > 21) {
                status.textContent = 'Maximum 21 photos.';
                return;
            }
            photos.push(...t.files);
            t.value = '';
        }
        else
            photos[Number(t.dataset.replace)] = file;
        draw();
    });
    d.addEventListener('click', e => {
        if (e.target.matches('[data-close]'))
            d.close();
        if (e.target.matches('[data-delete]')) {
            if (photos.length === 1) {
                status.textContent = 'Keep at least one photo.';
                return;
            }
            photos.splice(Number(e.target.dataset.delete), 1);
            draw();
        }
    });
    d.addEventListener('close', () => { urls.forEach(URL.revokeObjectURL); d.remove(); });
    f.onsubmit = async (e) => {
        e.preventDefault();
        const button = f.querySelector('[type=submit]');
        button.disabled = true;
        status.textContent = 'Publishing…';
        try {
            const data = Object.fromEntries(new FormData(f));
            if (type.value === "new")
                data.condition = "Brand New";
            for (const k of fields) {
                if (['price', 'stock'].includes(k))
                    data[k] = Number(data[k]);
                else {
                    data[k] = data[k].trim();
                    if (!data[k])
                        throw Error('Fill all product fields.');
                }
            }
            data.variants = collectSizes();
            data.size = data.variants.map(v => v.size).join(", ");
            data.stock = data.variants.reduce((n, v) => n + (v.available ? v.stock : 0), 0);
            if (!photos.length)
                throw Error('Add at least one photo.');
            const images = [];
            for (const x of photos) {
                if (typeof x === 'string') {
                    images.push(x);
                    continue;
                }
                const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[x.type];
                const path = p.id + '/' + crypto.randomUUID() + '.' + ext;
                await cloudRequest('/storage/v1/object/catalogue/' + path, { method: 'POST', headers: { 'Content-Type': x.type }, body: x }, adminToken);
                images.push(cloud.url.replace(/\/$/, '') + '/storage/v1/object/public/catalogue/' + path);
            }
            if (submissionId) {
                await cloudRequest('/rest/v1/rpc/publish_submission', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sid: submissionId, product: { ...data, product_id: p.id, images } }) }, adminToken);
                await updateProduct8({ ...p, ...data, images }, { description: data.description, measurements: data.measurements, variants: data.variants });
            }
            else
                await cloudRequest('/rest/v1/catalogue_edits?on_conflict=product_id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: creating ? 'return=minimal' : 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ ...data, product_id: p.id, images }) }, adminToken);
            const verified = await cloudRequest('/rest/v1/catalogue_edits?product_id=eq.' + p.id + '&select=*', {}, adminToken);
            if (!verified?.length)
                throw Error('Save could not be verified. Reload before retrying.');
            const saved = verified[0];
            Object.assign(p, saved, { images: saved.images, image: saved.images[0] });
            p.stock = availableStock(p);
            if (p.stock !== data.stock || JSON.stringify(variantsOf(p).map(v => [v.size, Number(v.stock), v.available !== false])) !== JSON.stringify(data.variants.map(v => [v.size, v.stock, v.available])))
                throw Error('Saved stock differs from requested stock. Reload and check inventory.');
            for (const k of Object.keys(localUsed))
                if (k.startsWith(p.id + ':'))
                    delete localUsed[k];
            save('variantUsed', localUsed);
            const oldIndex = sold.indexOf(p.id);
            if (oldIndex >= 0) {
                sold.splice(oldIndex, 1);
                save('sold', sold);
            }
            if (creating) {
                products.push(p);
                inventoryAll.push(p);
            }
            d.close();
            if (submissionId)
                await loadBusiness();
            render();
            notify('Saved to Supabase — stock verified');
        }
        catch (e) {
            status.textContent = e.message;
        }
        finally {
            button.disabled = false;
        }
    };
    draw();
    d.showModal();
}
// Allocate a random positive integer ID; database rejects collisions on insert.
document.addEventListener('click', e => {
    if (!e.target.closest('[data-new-product]') || !adminToken)
        return;
    let id;
    do {
        id = 26 + (crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000);
    } while (find(id));
    openEditor({ id, name: '', brand: '', category: '', size: '', condition: '', price: 0, stock: 1, images: [] }, true);
});
