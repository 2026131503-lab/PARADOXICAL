/* PARADOXICAL | Page routing. */

/* Seamless navigation: retain the current screen while preparing the next view. */
const routes96 = {
    'homepage.html': 'home', 'shop.html': 'shop', 'product.html': 'product',
    'about.html': 'about', 'wishlist.html': 'wishlist', 'bag.html': 'cart',
    'checkout.html': 'checkout', 'orders.html': 'orders', 'sell.html': 'sell',
    'submissions.html': 'submissions', 'profile.html': 'profile',
    'dashboard.html': 'account', 'analytics.html': 'analytics', 'review.html': 'review',
    'inventory.html': 'inventory', 'manage-orders.html': 'manageorders',
    'customers.html': 'customers', 'receipt.html': 'receipt'
};
const activityPages96 = new Set(['account', 'analytics', 'review', 'orders', 'manageorders', 'customers', 'submissions', 'receipt']);
const adminOnly96 = new Set(['account', 'analytics', 'review', 'inventory', 'manageorders', 'customers']);
const customerOnly96 = new Set(['sell', 'wishlist', 'cart', 'checkout', 'orders', 'submissions', 'receipt', 'profile']);
let ready96 = false;
let sequence96 = 0;
let activityTime96 = 0;
let activityRequest96;
const initialNav96 = document.querySelector('#nav .navbar-nav').innerHTML;
function refreshActivity96() {
    if (Date.now() - activityTime96 < 15000 && !activityError)
        return Promise.resolve();
    if (!activityRequest96) {
        activityRequest96 = loadBusiness(true).then(() => {
            if (!activityError)
                activityTime96 = Date.now();
        }).finally(() => { activityRequest96 = null; });
    }
    return activityRequest96;
}
function route96(url, back = false) {
    const target = new URL(url, location.href);
    const page = routes96[target.pathname.split('/').pop()];
    if (document.querySelector("dialog[open]") || !ready96 || !user || !page || target.origin !== location.origin ||
        target.pathname.slice(0, target.pathname.lastIndexOf('/')) !== location.pathname.slice(0, location.pathname.lastIndexOf('/')))
        return false;
    if ((adminOnly96.has(page) && !adminToken) || (customerOnly96.has(page) && adminToken))
        return false;
    const ticket = ++sequence96;
    const prepare = activityPages96.has(page) ? refreshActivity96() : Promise.resolve();
    prepare.then(() => {
        if (ticket !== sequence96)
            return;
        if (!back)
            history.pushState({ px96: true, depth: (history.state?.depth || 0) + 1 }, '', target.href);
        document.body.dataset.page = page;
        document.title = (page === 'account' ? 'Business Overview' : target.pathname.split('/').pop().replace('.html', '').replace(/-/g, ' ')) + ' | PARADOXICAL';
        safeRender();
    }).catch(error => {
        console.error(error);
        notify('Unable to open page. Please try again.');
        if (back)
            location.reload();
    });
    return true;
}
function resetNavigation96() {
    const nav = document.querySelector('#nav .navbar-nav');
    nav.innerHTML = initialNav96;
    nav.querySelector('[data-logout]').onclick = () => {
        adminSignOut();
        sessionStorage.removeItem('px7_member_token');
        sessionStorage.removeItem('px3_user');
        location.assign('index.html');
    };
    nav.querySelectorAll('a').forEach(link => {
        if (link.getAttribute('href') === location.pathname.split('/').pop())
            link.setAttribute('aria-current', 'page');
        else
            link.removeAttribute('aria-current');
    });
}
document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.download || link.hasAttribute('download') || (link.target && link.target !== '_self'))
        return;
    if (route96(link.href))
        event.preventDefault();
});
window.addEventListener('popstate', () => {
    if (!route96(location.href, true))
        location.reload();
});
function back96() {
    if (history.state?.depth > 0)
        history.back();
    else
        route96('homepage.html') || location.assign('homepage.html');
}
// Keep the active catalogue and inventory views consistent after local edits.
function refreshLocalCatalogue96() {
    const all = new Map([...inventoryAll, ...products].map(product => [product.id, product]));
    inventoryAll = [...all.values()];
    products.splice(0, products.length, ...inventoryAll.filter(product => !product.archived));
}
