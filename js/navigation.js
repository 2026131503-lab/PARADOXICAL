/* PARADOXICAL | Navigation and dropdown controls. */

// Shared responsive navigation, keyboard-accessible native button.
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('nav');
menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('#nav a').forEach(link => {
    if (link.getAttribute('href') === location.pathname.split('/').pop()) {
        link.setAttribute('aria-current', 'page');
    }
});
document.querySelector('[data-logout]').addEventListener('click', () => {
    adminSignOut();
    sessionStorage.removeItem('px7_member_token');
    sessionStorage.removeItem('px3_user');
    location.assign('index.html');
});
// V8.4: disclosure menus; existing links remain the source of role permissions.
function setupDropdowns84() {
    const nav = document.querySelector('#nav .navbar-nav');
    if (!nav || !user)
        return;
    const closeAll = () => nav.querySelectorAll('.px-dropdown[open]').forEach(d => d.open = false);
    const add = (href, items) => {
        const a = nav.querySelector(':scope > a[href="' + href + '"]');
        if (!a)
            return;
        const d = document.createElement('details');
        d.className = 'px-dropdown';
        const s = document.createElement('summary');
        s.className = 'px-dropdown-trigger';
        // Keep the original bag counter and account avatar, if present.
        while (a.firstChild)
            s.append(a.firstChild);
        if (a.classList.contains('avatar81')) {
            s.classList.add('px-account-trigger');
            s.setAttribute('aria-label', 'Account menu');
        }
        const arrow = document.createElement('span');
        arrow.className = 'px-chevron';
        arrow.setAttribute('aria-hidden', 'true');
        s.append(arrow);
        const panel = document.createElement('div');
        panel.className = 'px-dropdown-panel';
        for (const [label, url] of items) {
            const link = document.createElement('a');
            link.textContent = label;
            link.href = url;
            if (location.pathname.split('/').pop() === url)
                link.setAttribute('aria-current', 'page');
            panel.append(link);
        }
        d.append(s, panel);
        a.replaceWith(d);
        d.addEventListener('toggle', () => {
            if (d.open)
                nav.querySelectorAll('.px-dropdown[open]').forEach(other => {
                    if (other !== d)
                        other.open = false;
                });
        });
    };
    add('shop.html', [['Shop all', 'shop.html?clear=1'], ...[...new Set(products.map(p => p.category))].filter(c => c && c.toLowerCase() !== 'tops').map(c => [c, 'shop.html?category=' + encodeURIComponent(c)])]);
    if (adminToken) {
        add('inventory.html', [['Inventory', 'inventory.html'], ['Orders', 'manage-orders.html'], ['Customers', 'customers.html']]);
        // Reuse the customer account disclosure styling, without a profile page.
        const logout = nav.querySelector('[data-logout]');
        if (logout && !nav.querySelector('.px-admin-account')) {
            const d = document.createElement('details');
            d.className = 'px-dropdown px-admin-account';
            const summary = document.createElement('summary');
            summary.className = 'px-dropdown-trigger px-account-trigger';
            summary.setAttribute('aria-label', 'Admin account menu');
            summary.innerHTML = '<span class="px-admin-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg></span><span class="px-chevron" aria-hidden="true"></span>';
            const panel = document.createElement('div');
            panel.className = 'px-dropdown-panel';
            const identity = document.createElement('div');
            identity.className = 'px-admin-identity';
            const name = document.createElement('strong');
            name.textContent = 'Admin';
            const email = document.createElement('small');
            email.textContent = user;
            identity.append(name, email);
            logout.classList.add('px-account-logout');
            panel.append(identity, logout);
            d.append(summary, panel);
            nav.append(d);
            d.addEventListener('toggle', () => {
                if (d.open)
                    nav.querySelectorAll('.px-dropdown[open]').forEach(other => {
                        if (other !== d)
                            other.open = false;
                    });
            });
        }
    }
    else {
        add('sell.html', [['New submissions', 'sell.html'], ['My submissions', 'submissions.html']]);
        add('bag.html', [['Shopping bag', 'bag.html'], ['My Orders', 'orders.html'], ['Checkout', 'checkout.html']]);
        add('profile.html', [['My profile', 'profile.html'], ['My submissions', 'submissions.html']]);
        const account = nav.querySelector('.px-account-trigger')?.parentElement;
        const logout = nav.querySelector('[data-logout]');
        if (account && logout) {
            account.querySelector('.px-dropdown-panel').append(logout);
            logout.classList.add('px-account-logout');
        }
    }
    if (!nav.dataset.dropdownBound) {
        nav.dataset.dropdownBound = '1';
        document.addEventListener('click', e => {
            if (!e.target.closest('.px-dropdown'))
                closeAll();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                const d = nav.querySelector('.px-dropdown[open]');
                if (d) {
                    closeAll();
                    d.querySelector('summary').focus();
                }
            }
        });
    }
}
// Keep the back control inside the shared header, outside the page content.
function updateBackButton97() {
    const signal = document.querySelector('header .signal');
    if (!signal) {
        return;
    }
    let button = document.getElementById('back97');
    if (!button) {
        button = document.createElement('button');
        button.id = 'back97';
        button.type = 'button';
        button.className = 'px-back-control';
        button.setAttribute('aria-label', 'Back to previous page');
        button.innerHTML = `
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
                stroke="currentColor" stroke-width="1.7" stroke-linecap="round"
                stroke-linejoin="round" aria-hidden="true">
                <path d="M19 12H5m7-7-7 7 7 7" />
            </svg>
            <span>Back</span>
        `;
        button.addEventListener('click', back96);
        signal.prepend(button);
    }
    button.hidden = !user || document.body.dataset.page === 'home';
}

// Close the mobile menu after changing pages, without affecting desktop links.
function navCloseAfterRender() {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
}
