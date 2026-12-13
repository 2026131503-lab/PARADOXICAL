/* PARADOXICAL | Storefront archive and category presentation. */

/* Demonstration analytics: deterministic fictional records, never written to Supabase. */
const demoBrands91 = ['Harshlove', 'MERTRA', 'NEXGEN', 'ALL LOVE', 'OPT'];
const demoDays91 = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 12 - 364 + i));
    const orders = 2 + (i * 17 % 11);
    const units = orders + (i % 4);
    return {
        date: date.toISOString().slice(0, 10),
        orders,
        units,
        revenue: units * (95 + i * 13 % 100),
        logins: 12 + i * 19 % 65,
        views: 70 + i * 31 % 240,
        brands: Array.from({ length: units }, (_, j) => demoBrands91[(i + j * j) % 5])
    };
});
const liveBusinessView91 = businessView;
const liveDrawBusiness91 = drawBusiness;
function businessView91() {
    return liveBusinessView91().replace('<div id="biContent"></div>', `
        <div class="archive-tabs" role="group" aria-label="Analytics source">
            <button type="button" data-analytics-source="demo" aria-pressed="true">SIMULATED ANALYTICS</button>
            <button type="button" data-analytics-source="live" aria-pressed="false">RECORDED ACTIVITY</button>
        </div>
        <p id="analyticsNotice91" role="status"></p>
        <div id="biContent"></div>`);
}
function drawDemo91() {
    const days = Number($('#biPeriod').value) || 365;
    const rows = demoDays91.slice(-days);
    const sum = key => rows.reduce((n, row) => n + row[key], 0);
    const brands = demoBrands91.map(name => [name, rows.reduce((n, row) => n + row.brands.filter(b => b === name).length, 0)]).sort((a, b) => b[1] - a[1]);
    const grouped = new Map();
    rows.forEach(row => {
        const key = days > 30 ? row.date.slice(0, 7) : row.date.slice(5);
        const value = grouped.get(key) || { revenue: 0, logins: 0, orders: 0, views: 0 };
        for (const k of Object.keys(value))
            value[k] += row[k];
        grouped.set(key, value);
    });
    const series = key => [...grouped].map(([label, value]) => [label, value[key]]);
    const charts = [
        ['Sales revenue (RM)', 'line', series('revenue')],
        ['Login frequency (sessions)', 'column', series('logins')],
        ['Best-selling brands (units)', 'bar', brands],
        ['Brand sales share', 'doughnut', brands],
        ['Order volume', 'column', series('orders')],
        ['Page views', 'line', series('views')]
    ];
    const metrics = [['SALES REVENUE', money(sum('revenue'))], ['ORDERS', sum('orders')], ['UNITS SOLD', sum('units')], ['LOGIN SESSIONS', sum('logins')], ['PAGE VIEWS', sum('views')], ['TOP BRAND', brands[0][0]]];
    $('#analyticsNotice91').textContent = `SIMULATED DATA • ${rows[0].date} to ${rows.at(-1).date} • Not actual transactions or tracked visitors.`;
    $('#biContent').innerHTML = `
        <div class="bi-kpis overview-kpis">${metrics.map(([label, value]) => `<div class="panel"><small>${label}</small><div class="metric">${value}</div></div>`).join('')}</div>
        <div class="bi-grid">${charts.map(([title], i) => `<div class="panel bi-chart ${i === 0 ? 'wide' : ''}"><h3>${title}</h3><div id="demoViz91-${i}"></div></div>`).join('')}</div>
        <div class="panel"><h3>Brand leaderboard</h3><table class="table"><thead><tr><th>Brand</th><th>Units sold</th><th>Share</th></tr></thead><tbody>${brands.map(([name, n]) => `<tr><td>${name}</td><td>${n}</td><td>${(100 * n / sum('units')).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>`;
    charts.forEach(([title, type, data], i) => plotBI($(`#demoViz91-${i}`), type, data));
    $('#biExport').onclick = () => {
        const csv = ['source,date,orders,units,revenue_myr,login_sessions,page_views,' + demoBrands91.join(','), ...rows.map(r => ['SIMULATED', r.date, r.orders, r.units, r.revenue, r.logins, r.views, ...demoBrands91.map(b => r.brands.filter(x => x === b).length)].join(','))].join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'paradoxical-simulated-analytics.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
}
businessView = businessView91;
drawBusiness = function () {
    document.querySelectorAll('#biContent canvas').forEach(c => window.Chart?.getChart?.(c)?.destroy());
    const live = $('[data-analytics-source="live"]')?.getAttribute('aria-pressed') === 'true';
    if (live) {
        $('#analyticsNotice91').textContent = 'RECORDED ACTIVITY • Supabase prototype records; not real payments.';
        liveDrawBusiness91();
    }
    else
        drawDemo91();
};
/* Drawer uses the existing bag state and stock validation. */
function openBag91() {
    if (!user || adminToken)
        return;
    let drawer = $('#archiveBag91');
    if (!drawer) {
        drawer = document.createElement('dialog');
        drawer.id = 'archiveBag91';
        document.body.append(drawer);
    }
    drawer.innerHTML = `<div class="drawer-head91"><h3>YOUR BAG</h3><button type="button" data-drawer-close91 aria-label="Close bag">×</button></div>
        ${bag.length ? bag.map((item, i) => { const p = find(item.id); return p ? `<div class="drawer-item91"><img src="${esc(p.image)}" alt="${esc(p.name)}"><div><strong>${esc(p.name)}</strong><p>${esc(item.size)} · ${money(p.price)}</p><label>Quantity <input type="number" min="1" max="${stockFor(p, item.size)}" value="${item.qty}" data-drawer-qty91="${i}"></label><button type="button" data-drawer-remove91="${i}">Remove</button></div></div>` : ''; }).join('') : '<p>Your bag is empty.</p>'}
        <div class="drawer-bottom91"><h3>${money(bag.reduce((n, x) => n + (find(x.id)?.price || 0) * x.qty, 0))}</h3><a class="btnx" href="bag.html">VIEW BAG</a> <a class="btnx outline" href="orders.html">MY ORDERS</a> ${bag.length ? '<a class="btnx" href="checkout.html">CHECKOUT</a>' : ''}</div>`;
    if (!drawer.open)
        drawer.showModal();
    drawer.onclick = e => {
        if (e.target === drawer || e.target.closest('[data-drawer-close91]'))
            drawer.close();
        const remove = e.target.closest('[data-drawer-remove91]');
        if (remove) {
            bag.splice(Number(remove.dataset.drawerRemove91), 1);
            sync();
            openBag91();
        }
        if (e.target.closest('a'))
            drawer.close();
    };
    drawer.onchange = e => {
        if (!e.target.matches('[data-drawer-qty91]'))
            return;
        const item = bag[Number(e.target.dataset.drawerQty91)], qty = Number(e.target.value);
        const other = bag.filter(x => x !== item && x.id === item.id && x.size === item.size).reduce((n, x) => n + x.qty, 0);
        if (Number.isInteger(qty) && qty >= 1 && qty + other <= stockFor(find(item.id), item.size)) {
            item.qty = qty;
            sync();
        }
        else
            notify('Invalid quantity or stock limit');
        openBag91();
    };
}
document.addEventListener('click', e => {
    const source = e.target.closest('[data-analytics-source]');
    if (source) {
        document.querySelectorAll('[data-analytics-source]').forEach(b => b.setAttribute('aria-pressed', String(b === source)));
        drawBusiness();
    }
    const link = e.target.closest('#nav a[href="bag.html"]');
    if (link && user && !adminToken && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openBag91();
    }
}, true);
