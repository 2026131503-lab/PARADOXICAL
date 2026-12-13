/* PARADOXICAL | Customer profile and shopping features. */

// V8.1: private account metadata, navigation and size-specific demo stock.
const localUsed = read('variantUsed', {});
function variantsOf(p) { return Array.isArray(p.variants) && p.variants.length ? p.variants : [{ size: p.size || 'M', stock: Number(p.stock) || 0 }]; }
function stockFor(p, size) { const v = variantsOf(p).find(v => v.size === size); return p.archived || !v || v.available === false ? 0 : Math.max(0, Number(v.stock) || 0); }
function availableStock(p) { return variantsOf(p).reduce((n, v) => n + stockFor(p, v.size), 0); }
function parseVariants(text) {
    const out = text.trim().split(/\n/).map(line => {
        const m = line.trim().match(/^([^:]{1,30}):\s*(\d+)$/);
        if (!m || !Number.isSafeInteger(+m[2]) || +m[2] > 100000)
            throw Error('Use size:quantity on each line.');
        return { size: m[1].trim().toUpperCase(), stock: +m[2] };
    });
    if (new Set(out.map(v => v.size)).size !== out.length || out.some(v => !v.size))
        throw Error('Use unique size names.');
    return out;
}
let profile81 = {}, profileError81 = '';
async function loadProfile81() {
    if (!user || adminToken)
        return;
    profile81 = read('profile81_' + user, {});
    if (memberToken) {
        try {
            const a = await cloudRequest('/auth/v1/user', {}, memberToken);
            profile81 = a.user_metadata || {};
            profile81.email = a.email;
        }
        catch (e) {
            profileError81 = 'Unable to load cloud profile. Sign in again before saving.';
        }
    }
}
const avatar81 = () => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(profile81.avatar || '') ? `<img src="${esc(profile81.avatar)}" alt="Profile photo">` : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>';
profileView = () => section('My account', `<div class="px8-links"><a href="submissions.html">My submissions & messages</a><a href="wishlist.html">Wishlist</a></div><form id="profile81" class="panel"><div class="profile-head"><div class="avatar81 large" id="avatarPreview">${avatar81()}</div><div><h3>${esc(profile81.full_name || read('names', {})[user] || 'Member')}</h3><label class="btnx outline editor-upload">Change photo<input type="file" id="avatarFile" accept="image/jpeg,image/png,image/webp"></label> <button type="button" class="btnx outline" id="avatarRemove">Remove photo</button></div></div><p>Academic prototype: use fictional contact details.</p><p role="status">${esc(profileError81)}</p><div class="profile-fields">${[['full_name', 'Full name'], ['email', 'Account email'], ['phone', 'Phone number'], ['address', 'Shipping address'], ['postcode', 'Postcode'], ['city', 'City'], ['state', 'State'], ['country', 'Country']].map(([k, l]) => `<label>${l}<input class="form-control" name="${k}" maxlength="200" ${k === 'email' ? 'type="email" readonly' : k === 'full_name' ? 'required' : k === 'phone' ? 'type="tel"' : ''} value="${esc(k === 'email' ? user : profile81[k] || (k === 'full_name' ? read('names', {})[user] || '' : k === 'country' ? 'Malaysia' : ''))}"></label>`).join('')}</div><button class="btnx" type="submit">Save changes</button></form>`);
function setup81() {
    if (!user)
        return;
    const page = document.body.dataset.page;
    const a = document.querySelector('#nav a[href="profile.html"]');
    if (a) {
        a.classList.add('avatar81');
        a.innerHTML = avatar81();
        a.setAttribute('aria-label', 'My account');
        a.title = 'My account';
    }
    updateBackButton97();
    const f = $('#profile81');
    if (f) {
        let avatar = profile81.avatar || '';
        $('#avatarFile').onchange = async (e) => {
            const file = e.target.files[0];
            if (!file)
                return;
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5000000)
                return notify('Choose JPG, PNG or WEBP under 5 MB');
            try {
                const bitmap = await createImageBitmap(file);
                const c = document.createElement('canvas');
                c.width = c.height = 256;
                const side = Math.min(bitmap.width, bitmap.height);
                c.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
                bitmap.close();
                avatar = c.toDataURL('image/jpeg', .75);
                $('#avatarPreview').innerHTML = `<img src="${avatar}" alt="Preview">`;
            }
            catch {
                notify('Unable to read photo');
            }
        };
        $('#avatarRemove').onclick = () => { avatar = ''; $('#avatarPreview').textContent = 'No photo'; };
        f.onsubmit = async (e) => {
            e.preventDefault();
            const b = f.querySelector('[type=submit]');
            b.disabled = true;
            try {
                if (profileError81)
                    throw Error(profileError81);
                const data = Object.fromEntries(new FormData(f));
                delete data.email;
                data.avatar = avatar;
                if (memberToken)
                    await cloudRequest('/auth/v1/user', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }, memberToken);
                else
                    save('profile81_' + user, data);
                profile81 = data;
                save('names', { ...read('names', {}), [user]: data.full_name });
                render();
                notify('Profile saved');
            }
            catch (e) {
                notify(e.message);
            }
            finally {
                b.disabled = false;
            }
        };
    }
    if ($('#recipient'))
        $('#recipient').value = profile81.full_name || '';
}
