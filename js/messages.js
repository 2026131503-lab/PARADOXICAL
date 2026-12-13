/* PARADOXICAL | Submission messaging. */

// Private submission conversations; access enforced by database RLS.
let selectedPhotos = [];
const readPhoto = f => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(f); });
const goodFile = f => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type) && f.size > 0 && f.size <= 1048576;
const submissionPhotos = p => (Array.isArray(p.photos) ? p.photos : [p.photo]).filter(validSubmissionPhoto);
const photoGallery = photos => photos.length ? `<div class="px-photo-grid">${photos.map(p => `<img src="${esc(p)}" alt="Submitted photo">`).join('')}</div>` : '<p>No photo supplied.</p>';
document.addEventListener('change', e => {
    if (e.target.name !== 'photo' || !$('#submissionPreview'))
        return;
    const files = [...e.target.files];
    e.target.value = '';
    if (files.some(f => !goodFile(f)) || files.length + selectedPhotos.length > 6)
        return notify('Maximum 6 JPG, PNG or WEBP photos, 1 MB each.');
    selectedPhotos.push(...files);
    drawSelected();
});
async function drawSelected() {
    const el = $('#submissionPreview');
    if (!el)
        return;
    const photos = await Promise.all(selectedPhotos.map(readPhoto));
    el.innerHTML = `<div class="px-photo-grid">${photos.map((p, i) => `<div><img src="${esc(p)}" alt="Preview"><button type="button" class="btnx outline" data-remove-photo="${i}">Remove</button></div>`).join('')}</div>`;
}
const getChat = id => cloudRequest('/rest/v1/px_messages?submission_id=eq.' + encodeURIComponent(id) + '&order=created_at.asc', {}, token());
async function sellerChatPhotos(id) { return (await getChat(id)).filter(m => !m.from_admin).flatMap(m => submissionPhotos({ photos: m.photos })); }
async function openChat(id) {
    if (!token())
        return notify('Cloud login required.');
    let sellerName = 'Customer';
    try {
        sellerName = await cloudRequest('/rest/v1/rpc/px_submission_name', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ thread_id: id }) }, token()) || 'Customer';
    }
    catch (e) {
        console.warn('Name lookup unavailable', e.message);
    }
    const d = document.createElement('dialog');
    d.className = 'store-editor px-chat-dialog';
    d.innerHTML = `<div class="editor-head"><h3>${adminToken ? 'Contact ' + esc(sellerName) : 'Messages from PARADOXICAL'}</h3><button class="btnx outline" data-chat-close>Close</button></div><div class="px-chat-log" aria-live="polite"></div><form><label>Message<textarea name="message" maxlength="2000" class="form-control" placeholder="Ask a question or reply…"></textarea></label><label class="btnx outline editor-upload">+ Attach photos<input type="file" name="attachments" multiple accept="image/jpeg,image/png,image/webp"></label><div class="px-attachments"></div><button class="btnx" type="submit">Send message</button> <button class="btnx outline" type="button" data-refresh>Refresh</button>${adminToken ? '<button class="btnx outline" type="button" data-request>Request more photos</button>' : ''}<p role="status"></p></form>`;
    document.body.append(d);
    d.showModal();
    const form = d.querySelector('form'), status = d.querySelector('[role=status]'), log = d.querySelector('.px-chat-log');
    let busy = false, attachments = [], lastSignature = '';
    async function refresh() {
        try {
            const rows = await getChat(id);
            const signature = rows.map(m => m.id).join(',');
            if (signature !== lastSignature || !log.innerHTML) {
                lastSignature = signature;
                log.innerHTML = rows.map(m => `<article class="px-message ${m.from_admin === Boolean(adminToken) ? 'mine' : ''}"><small>${m.from_admin ? 'PARADOXICAL Admin' : esc(sellerName)} · ${esc(new Date(m.created_at).toLocaleString())}</small><p>${esc(m.body)}</p>${photoGallery(submissionPhotos({ photos: m.photos })).replace('<p>No photo supplied.</p>', '')}</article>`).join('') || '<p>No messages yet.</p>';
                log.scrollTop = log.scrollHeight;
            }
            if (d.open)
                await markThreadRead(id, rows);
        }
        catch (e) {
            status.textContent = e.message;
        }
    }
    const timer = setInterval(() => {
        if (!busy)
            refresh();
    }, 10000);
    d.addEventListener('close', () => { clearInterval(timer); d.remove(); });
    d.querySelector('[data-chat-close]').onclick = () => d.close();
    d.querySelector('[data-refresh]').onclick = refresh;
    if (adminToken)
        d.querySelector('[data-request]').onclick = () => { form.elements.message.value = 'Hi! Could you send more photos of the item, including the front, back, label and any defects? Thank you.'; };
    const preview = d.querySelector('.px-attachments');
    let previewVersion = 0;
    async function drawAttachments() {
        const version = ++previewVersion;
        const photos = await Promise.all(attachments.map(readPhoto));
        if (version !== previewVersion)
            return;
        preview.innerHTML = `<small>${photos.length}/6 photos selected</small><div class="px-photo-grid">${photos.map((src, i) => `<div><img src="${esc(src)}" alt="Attachment ${i + 1}"><button type="button" class="btnx outline" data-attachment-remove="${i}">Remove</button></div>`).join('')}</div>`;
    }
    form.elements.attachments.onchange = () => {
        const files = [...form.elements.attachments.files];
        form.elements.attachments.value = '';
        if (files.some(f => !goodFile(f)) || attachments.length + files.length > 6) {
            status.textContent = 'Maximum 6 JPG, PNG or WEBP photos, 1 MB each.';
            return;
        }
        attachments.push(...files);
        status.textContent = '';
        drawAttachments();
    };
    preview.onclick = e => {
        const b = e.target.closest('[data-attachment-remove]');
        if (b && !busy) {
            attachments.splice(Number(b.dataset.attachmentRemove), 1);
            drawAttachments();
        }
    };
    form.onsubmit = async (e) => {
        e.preventDefault();
        if (busy)
            return;
        busy = true;
        const b = form.querySelector('[type=submit]');
        b.disabled = true;
        try {
            const files = [...attachments], body = form.elements.message.value.trim();
            if (files.length > 6 || files.some(f => !goodFile(f)))
                throw Error('Maximum 6 photos, 1 MB each.');
            if (!body && !files.length)
                throw Error('Enter a message or attach photos.');
            await cloudRequest('/rest/v1/px_messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ submission_id: id, body, photos: await Promise.all(files.map(readPhoto)), from_admin: Boolean(adminToken) }) }, token());
            form.reset();
            attachments = [];
            drawAttachments();
            status.textContent = 'Sent';
            await refresh();
        }
        catch (e) {
            status.textContent = e.message;
        }
        finally {
            busy = false;
            b.disabled = false;
        }
    };
    await refresh();
}
document.addEventListener('click', e => {
    const remove = e.target.closest('[data-remove-photo]');
    if (remove) {
        selectedPhotos.splice(Number(remove.dataset.removePhoto), 1);
        drawSelected();
    }
    const b = e.target.closest('[data-chat]');
    if (b)
        openChat(b.dataset.chat);
});
// Read receipts are shared across devices; only the recipient can mark a message read.
let notificationBusy = false;
function badgeFor(el, n) {
    if (!el)
        return;
    let badge = el.querySelector(':scope > .px-notification');
    if (!n) {
        badge?.remove();
        return;
    }
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'px-notification';
        el.append(badge);
    }
    badge.textContent = n > 99 ? '99+' : String(n);
    badge.setAttribute('aria-label', `${n} unread or pending`);
}
async function markThreadRead(id, rows) {
    const ids = rows.filter(m => m.from_admin !== Boolean(adminToken) && !m.read_at).map(m => m.id);
    for (let i = 0; i < ids.length; i += 50) {
        await cloudRequest('/rest/v1/px_messages?id=in.(' + ids.slice(i, i + 50).join(',') + ')&read_at=is.null', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ read_at: new Date().toISOString() }) }, token());
    }
    refreshNotifications();
}
async function refreshNotifications() {
    if (!token() || !user || notificationBusy)
        return;
    notificationBusy = true;
    try {
        let counts = new Map(), total = 0;
        for (let offset = 0;; offset += 100) {
            const rows = await cloudRequest('/rest/v1/px_messages?select=id,submission_id&from_admin=eq.' + String(!adminToken) + '&read_at=is.null&order=id&limit=100&offset=' + offset, {}, token());
            for (const r of rows) {
                counts.set(r.submission_id, (counts.get(r.submission_id) || 0) + 1);
                total++;
            }
            if (rows.length < 100)
                break;
        }
        document.querySelectorAll('[data-chat]').forEach(b => badgeFor(b, counts.get(b.dataset.chat) || 0));
        const nav = document.querySelector('#nav .navbar-nav');
        if (!adminToken) {
            const link = nav?.querySelector('.px-dropdown-panel a[href="submissions.html"]');
            badgeFor(link, total);
            badgeFor(link?.closest('.px-dropdown')?.querySelector('summary'), total);
        }
        if (adminToken) {
            badgeFor(nav?.querySelector('[href="review.html"]'), total);
            let pending = 0;
            for (let offset = 0;; offset += 100) {
                const rows = await cloudRequest('/rest/v1/px_activity?select=id&kind=eq.submission&status=eq.pending&order=id&limit=100&offset=' + offset, {}, token());
                pending += rows.length;
                if (rows.length < 100)
                    break;
            }
            const link = nav?.querySelector('[href="review.html"]');
            if (link) {
                link.title = `${total} unread messages · ${pending} pending submissions`;
                badgeFor(link, total + pending);
            }
        }
    }
    catch (e) {
        console.warn('Notifications unavailable:', e.message);
    }
    finally {
        notificationBusy = false;
    }
}
setInterval(refreshNotifications, 10000);
