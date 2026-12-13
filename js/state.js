/* PARADOXICAL | Shared application state. */

// Local prototype state. Never use this simulated authentication for real payments.
const $ = s => document.querySelector(s), read = (k, d) => {
    try {
        return JSON.parse(localStorage.getItem('px3_' + k)) ?? d;
    }
    catch {
        return d;
    }
}, save = (k, v) => localStorage.setItem('px3_' + k, JSON.stringify(v)), money = n => 'RM ' + Number(n).toFixed(2), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sold = read('sold', []);
// Legacy sold flags must not override catalogue stock.
let user = sessionStorage.getItem('px3_user'), bag = read('bag_' + user, []), wishes = read('wishes_' + user, []), chart, triggers = [];
const find = id => products.find(p => p.id === Number(id)) || (typeof inventoryAll !== "undefined" ? inventoryAll.find(p => p.id === Number(id)) : undefined), orders = () => read('orders', []).filter(o => o.email === user), total = () => bag.reduce((s, x) => s + find(x.id).price * x.qty, 0), go = h => route96(pageUrl(h)) || location.assign(pageUrl(h));
function notify(t) { $('#toast').textContent = t; $('#toast').style.display = 'block'; clearTimeout(notify.timer); notify.timer = setTimeout(() => $('#toast').style.display = 'none', 2500); }
function sync() {
    save('bag_' + user, bag);
    save('wishes_' + user, wishes);
    if ($('#count'))
        $('#count').textContent = bag.reduce((s, x) => s + x.qty, 0);
}
const pageNames = { "login": "index", "register": "signup", "forgot": "forgot-password", "account": "dashboard", "home": "homepage", "shop": "shop", "product": "product", "sell": "sell", "about": "about", "wishlist": "wishlist", "orders": "orders", "cart": "bag", "checkout": "checkout", "submissions": "submissions", "analytics": "analytics", "receipt": "receipt" };
function pageUrl(page) { return pageNames[page] + ".html"; }
