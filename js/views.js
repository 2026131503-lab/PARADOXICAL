/* PARADOXICAL | Page rendering functions. */

const isBrandNew = p => /^(brand new|new)$/i.test(String(p.condition).trim());
const conditionLabel = p => isBrandNew(p) ? "Brand New" : "Pre-owned · " + p.condition;
function cards(list) { list = list.filter(p => p.image && !failedCatalogueImages.has(p.image)); return `<div class="product-grid">${list.map(p => `<article class="product reveal" data-product="${p.id}"><a class="photo ${availableStock(p) === 0 ? 'sold-photo' : ''}" href="product.html?id=${p.id}">${availableStock(p) === 0 ? '<span class="sold-label">SOLD OUT</span>' : ''}<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)} front"><img loading="lazy" class="alternate" src="${esc(p.images?.[1] || p.image)}" alt="${esc(p.name)} alternate view"></a><button class="wish" data-wish="${p.id}" aria-label="Toggle wishlist">${wishes.includes(p.id) ? '♥' : '♡'}</button><small>${esc(p.brand)} / ${isBrandNew(p) ? "BRAND NEW" : "PRE-OWNED"}</small><a href="product.html?id=${p.id}"><h3>${esc(p.name)}</h3></a><div>${money(p.price)}</div><small>SIZE ${esc(p.size)} · ${esc(isBrandNew(p) ? "UNWORN" : "CONDITION " + p.condition)}</small></article>`).join('')}</div>`; }
const section = (title, body) => `<section class="section"><h2>${title}</h2>${body}</section>`;
/* Homepage campaign and editorial collections. */
function home() {
    const latest = products.slice().sort((a, b) => (Date.parse(b.listed_at) || 0) - (Date.parse(a.listed_at) || 0) || b.id - a.id).slice(0, 8);
    const featured = products.filter(p => p.featured);
    return `
        <section class="hero motion-hero archive-hero92">
            <div class="hero-products">
                ${[1, 25, 20].map(id => {
        const item = products.find(p => p.id === id);
        return `<img src="${'assets/hero-' + id + '.webp'}" alt="${esc(item?.name || 'Archive garment')}">`;
    }).join('')}
            </div>
            <div class="hero-content">
                <p class="tag">KUALA LUMPUR / ARCHIVE 001</p>
                <h1>CULTURE IN<br>CIRCULATION.</h1>
                <a class="btnx" href="shop.html">Explore the archive ↗</a>
            </div>
        </section>
        <div class="marquee motion-marquee" aria-label="Buy. Wear. Resell. Repeat.">
            <div aria-hidden="true">${'BUY. WEAR. RESELL. REPEAT. / '.repeat(8)}</div>
        </div>
        <section class="section paper motion-section">
            <p class="tag">NEW ARRIVALS</p>
            <h2>Latest acquisitions.</h2>
            <div class="archive-collection96">${cards(latest)}</div>
            <a class="btnx mt-4" href="shop.html">View all pieces ↗</a>
        </section>
        ${featured.length ? `
            <section class="section paper motion-section" data-motion-reveal>
                <p class="tag">01 / CURATED COLLECTION</p>
                <h2>Featured pieces.</h2>
                ${cards(featured)}
            </section>` : ''}
        <section class="archive-home-editorial92" data-motion-reveal>
            <img src="assets/editorial-community.webp" alt="Underground streetwear group editorial" loading="lazy">
            <div>
                <p class="tag">THE ARCHIVE / OUR STORY</p>
                <h2>NOT MADE TO FIT IN.</h2>
                <a class="btnx" href="about.html">Discover our story ↗</a>
            </div>
        </section>
        <section class="section motion-section" data-motion-reveal>
            <p class="tag">02 / CIRCULAR CULTURE</p>
            <div class="manifesto">BUY. WEAR.<br>RESELL.</div>
            <p class="mt-4">Give independent streetwear a second life.</p>
            ${adminToken ? '<a class="btnx" href="shop.html">Explore the archive</a>' : '<a class="btnx" href="sell.html">Sell your piece</a>'}
        </section>`;
}
function shop() {
    return `<section class="section shop-editorial97"><div class="shop-banner97" id="shopBanner97">
        <img class="shop-scene97" src="assets/category-all.webp" alt="Streetwear editorial" fetchpriority="high">
        <div class="shop-piece97" hidden><img alt=""></div>
        <div class="shop-caption97"><small>PARADOXICAL / THE ARCHIVE</small><h1>ALL PRODUCTS</h1></div>
    </div><div class="archive-category91"><a href="shop.html?clear=1">ALL</a>${[...new Set(products.map(p => p.category))].filter(c => c && c.toLowerCase() !== 'tops').map(c => `<a href="shop.html?category=${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</div><div class="row g-2 mb-4"><div class="col-md-3"><input id="search" class="form-control" placeholder="Search products" aria-label="Search products"></div><div class="col-md-3"><select id="brand" class="form-select" aria-label="Brand"><option>All</option>${[...new Set(products.map(p => p.brand))].map(c => `<option>${esc(c)}</option>`).join('')}</select></div><div class="col-md-3"><select id="category" class="form-select" aria-label="Category"><option>All</option>${[...new Set(products.map(p => p.category))].filter(c => c && c.toLowerCase() !== 'tops').map(c => `<option>${esc(c)}</option>`).join('')}</select></div><div class="col-md-3"><select id="sort" class="form-select" aria-label="Sort"><option value="default">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="stock">In stock only</option></select></div></div><div class="row g-2 mb-3"><div class="col-sm-4"><select id="sizeFilter" class="form-select" aria-label="Size"><option value="All">All sizes</option>${[...new Set(products.flatMap(p => variantsOf(p).map(v => v.size)))].map(v => `<option>${esc(v)}</option>`).join('')}</select></div><div class="col-sm-4"><select id="conditionFilter" class="form-select" aria-label="Condition"><option value="All">All conditions</option>${[...new Set(products.map(p => p.condition))].map(v => `<option>${esc(v)}</option>`).join('')}</select></div><div class="col-sm-4"><button id="resetFilters" class="btnx outline">Reset filters</button></div></div><p id="resultCount" aria-live="polite">${products.length} products</p><div id="results">${cards(products)}</div></section>`;
}
function detail(p) {
    if (!p)
        return section('Not found', '<a href="shop.html">Back to shop</a>');
    return section(esc(p.name), `<div class="row g-4"><div class="col-md-7"><img id="mainphoto" class="w-100 detail-photo" src="${esc(p.image)}" alt="${esc(p.name)}"><div class="thumbs">${p.images.map((im, i) => `<button data-photo="${esc(im)}" aria-label="View image ${i + 1}"><img src="${esc(im)}" alt="View ${i + 1}"></button>`).join('')}</div></div><div class="col-md-5"><p class="tag">${esc(p.brand)} / ${esc(p.category)}</p><h3>${money(p.price)}</h3><p class="product-condition">${esc(conditionLabel(p))}</p><details><summary>Product details</summary><p>Illustrative resale listing. Actual condition, authenticity and defects have not been verified.</p>${p.description ? `<p>${esc(p.description)}</p>` : ""}</details><details><summary>Shipping & returns</summary><p>Academic prototype. No real shipping or payments.</p></details>${p.measurements ? `<details><summary>Measurements</summary><p>${esc(p.measurements)}</p></details>` : ""}<form id="add"><fieldset class="customer-sizes"><legend>Select size</legend><div class="size-options">${variantsOf(p).map((v, i) => `<label class="size-option"><input type="radio" name="sizeChoice" value="${esc(v.size)}" ${stockFor(p, v.size) > 0 ? 'required' : 'disabled'}><span title="${stockFor(p, v.size) > 0 ? 'Available' : 'Unavailable'}">${esc(v.size)}</span></label>`).join('')}</div></fieldset><input id="size" type="hidden" value=""><p class="size-feedback" aria-live="polite"></p><input id="qty" type="hidden" value="1"><button class="btnx mt-3" disabled>${availableStock(p) > 0 ? 'Select a size' : 'Sold out'}</button></form></div></div>`);
}
function submissions() { return read('submissions', []).filter(x => x.email === user); }
function sell() {
    if (!user)
        return auth();
    return section('Sell your piece', `<h3 class="submission-subtitle">New submissions</h3><form id="sellform" class="panel"><p>Demo submission for review. No actual sale or authentication.</p><label>Brand</label><input name="brand" list="brandSuggestions" required maxlength="100" class="form-control" placeholder="Type a brand name" autocomplete="off"><datalist id="brandSuggestions">${[...new Set(['ALL_LOVE', 'OPT', 'SVG', 'NEXGEN', 'KRTKL', 'MERTRA', 'Harshlove', ...products.map(p => p.brand), ...read('brandSuggestions', [])])].filter(Boolean).map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist><label>Category</label><select name="category" class="form-select"><option>Tops</option><option>Bottoms</option><option>Outerwear</option><option>Accessories</option></select><label>Product name</label><input name="name" required class="form-control"><label>Size</label><input name="size" required class="form-control"><label>Condition</label><select name="condition" class="form-select"><option>Brand New</option><option>9/10</option><option>8/10</option><option>7/10</option><option>Below 7/10</option></select><label>Asking price (RM)</label><input name="price" type="number" min="1" step="0.01" required class="form-control"><label>Description and defects (optional)</label><textarea name="description" class="form-control"></textarea><label>Item photos (1–6, max 1 MB each)</label><label class="btnx outline editor-upload">+ Add photos<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><div id="submissionPreview"></div><button class="btnx mt-3">Submit for review</button></form><a href="submissions.html">Submission history</a>`);
}
// Individual customer records, with existing messaging controls retained.
function customerStatus(value) {
    const label = String(value || 'Pending review');
    const key = label.toLowerCase();
    const tone = /reject|cancel/.test(key) ? 'negative' : /publish|deliver|accept|approv/.test(key) && !/out for/.test(key) ? 'positive' : /pending|waiting/.test(key) ? 'waiting' : 'in-progress';
    return `<span class="record-status ${tone}">${esc(label)}</span>`;
}
function recordField(label, value) { return `<div><dt>${label}</dt><dd>${value}</dd></div>`; }
function submissionHistory() {
    if (!user)
        return auth();
    const rows = submissions();
    return section('Sell your piece', `<div class="record-heading"><div><h3>My submissions</h3><p>${rows.length} submissions · Track your pieces and contact the team.</p></div><a class="btnx" href="sell.html">+ New submission</a></div><div class="record-grid">${rows.map(x => `<article class="record-card"><div class="record-top"><small>${esc(x.brand)}</small>${customerStatus(x.status)}</div><h3>${esc(x.name)}</h3><dl>${recordField('Size', esc(x.size))}${recordField('Condition', esc(x.condition))}${recordField('Asking price', money(x.price))}${recordField('Date', esc((x.date || '').slice(0, 10)) || '—')}</dl>${x.remarks ? `<p class="record-note">${esc(x.remarks)}</p>` : ''}<div class="record-actions">${x.id ? `<button class="btnx outline" data-chat="${esc(x.id)}">Messages ↗</button>` : ''}</div></article>`).join('') || '<p class="record-card">No submissions yet. Add your first piece to get started.</p>'}</div>`);
}
// Authentication screens: local academic simulation only.
function auth(mode = 'login') { let reg = mode === 'register', reset = mode === 'forgot'; return `<div class="auth-shell"><div class="auth-brand"><img src="assets/logo.png" alt="PARADOXICAL"><p>INDEPENDENT STREETWEAR / MEMBERS ACCESS</p></div><form id="auth" class="auth-form"><p class="tag">ARCHIVE 001 / MEMBER ACCESS</p><h2>${reg ? 'Sign up' : reset ? 'Reset password' : 'Login'}</h2>${reg ? '<label for="fullname">Full name</label><input id="fullname" class="form-control" required autocomplete="name">' : ''}<label for="email">Email</label><input id="email" type="email" required class="form-control" autocomplete="email"><label for="password">${reset ? 'New password' : 'Password'}</label><input id="password" type="password" required minlength="6" class="form-control" autocomplete="${reg || reset ? 'new-password' : 'current-password'}">${reg || reset ? '<label for="confirm">Confirm password</label><input id="confirm" type="password" required minlength="6" class="form-control">' : ''}<label class="auth-toggle"><input type="checkbox" id="showpw"> Show password</label><p id="error" class="error" role="alert"></p><button class="btnx w-100">${reg ? 'Create account' : reset ? 'Reset demo password' : 'Login'}</button><p class="mt-3"><a href="index.html">Login</a> · <a href="signup.html">Sign up</a> · <a href="forgot-password.html">Forgot password?</a></p><small>${reset ? 'Simulation only: no email verification or reset email is sent.' : 'Demo: demo@paradoxical.my / demo123. Use fictional credentials only.'}</small></form></div>`; }
function account() {
    if (!user)
        return auth();
    let os = orders();
    return section('Member dashboard', `<p>Welcome, ${esc(read('names', {})[user] || user)}</p><div class="member-links"><a href="homepage.html">Explore homepage</a><a href="shop.html">Catalogue</a><a href="orders.html">Orders</a><a href="submissions.html">Submissions</a><a href="analytics.html">Analytics</a></div><div class="row g-3">${[['Total products', products.length], ['Orders', os.length], ['Total spent', money(os.reduce((s, o) => s + o.total, 0))], ['Resale submissions', submissions().length], ['Available pieces', products.filter(p => p.stock > 0).length], ['Wishlist', wishes.length], ['Bag items', bag.reduce((n, x) => n + x.qty, 0)], ['Pending review', submissions().length]].map(([a, b]) => `<div class="col-6 col-md-4 col-xl-3"><div class="panel kpi">${a}<div class="metric">${b}</div></div></div>`).join('')}</div><div class="panel"><h3>Available products by category</h3><canvas id="inventoryChart" aria-label="Available products by category"></canvas><div class="inventory-summary">${[...new Set(products.map(p => p.category))].map(c => `<span>${esc(c)}: ${products.filter(p => p.category === c && p.stock > 0).length}</span>`).join('')}</div><h3 class="mt-4">Spending by product category</h3>${os.length ? '<canvas id="chart" aria-label="Spending by category"></canvas>' : '<p>No purchases yet. Complete a demo checkout to populate your chart.</p><canvas id="chart"></canvas>'}</div><a class="btnx" href="orders.html">Order history</a> <a class="btnx" href="submissions.html">Resale submissions</a> <button id="logout" class="btnx outline">Logout</button>`);
}
function orderHistory() {
    if (!user)
        return auth();
    return section('Order history', `<div class="record-grid">${orders().map(o => `<article class="record-card"><div class="record-top"><small>Order ${esc(o.id)}</small>${customerStatus('Demo confirmed')}</div><h3>${money(o.total)}</h3><dl>${recordField('Date', esc(o.date))}${recordField('Items', o.items.map(x => esc(find(x.id)?.name || x.name || 'Product') + ' × ' + Number(x.qty)).join('<br>'))}</dl><a class="btnx outline" href="receipt.html?id=${encodeURIComponent(o.id)}">View receipt</a></article>`).join('') || '<p class="record-card">No orders yet.</p>'}</div>`);
}
function cart() { return section('Your bag', (bag.length ? `<div class="table-responsive"><table class="table"><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead><tbody>${bag.map((x, i) => `<tr><td>${esc(find(x.id).name)}</td><td>${esc(x.size)}</td><td><input class="form-control" style="width:85px" type="number" min="1" max="${stockFor(find(x.id), x.size)}" value="${x.qty}" data-qty="${i}" aria-label="Quantity"></td><td>${money(find(x.id).price * x.qty)}</td><td><button class="btnx outline" data-remove="${i}">Remove</button></td></tr>`).join('')}</tbody></table></div><h3>Total: ${money(total())}</h3><a class="btnx" href="checkout.html">Checkout</a>` : '<p>Your bag is empty.</p><a class="btnx" href="shop.html">Shop now</a>') + ' <a class="btnx outline" href="orders.html">MY ORDERS</a>'); }
function checkout() {
    if (!user)
        return auth();
    if (!bag.length)
        return cart();
    return section('Checkout', `<form id="checkout" class="panel" style="max-width:600px"><p>Demo only. No payment or personal address is required.</p><label for="recipient">Display name (fictional)</label><input id="recipient" class="form-control" required><label for="method">Payment simulation</label><select id="method" class="form-select"><option>Demo online payment</option><option>Demo cash on delivery</option></select><h3 class="mt-4">Total: ${money(total())}</h3><button class="btnx">Place demo order</button></form>`);
}
// Dedicated analytics and printable receipt views.
function analytics() { return section('Archive analytics', `<p>Live summaries from the local catalogue and your demo activity.</p><div class="analytics-grid"><div class="panel"><h3>Available products by category</h3><canvas id="inventoryChart"></canvas></div><div class="panel"><h3>Inventory availability</h3><canvas id="availabilityChart"></canvas></div><div class="panel"><h3>Spending by category (RM)</h3><canvas id="chart"></canvas></div><div class="panel"><h3>Resale submission status</h3><canvas id="submissionChart"></canvas></div></div>`); }
function receipt(id) {
    const o = orders().find(x => x.id === id);
    if (!o)
        return section('Receipt not found', '<a href="orders.html">Back to orders</a>');
    return section('Demo receipt', `<div class="panel"><p>Order: ${esc(o.id)} · ${esc(o.date)}</p><div class="table-responsive"><table class="table"><thead><tr><th>Product</th><th>Quantity</th><th>Subtotal</th></tr></thead><tbody>${o.items.map(x => `<tr><td>${esc(find(x.id).name)}</td><td>${x.qty}</td><td>${money(find(x.id).price * x.qty)}</td></tr>`).join('')}</tbody></table></div><h3>Total: ${money(o.total)}</h3><p>Academic simulation — no payment collected.</p><button class="btnx" onclick="window.print()">Print receipt</button></div><a href="orders.html">Back to orders</a>`);
}

// Invalid image URLs must not leave empty storefront cards.
// Valid WebP, PNG and JPEG files are all supported. Inventory is not deleted.
const failedCatalogueImages = new Set();
document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const card = image.closest('.product[data-product]');
    if (!card) return;
    if (image.classList.contains('alternate')) {
        image.remove();
        return;
    }
    failedCatalogueImages.add(image.getAttribute('src'));
    const results = card.closest('#results');
    card.remove();
    if (results) {
        const count = results.querySelectorAll('.product[data-product]').length;
        document.getElementById('resultCount').textContent = count + ' products';
        if (!count) results.innerHTML = '<p>No products with available photos.</p>';
    }
}, true);
