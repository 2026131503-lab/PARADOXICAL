/* PARADOXICAL | Application startup and shared event handlers. */

function render() {
    if (window.Chart?.getChart)
        document.querySelectorAll("#app canvas").forEach(canvas => window.Chart.getChart(canvas)?.destroy());
    if (chart) {
        chart.destroy();
        chart = null;
    }
    if (window.inventoryChartInstance) {
        window.inventoryChartInstance.destroy();
        window.inventoryChartInstance = null;
    }
    triggers.forEach(t => {
        if (t && typeof t.kill === 'function')
            t.kill();
    });
    triggers = [];
    let page = document.body.dataset.page, id = new URLSearchParams(location.search).get('id');
    const authPages = ['login', 'register', 'forgot'];
    if (!user && !authPages.includes(page)) {
        location.replace('index.html');
        return;
    }
    if (user && authPages.includes(page)) {
        location.replace('homepage.html');
        return;
    }
    document.body.classList.toggle('auth-only', !user);
    if ((['account', 'analytics', 'review', ...adminPages].includes(page) && !adminToken) || (adminToken && ['sell', 'wishlist', 'cart', 'checkout', 'orders', 'submissions', 'receipt', 'profile'].includes(page))) {
        location.replace('homepage.html');
        return;
    }
    let views = { home, shop, product: () => detail(find(id)?.archived && !adminToken ? null : find(id)), about: aboutStory, wishlist: () => section('Wishlist', wishes.length ? cards(products.filter(p => wishes.includes(p.id))) : '<p>No saved products.</p>'), login: () => auth(), register: () => auth('register'), forgot: () => auth('forgot'), account: businessView, review: reviewView, orders: memberToken ? cloudOrdersView : orderHistory, inventory: inventoryView, manageorders: manageOrders, customers: customerView, profile: profileView, cart, checkout, sell, submissions: submissionHistory, analytics: businessView, receipt: () => receipt(id) };
    $('#app').innerHTML = (views[page] || home)();
    window.scrollTo(0, 0);
    setupMotion999();
    resetNavigation96();
    sync();
    decorateAdmin();
    configureBusinessUI();
    refreshNotifications();
    setup8();
    setup81();
    setupDropdowns84();
    navCloseAfterRender();
    const nav = $('#nav');
    if (window.bootstrap && nav && nav.classList.contains('show'))
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
    if ($('#search')) {
        let type84 = new URLSearchParams(location.search).get('type');
        const filter = () => {
            updateShopBanner97($('#category').value);
            let list = products.filter(p => (p.name + ' ' + p.brand).toLowerCase().includes($('#search').value.toLowerCase()) && ($('#brand').value === 'All' || p.brand === $('#brand').value) && ($('#category').value === 'All' || p.category === $('#category').value));
            list = list.filter(p => ($('#sizeFilter').value === 'All' || variantsOf(p).some(v => v.size === $('#sizeFilter').value)) && ($('#conditionFilter').value === 'All' || p.condition === $('#conditionFilter').value));
            if (type84 === 'new')
                list = list.filter(isBrandNew);
            if (type84 === 'used')
                list = list.filter(p => !isBrandNew(p));
            let s = $('#sort').value;
            if (s === 'stock')
                list = list.filter(p => availableStock(p));
            if (s === 'low' || s === 'high')
                list.sort((a, b) => (a.price - b.price) * (s === 'low' ? 1 : -1));
            list = list.filter(p => p.image && !failedCatalogueImages.has(p.image));
            $('#resultCount').textContent = list.length + ' products';
            $('#results').innerHTML = list.length ? cards(list) : '<p>No matching products.</p>';
        };
        $('#resetFilters').onclick = () => {
            type84 = null;
            history.replaceState(history.state, '', location.pathname);
            $('#search').value = '';
            for (const k of ['brand', 'category', 'sizeFilter', 'conditionFilter'])
                $('#' + k).value = 'All';
            $('#sort').value = 'default';
            filter();
        };
        const keys = ['search', 'brand', 'category', 'sort', 'sizeFilter', 'conditionFilter'];
        const params84 = new URLSearchParams(location.search);
        const prior = params84.has('category') || params84.has('type') || params84.has('clear') ? { category: params84.get('category') || 'All' } : read('shopFilters_' + user, {});
        keys.forEach(k => {
            if (prior[k] != null)
                $('#' + k).value = prior[k];
            if (!$('#' + k).value && k !== 'search')
                $('#' + k).selectedIndex = 0;
            $('#' + k).addEventListener(k === 'search' ? 'input' : 'change', () => { filter(); save('shopFilters_' + user, Object.fromEntries(keys.map(k => [k, $('#' + k).value]))); });
        });
        const reset = $('#resetFilters').onclick;
        $('#resetFilters').onclick = () => { reset(); save('shopFilters_' + user, {}); };
        filter();
    }
    if ($('#auth')) {
        $('#showpw').onchange = () => {
            for (const id of ['password', 'confirm'])
                if ($('#' + id))
                    $('#' + id).type = $('#showpw').checked ? 'text' : 'password';
        };
        $('#auth').onsubmit = async (e) => {
            e.preventDefault();
            let email = $('#email').value.trim().toLowerCase(), pw = $('#password').value, users = read('users', { 'demo@paradoxical.my': 'demo123' }), error = t => $('#error').textContent = /email_not_confirmed/.test(t) ? 'Please confirm your email before signing in.' : /invalid_credentials/.test(t) ? 'Invalid email or password.' : t;
            if (email === 'admin@paradoxical.my') {
                if (page !== 'login')
                    return error('Use administrator login.');
                try {
                    await adminSignIn(email, pw);
                    sessionStorage.setItem('px3_user', email);
                    go('home');
                }
                catch (e) {
                    error(e.message);
                }
                return;
            }
            if (configured() && email !== 'demo@paradoxical.my' && page !== 'forgot') {
                try {
                    if (page === 'register') {
                        if ($('#confirm').value !== pw)
                            throw Error('Passwords do not match');
                        await cloudRequest('/auth/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, data: { full_name: $('#fullname').value.trim() } }) });
                        error('Account created. Confirm email if required, then login.');
                        return;
                    }
                    const a = await cloudRequest('/auth/v1/token?grant_type=password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) });
                    memberToken = a.access_token;
                    sessionStorage.setItem('px7_member_token', memberToken);
                    const existing = await cloudRequest('/rest/v1/px_activity?kind=eq.customer&select=id', {}, memberToken);
                    if (!existing.length)
                        await activityWrite('customer', { full_name: a.user?.user_metadata?.full_name || '' });
                    sessionStorage.setItem('px3_user', email);
                    go('home');
                }
                catch (e) {
                    error(e.message);
                }
                return;
            }
            if (configured() && page === 'forgot' && email !== 'demo@paradoxical.my')
                return error('Cloud password reset requires administrator assistance.');
            if ($('#confirm') && $('#confirm').value !== pw)
                return error('Passwords do not match.');
            if (page === 'register') {
                if (Object.hasOwn(users, email))
                    return error('Account already exists.');
                if (!$('#fullname').value.trim())
                    return error('Enter your full name.');
                users[email] = pw;
                save('users', users);
                save('names', { ...read('names', {}), [email]: $('#fullname').value.trim() });
                alert('Account created. Please login.');
                go('login');
                return;
            }
            if (page === 'forgot') {
                if (!Object.hasOwn(users, email))
                    return error('Demo account not found.');
                users[email] = pw;
                save('users', users);
                alert('Demo password reset. Please login.');
                go('login');
                return;
            }
            if (!Object.hasOwn(users, email) || users[email] !== pw)
                return error('Invalid email or password.');
            user = email;
            sessionStorage.setItem('px3_user', user);
            go('home');
        };
    }
    ;
    if ($('#logout'))
        $('#logout').onclick = () => { adminSignOut(); user = null; sessionStorage.removeItem('px3_user'); go('login'); };
    if ($('#add')) {
        const form = $('#add');
        const updatePurchase = () => {
            const p = find(id), size = form.querySelector('input[name="sizeChoice"]:checked')?.value || '';
            const stock = stockFor(p, size), button = form.querySelector('button');
            $('#size').value = size;
            button.disabled = stock <= 0;
            button.textContent = !availableStock(p) ? 'Sold out' : !size ? 'Select a size' : stock > 0 ? 'Add to bag' : 'Unavailable';
            form.querySelector('.size-feedback').textContent = !size ? '' : stock > 0 ? (stock <= 3 ? 'Few left in stock' : 'In stock') : 'Unavailable';
        };
        form.addEventListener('change', e => {
            if (e.target.name === 'sizeChoice')
                updatePurchase();
        });
        updatePurchase();
        $('#add').onsubmit = e => {
            e.preventDefault();
            let p = find(id), size = $('#size').value, qty = Number($('#qty').value);
            if (!size)
                return notify('Select a size first');
            if (!Number.isInteger(qty) || qty < 1 || bag.filter(x => x.id === p.id && x.size === size).reduce((s, x) => s + x.qty, 0) + qty > stockFor(p, size))
                return notify('Stock limit reached');
            let item = bag.find(x => x.id === p.id && x.size === size);
            if (item)
                item.qty += qty;
            else
                bag.push({ id: p.id, size, qty });
            sync();
            notify('Added to bag');
            openBag91();
        };
    }
    if ($('#checkout'))
        $('#checkout').onsubmit = async (e) => {
            e.preventDefault();
            if (!bag.length || bag.some(x => !find(x.id) || bag.filter(y => y.id === x.id && y.size === x.size).reduce((n, y) => n + y.qty, 0) > stockFor(find(x.id), x.size)))
                return notify('Item no longer available');
            if (memberToken) {
                try {
                    await activityWrite('order', { recipient: $('#recipient').value, email: user, total: total(), items: bag.map(x => ({ ...x, name: find(x.id).name, brand: find(x.id).brand, price: find(x.id).price })) });
                }
                catch (e) {
                    return notify(e.message);
                }
            }
            let all = read('orders', []);
            all.push({ id: 'PX-' + Date.now(), date: new Date().toLocaleDateString('en-MY'), email: user, items: bag.map(x => ({ ...x })), total: total() });
            save('orders', all);
            save('sold', sold);
            bag = [];
            sync();
            go('orders');
            notify('Demo order confirmed');
        };
    if ($('#sellform'))
        $('#sellform').onsubmit = async (e) => {
            e.preventDefault();
            const button = e.target.querySelector('button');
            button.disabled = true;
            try {
                if (!memberToken)
                    throw Error('Use a cloud customer account.');
                if (!selectedPhotos.length)
                    throw Error('Add at least one photo.');
                const data = Object.fromEntries(new FormData(e.target));
                delete data.photo;
                data.photos = await Promise.all(selectedPhotos.map(readPhoto));
                await activityWrite('submission', { ...data, email: user });
                save('brandSuggestions', [...new Set([...read('brandSuggestions', []), data.brand.trim()])]);
                selectedPhotos = [];
                await loadBusiness();
                go('submissions');
            }
            catch (err) {
                notify(err.message);
            }
            finally {
                button.disabled = false;
            }
        };
    if ($('#inventoryChart')) {
        let cats = [...new Set(products.map(p => p.category))];
        window.inventoryChartInstance = new Chart($('#inventoryChart'), { type: 'bar', data: { labels: cats, datasets: [{ label: 'Available products', data: cats.map(c => products.filter(p => p.category === c && availableStock(p) > 0).length) }] }, options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
    }
    if ($('#chart')) {
        let cats = [...new Set(products.map(p => p.category))];
        chart = new Chart($('#chart'), { type: 'bar', data: { labels: cats, datasets: [{ label: 'Spending (RM)', data: cats.map(c => orders().flatMap(o => o.items).filter(x => find(x.id).category === c).reduce((s, x) => s + find(x.id).price * x.qty, 0)), backgroundColor: '#333333' }] }, options: { scales: { y: { beginAtZero: true, ticks: { color: '#333' } }, x: { ticks: { color: '#333' } } }, plugins: { legend: { labels: { color: '#333' } } } } });
    }
    // Additional analytics use current inventory and member records, never random values.
    if ($('#availabilityChart'))
        new Chart($('#availabilityChart'), { data: { labels: ['Available', 'Sold out'], datasets: [{ data: [products.filter(p => availableStock(p) > 0).length, products.filter(p => !availableStock(p)).length] }] } });
    if ($('#submissionChart'))
        new Chart($('#submissionChart'), { data: { labels: ['Pending review'], datasets: [{ data: [submissions().length] }] } });
    // Scroll reveal and video scrubbing; reduced-motion users receive a static layout.
    if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.registerPlugin(ScrollTrigger);
        document.querySelectorAll('.reveal').forEach(el => { let a = gsap.fromTo(el, { opacity: .25, y: 35 }, { opacity: 1, y: 0, duration: .65, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }); triggers.push(a.scrollTrigger); });
        let v = $('.film video');
        if (v) {
            let setup = () => {
                if (!v.isConnected)
                    return;
                triggers.push(ScrollTrigger.create({ trigger: v.parentElement, start: 'top bottom', end: 'bottom top', onUpdate: s => {
                        if (Number.isFinite(v.duration))
                            v.currentTime = s.progress * Math.max(0, v.duration - .1);
                    } }));
            };
            if (v.readyState)
                setup();
            else
                v.addEventListener('loadedmetadata', setup, { once: true });
        }
    }
}
document.addEventListener('click', e => {
    let photo = e.target.closest('[data-photo]');
    if (photo && $('#mainphoto'))
        $('#mainphoto').src = photo.dataset.photo;
    let w = e.target.closest('[data-wish]'), r = e.target.closest('[data-remove]');
    if (w) {
        let id = Number(w.dataset.wish);
        wishes = wishes.includes(id) ? wishes.filter(x => x !== id) : [...wishes, id];
        sync();
        w.textContent = wishes.includes(id) ? '♥' : '♡';
        if (document.body.dataset.page === 'wishlist')
            render();
    }
    if (r) {
        bag.splice(Number(r.dataset.remove), 1);
        sync();
        render();
    }
});
document.addEventListener('change', e => {
    if (e.target.matches('[data-qty]')) {
        let x = bag[Number(e.target.dataset.qty)], n = Number(e.target.value), other = bag.filter(y => y !== x && y.id === x.id && y.size === x.size).reduce((s, y) => s + y.qty, 0);
        if (Number.isInteger(n) && n >= 1 && n + other <= stockFor(find(x.id), x.size))
            x.qty = n;
        else
            notify('Invalid quantity or stock limit');
        sync();
        render();
    }
});
function safeRender() {
    try {
        render();
    }
    catch (error) {
        console.error('PARADOXICAL render error', error);
        if ($('#app')) {
            $('#app').innerHTML = '<section class="section"><h2>Unable to load this page</h2><p>Please reload or return to login.</p><a href="index.html">Login</a></section>';
        }
    }
}
// Fetch independent resources concurrently. Never use cached stock for checkout.
async function bootFast() {
    const page = document.body.dataset.page;
    if (!user) {
        safeRender();
        return;
    }
    const needsActivity = ['account', 'analytics', 'review', 'orders', 'manageorders', 'customers', 'submissions', 'receipt'].includes(page);
    const store = initializeStore();
    const business = user === adminEmail ? store.then(() => loadBusiness(needsActivity)) : loadBusiness(needsActivity);
    const profile = user === adminEmail ? Promise.resolve() : loadProfile81();
    await Promise.all([store, business, profile]);
    inventoryAll = products.slice();
    for (let i = products.length - 1; i >= 0; i--)
        if (products[i].archived)
            products.splice(i, 1);
    if (!adminToken) {
        bag = bag.filter(x => find(x.id) && !find(x.id).archived);
        wishes = wishes.filter(id => find(id) && !find(id).archived);
    }
    if (needsActivity && !activityError)
        activityTime96 = Date.now();
    ready96 = Boolean(user);
    history.replaceState({ px96: true, depth: 0 }, "", location.href);
    safeRender();
    if (ready96 && !needsActivity)
        refreshActivity96();
}
bootFast().catch(e => { console.error(e); safeRender(); });
/* Keep the editorial banner synchronized with every category filter. */
function updateShopBanner97(category) {
    const banner = document.getElementById('shopBanner97');
    if (!banner)
        return;
    const key = String(category || 'All').toLowerCase();
    if (banner.dataset.category === key)
        return;
    const scenes = {
        all: ['category-all.webp', null, '50% 42%'],
        jersey: ['category-jersey-wide.webp', null, '50% 12%'],
        bottoms: ['category-bottoms.webp', null, '50% 50%'],
        outerwear: ['category-outerwear.webp', null, '50% 50%'],
        accessories: ['category-accessories.webp', null, '50% 50%'],
        't-shirt': ['category-tshirt.webp', null, '50% 40%'],
        tops: ['editorial-community.webp', 'pdx-14-0.webp', '50% 35%']
    };
    const scene = scenes[key] || scenes.all;
    const photo = banner.querySelector('.shop-scene97');
    photo.src = 'assets/' + scene[0];
    photo.style.objectPosition = scene[2];
    photo.alt = (key === 'all' ? 'Streetwear' : category) + ' editorial photograph';
    const piece = banner.querySelector('.shop-piece97');
    piece.hidden = !scene[1];
    if (scene[1]) {
        piece.querySelector('img').src = 'assets/' + scene[1];
        piece.querySelector('img').alt = category + ' archive example';
    }
    banner.querySelector('h1').textContent = key === 'all' ? 'ALL PRODUCTS' : category.toUpperCase();
    banner.dataset.category = key;
    document.querySelectorAll('.archive-category91 a').forEach(link => {
        const value = new URL(link.href).searchParams.get('category') || 'All';
        if (value.toLowerCase() === key)
            link.setAttribute('aria-current', 'true');
        else
            link.removeAttribute('aria-current');
    });
}
