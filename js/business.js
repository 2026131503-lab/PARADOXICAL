/* PARADOXICAL | Business activity and analytics. */

// Shared authenticated activity. Demo checkout is not a payment or stock reservation.
let memberToken = sessionStorage.getItem('px7_member_token'), activity = [], story = '', activityError = '';
const token = () => adminToken || memberToken;
async function activityWrite(kind, payload) {
    if (!token())
        throw Error('Sign in with a cloud customer account to sync this record.');
    activityTime96 = 0;
    return cloudRequest('/rest/v1/px_activity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, payload }) }, token());
}
async function loadBusiness(includeActivity = true) {
    activityError = '';
    const content = async () => {
        if (configured()) {
            const c = await cloudRequest('/rest/v1/px_content?select=story,settings&id=eq.1');
            story = c[0]?.story || '';
            contentSettings = c[0]?.settings || {};
        }
    };
    const records = async () => {
        if (token() && includeActivity) {
            const rows = [];
            for (let offset = 0;; offset += 100) {
                const a = await cloudRequest('/rest/v1/px_activity?select=*&order=created_at.desc&limit=100&offset=' + offset, {}, token());
                rows.push(...a);
                if (a.length < 100)
                    break;
            }
            activity = rows;
        }
    };
    await Promise.all([content().catch(e => console.warn(e)), records().catch(e => { activityError = e.message; })]);
}
const originalAbout = aboutStory;
/* Editorial brand narrative. The editable cloud story remains separate. */
aboutStory = () => `
    <article class="archive-story92">
        <section class="story-hero92">
            <div class="story-triptych92">
                <img src="assets/hero-12.webp" alt="Archive outerwear">
                <img src="assets/hero-22.webp" alt="Archive jacket">
                <img src="assets/hero-25.webp" alt="Independent streetwear">
            </div>
            <div class="story-title92">
                <p class="tag">KUALA LUMPUR / EST. 2026</p>
                <h1>LOCAL ROOTS.<br>GLOBAL CULTURE.</h1>
                <p>Independent streetwear retailer. Malaysian roots, worldwide influences.</p>
                <a href="#story-origin" class="btnx">Scroll to discover ↓</a>
            </div>
        </section>
        <section id="story-origin" class="story-chapter92" data-motion-reveal>
            <img src="assets/editorial-kl.webp" loading="lazy" alt="Streetwear styling on a Kuala Lumpur street">
            <div>
                <p class="tag">01 / THE CURATION</p>
                <h2>FROM KL TO EVERYWHERE.</h2>
                <p>Kuala Lumpur is the starting point, not the boundary. PARADOXICAL brings selected Malaysian and international streetwear labels into one independent retail and resale space.</p>
                <p>From graphic tees to technical outerwear, the archive is built around distinctive design, individuality and the freedom to mix local and global influences.</p>
            </div>
        </section>
        <section class="story-chapter92 story-reverse92" data-motion-reveal>
            <img src="assets/editorial-trapstar.webp" loading="lazy" alt="Model wearing a Trapstar graphic outfit">
            <div>
                <p class="tag">02 / THE PHILOSOPHY</p>
                <h2>CURATED. NOT CONFORMED.</h2>
                <p>The philosophy is simple: a compelling piece deserves attention regardless of where it comes from. Local creativity stands alongside international design, with both new and pre-owned pieces finding their place in the archive.</p>
                <p>Buy with intention. Wear without rules. Pass it forward.</p>
            </div>
        </section>
        <section class="story-wide92 story-community95" data-motion-reveal>
            <img class="story-community-image95" src="assets/editorial-community.webp" loading="lazy" alt="Group streetwear fashion editorial in a parking garage">
            <div class="story-title92">
                <p class="tag">03 / THE COMMUNITY</p>
                <h2>DIFFERENT LABELS.<br>ONE CULTURE.</h2>
                <p>For the collectors, the curious and the individuals who refuse to blend in. A shared appreciation of streetwear connects different labels and different cities.</p>
            </div>
        </section>
        <section class="story-chapter92" data-motion-reveal>
            <img src="assets/editorial-archive.webp" loading="lazy" alt="Clothing racks in an industrial exhibition space">
            <div>
                <p class="tag">04 / THE FUTURE</p>
                <h2>THE ARCHIVE NEVER STANDS STILL.</h2>
                <p>Discover the next piece, revisit an old favourite or give a garment a second life. PARADOXICAL is a space for discovery, resale and an evolving personal style.</p>
            </div>
        </section>
        <section class="story-note92 panel" data-motion-reveal>
            <p class="tag">ARCHIVE NOTES</p>
            <p style="white-space:pre-wrap">${esc(story || 'Local and international streetwear. Curated without boundaries.')}</p>
            ${adminToken ? '<button class="btnx" id="editStory">Edit story</button>' : ''}
            <small>Independent retailer and reseller concept. Creative editorial narrative and reference fashion photography for an academic prototype. Images do not imply affiliation or endorsement.</small>
        </section>
        <section class="story-end92" data-motion-reveal>
            <h2>BUY. WEAR. RESELL. REPEAT.</h2>
            <p>THE CULTURE LIVES ON.</p>
            <a class="btnx" href="shop.html">Explore the archive ↗</a>
        </section>
    </article>`;
let reviewFilter = 'all';
const validSubmissionPhoto = p => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p || '');
function reviewView() { const rows = activity.filter(r => r.kind === 'submission'), label = r => r.published_product_id ? 'published' : r.status; return section('Customer submissions', `<p>${esc(activityError)}</p><div class="bi-kpis">${['all', 'pending', 'accepted', 'rejected', 'published'].map(k => `<div class="panel"><small>${k === 'all' ? 'TOTAL SUBMISSIONS' : k.toUpperCase()}</small><div class="metric">${rows.filter(r => k === 'all' || label(r) === k).length}</div></div>`).join('')}</div><label>Filter status <select id="reviewFilter" class="form-select">${['all', 'pending', 'accepted', 'rejected', 'published'].map(k => `<option value="${k}" ${reviewFilter === k ? 'selected' : ''}>${k.toUpperCase()}</option>`).join('')}</select></label><div class="table-responsive"><table class="table"><thead><tr><th>Item / reference</th><th>Customer</th><th>Status</th><th>Review</th></tr></thead><tbody>${rows.filter(r => reviewFilter === 'all' || label(r) === reviewFilter).map(r => `<tr><td>${submissionPhotos(r.payload).length ? `<img width="80" src="${esc(submissionPhotos(r.payload)[0])}" alt="Submitted item">` : ''}<p>${esc(r.payload.name)}<br><small>${esc(r.id.slice(0, 8))} · ${esc(r.created_at.slice(0, 10))}</small></p></td><td>${esc(r.payload.email)}</td><td>${esc(label(r).toUpperCase())}</td><td><button class="btnx outline" data-details="${r.id}">View details</button> <button class="btnx outline" data-chat="${r.id}">Contact seller</button></td></tr>`).join('')}</tbody></table></div>`); }
function submissionDetails(r) {
    const p = r.payload, d = document.createElement('dialog');
    d.className = 'store-editor';
    d.innerHTML = `<div class="editor-head"><h3>${esc(p.name)}</h3><button class="btnx outline" data-close>Close</button></div>${photoGallery(submissionPhotos(p))}<button class="btnx outline" data-chat="${r.id}">Contact seller</button><p>${esc(p.brand)} · ${esc(p.category || 'Unspecified')} · ${esc(p.size)} · ${esc(p.condition)} · ${money(p.price)}</p><p>${esc(p.description)}</p><p>Reference: ${esc(r.id)}<br>Date: ${esc(r.created_at)}</p><label>Admin remarks<textarea class="form-control" id="reviewRemarks" maxlength="1000">${esc(r.remarks || '')}</textarea></label><p role="status" id="reviewMessage"></p>${r.published_product_id ? `<a class="btnx" href="product.html?id=${r.published_product_id}">View published product</a>` : r.status === 'accepted' ? '<button class="btnx" data-publish>Publish to Shop</button> <button class="btnx outline" data-decision="pending">Undo Approval</button>' : r.status === 'pending' ? '<button class="btnx" data-decision="accepted">Accept</button> <button class="btnx outline" data-decision="rejected">Reject</button>' : ''}${!r.published_product_id ? '<button class="btnx outline" data-remove>Remove</button>' : ''}</div>`;
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.onclick = async (e) => {
        const b = e.target.closest('button');
        if (!b)
            return;
        if (b.dataset.chat) {
            d.close();
            return;
        }
        if (b.hasAttribute('data-close'))
            return d.close();
        if (b.hasAttribute('data-publish')) {
            let id;
            do {
                id = 26 + crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000;
            } while (find(id));
            const photos = [];
            for (const photo of [...submissionPhotos(p), ...await sellerChatPhotos(r.id)]) {
                const blob = await (await fetch(photo)).blob();
                photos.push(new File([blob], 'submission.' + blob.type.split('/')[1], { type: blob.type }));
            }
            d.close();
            openEditor({ id, name: p.name, brand: p.brand, category: p.category || '', size: p.size, condition: p.condition, price: Number(p.price), stock: 1, images: photos }, true, r.id);
            return;
        }
        if (b.hasAttribute('data-remove')) {
            if (!confirm('Permanently remove this submission and its conversation?'))
                return;
            b.disabled = true;
            try {
                await cloudRequest('/rest/v1/rpc/remove_unpublished_submission', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ submission_id: r.id })
                }, adminToken);
                activity = activity.filter(item => item.id !== r.id);
                activityTime96 = 0;
                d.close();
                await loadBusiness();
                render();
            }
            catch (err) {
                d.querySelector('#reviewMessage').textContent = err.message;
                b.disabled = false;
            }
            return;
        }
        if (!b.dataset.decision || !confirm('Confirm ' + b.dataset.decision + '?'))
            return;
        b.disabled = true;
        try {
            await cloudRequest('/rest/v1/px_activity?id=eq.' + r.id + '&published_product_id=is.null&status=eq.' + (b.dataset.decision === 'pending' ? 'accepted' : 'pending'), { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify({ status: b.dataset.decision, remarks: d.querySelector('#reviewRemarks').value }) }, adminToken).then(a => {
                if (!a.length)
                    throw Error('Already reviewed');
            });
            activityTime96 = 0;
            d.close();
            await loadBusiness();
            render();
        }
        catch (err) {
            d.querySelector('#reviewMessage').textContent = err.message;
            b.disabled = false;
        }
    };
    d.showModal();
}
document.addEventListener('click', e => {
    const b = e.target.closest('[data-details]');
    if (b && adminToken) {
        const r = activity.find(x => x.id === b.dataset.details);
        if (r)
            submissionDetails(r);
    }
});
document.addEventListener('change', e => {
    if (e.target.id === 'reviewFilter') {
        reviewFilter = e.target.value;
        render();
    }
});
function businessView() { return section('Business overview', `<p class="tag">ADMINISTRATION / DEMO BUSINESS INTELLIGENCE</p><p>${esc(activityError || 'Shared activity from Supabase. Orders are simulated; inventory is the current catalogue.')}</p><div class="bi-tools"><label>Activity period <select id="biPeriod"><option value="0">All time</option><option value="7">7 days</option><option value="30">30 days</option><option value="180">6 months</option><option value="365">12 months</option></select></label><button class="btnx outline" id="biExport">Export CSV</button></div><div id="biContent"></div>`); }
function drawBusiness() {
    if (window.Chart?.getChart)
        document.querySelectorAll("#biContent canvas").forEach(c => window.Chart.getChart(c)?.destroy());
    const days = Number($('#biPeriod').value), rows = activity.filter(r => !days || Date.parse(r.created_at) >= Date.now() - days * 86400000), os = rows.filter(r => r.kind === 'order'), ss = rows.filter(r => r.kind === 'submission'), cs = rows.filter(r => r.kind === 'customer'), items = os.flatMap(r => r.payload.items || []), sum = a => a.reduce((s, v) => s + Number(v || 0), 0), group = (a, key, val = () => 1) => { const m = new Map(); a.forEach(x => { const k = key(x); m.set(k, (m.get(k) || 0) + val(x)); }); return [...m]; }, months = group(os, r => r.created_at.slice(0, 7), r => Number(r.payload.total) || 0).sort(), ordersMonth = group(os, r => r.created_at.slice(0, 7)).sort(), growth = group(cs, r => r.created_at.slice(0, 7)).sort();
    let cumulative = 0;
    const charts = [['Revenue performance', 'line', months], ['Inventory by category', 'column', group(products, p => p.category)], ['Inventory status', 'doughnut', [['Available', products.filter(p => availableStock(p) > 0).length], ['Sold out', products.filter(p => !availableStock(p)).length]]], ['Sales by brand', 'bar', group(items, p => p.brand || 'Unknown', p => Number(p.qty) || 0)], ['Order fulfillment', 'pie', ['Placed Order', 'Waiting for Courier', 'In Transit', 'Out for Delivery', 'Delivered', 'Cancelled'].map(k => [k, os.filter(r => (r.fulfillment || 'Placed Order') === k).length])], ['Monthly orders', 'column', ordersMonth], ['Customer growth', 'line', growth.map(([k, v]) => [k, cumulative += v])], ['Submission status', 'pie', ['accepted', 'pending', 'rejected', 'published'].map(k => [k.toUpperCase(), ss.filter(r => (r.published_product_id ? 'published' : r.status) === k).length])], ['Price distribution', 'column', [[0, 100], [100, 200], [200, 300], [300, 400], [400, Infinity]].map(([a, b]) => [b === Infinity ? 'RM 400+' : `RM ${a}–${b - 1}`, products.filter(p => p.price >= a && p.price < b).length])]];
    $('#biContent').innerHTML = `<div class="bi-kpis overview-kpis">${[['Demo revenue', money(sum(os.map(r => r.payload.total)))], ['Orders', os.length], ['Products', products.length], ['Available stock', sum(products.map(p => availableStock(p)))], ['Recorded customers', new Set(cs.map(r => r.owner)).size], ['Pending submissions', ss.filter(r => r.status === 'pending').length]].map(([k, v]) => `<div class="panel"><small>${k}</small><div class="metric">${v}</div></div>`).join('')}</div><div class="bi-grid">${charts.map(([t, k, d], i) => `<div class="panel bi-chart ${i === 0 ? 'wide' : ''}"><h3>${t}</h3><div id="viz${i}"></div></div>`).join('')}</div><div class="panel"><h3>Recent orders</h3>${os.slice(0, 5).map(r => `<p>${esc(r.created_at.slice(0, 10))} · ${money(r.payload.total)}</p>`).join('') || 'No orders yet.'}<h3>Recent submissions</h3>${ss.slice(0, 5).map(r => `<p>${esc(r.payload.name)} · ${esc((r.published_product_id ? "published" : r.status).toUpperCase())}</p>`).join('') || 'No submissions yet.'}<h3>Top selling products</h3>${group(items, p => p.name || 'Unknown', p => Number(p.qty) || 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `<p>${esc(k)} · ${v}</p>`).join('') || 'No sales yet.'}<h3>Out of stock</h3>${products.filter(p => !availableStock(p)).map(p => `<p>${esc(p.name)}</p>`).join('') || 'None'}</div>`;
    charts.forEach(([t, k, d], i) => plotBI($('#viz' + i), k, d));
    $('#biExport').onclick = () => { const csv = [['kind', 'date', 'status', 'amount'], ...rows.map(r => [r.kind, r.created_at, r.status, Number(r.payload.total || r.payload.price || 0)])].map(a => a.join(',')).join('\n'); const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const a = document.createElement('a'); a.href = u; a.download = 'paradoxical-activity.csv'; a.click(); URL.revokeObjectURL(u); };
}
function plotBI(el, type, data) {
    const maxValue = Math.max(1, ...data.map(x => x[1]));
    const colors = data.map(([, value]) => {
        const shade = Math.round(215 - 175 * value / maxValue);
        return `rgb(${shade},${shade},${shade})`;
    });
    if (!data.length || !data.some(x => x[1] > 0)) {
        el.textContent = 'No data available for this period.';
        return;
    }
    if (window.Chart?.getChart) {
        const canvas = document.createElement('canvas');
        el.replaceChildren(canvas);
        new window.Chart(canvas, { type: type === 'column' ? 'bar' : type, data: { labels: data.map(x => x[0]), datasets: [{ label: el.parentElement.querySelector('h3')?.textContent || 'Value', data: data.map(x => x[1]), backgroundColor: type === 'line' ? '#33333322' : colors, borderColor: type === 'line' ? '#333333' : '#ffffff', borderWidth: type === 'line' ? 3 : 1, fill: type === 'line', tension: .3, pointRadius: 4 }] }, options: { responsive: true, indexAxis: type === 'bar' ? 'y' : 'x', plugins: { legend: { display: ['pie', 'doughnut'].includes(type) } }, ...(['pie', 'doughnut'].includes(type) ? {} : { scales: { [type === 'bar' ? 'x' : 'y']: { beginAtZero: true } } }) } });
        return;
    }
    const max = Math.max(1, ...data.map(x => x[1])), total = data.reduce((s, x) => s + x[1], 0);
    let svg = '', legend = data.map(([k, v], i) => `<span><i style="background:${colors[i]}"></i>${esc(k)}: ${Number(v).toLocaleString('en-MY')}</span>`).join('');
    if (type === 'pie' || type === 'doughnut') {
        let offset = 0;
        svg = data.map(([k, v], i) => { let len = v / total * 251.327; let s = `<circle cx="160" cy="100" r="40" fill="none" stroke="${colors[i]}" stroke-width="${type === 'pie' ? 80 : 28}" stroke-dasharray="${len} ${251.327 - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 160 100)"><title>${esc(k)}: ${v}</title></circle>`; offset += len; return s; }).join('');
    }
    else if (type === 'bar') {
        el.innerHTML = data.map(([k, v], i) => `<div class="bi-bar"><span>${esc(k)}</span><div><i style="width:${v / max * 100}%;background:${colors[i]}"></i></div><b>${v}</b></div>`).join('');
        return;
    }
    else {
        const step = 280 / data.length;
        const pts = data.map(([k, v], i) => [30 + step * (i + .5), 175 - v / max * 145]);
        svg = '<path d="M30 20V175H310" fill="none" stroke="#aaa"/>';
        if (type === 'line')
            svg += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#333333" stroke-width="2"/>`;
        svg += pts.map(([x, y], i) => type === 'line' ? `<circle cx="${x}" cy="${y}" r="4" fill="#333333"><title>${esc(data[i][0])}: ${data[i][1]}</title></circle>` : `<rect x="${x - step * .32}" y="${y}" width="${step * .64}" height="${175 - y}" fill="${colors[i]}"><title>${esc(data[i][0])}: ${data[i][1]}</title></rect>`).join('');
    }
    el.innerHTML = `<svg viewBox="0 0 340 200" role="img" aria-label="${type} chart">${svg}</svg><div class="bi-legend">${legend}</div>`;
}
function configureBusinessUI() {
    const nav = $('#nav .navbar-nav');
    if (nav) {
        for (const a of nav.querySelectorAll('a')) {
            const href = a.getAttribute('href');
            if (adminToken ? ['sell.html', 'wishlist.html', 'bag.html'].includes(href) : href === 'dashboard.html')
                a.remove();
        }
        if (adminToken && !nav.querySelector('[href="review.html"]'))
            nav.querySelector('[data-logout]').insertAdjacentHTML('beforebegin', '<a href="review.html">Customer submissions</a>');
    }
    if (adminToken) {
        document.querySelectorAll('.wish,#add,footer a[href="submissions.html"]').forEach(e => e.remove());
    }
    if (adminToken)
        document.querySelectorAll('#nav a[href="dashboard.html"]').forEach(a => { a.textContent = 'Business Overview'; });
    if ($('#biPeriod')) {
        $('#biPeriod').onchange = drawBusiness;
        drawBusiness();
    }
    if ($('#editStory'))
        $('#editStory').onclick = async () => {
            const value = prompt('Edit brand story', story || document.querySelector('.panel p[style]').textContent);
            if (value === null)
                return;
            try {
                await cloudRequest('/rest/v1/px_content?on_conflict=id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: 1, story: value }) }, adminToken);
                story = value;
                render();
            }
            catch (e) {
                notify(e.message);
            }
        };
}
document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-review]');
    if (!b || !adminToken)
        return;
    b.disabled = true;
    try {
        await cloudRequest('/rest/v1/px_activity?id=eq.' + encodeURIComponent(b.dataset.review), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: b.dataset.status }) }, adminToken);
        await loadBusiness();
        render();
    }
    catch (e) {
        notify(e.message);
        b.disabled = false;
    }
});
const localSubmissions = submissions;
submissions = () => memberToken ? activity.filter(r => r.kind === 'submission').map(r => ({ ...r.payload, status: r.published_product_id ? 'Published' : r.status, remarks: r.remarks, id: r.id, date: r.created_at })) : localSubmissions();
