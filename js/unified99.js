/* PARADOXICAL | Shared interface layout enhancements. */

/* Presentation only: preserve existing controls, handlers and database records. */
(() => {
    const pages = new Set(['account', 'analytics', 'review', 'inventory', 'manageorders', 'customers']);
    const palette = {
        pending: ['#925400', '#fff0d5'], accepted: ['#16734c', '#e5f6ed'],
        rejected: ['#b42318', '#fce9e7'], published: ['#2459ad', '#e8efff'],
        available: ['#16734c', '#e5f6ed'], 'sold out': ['#b42318', '#fce9e7'],
        archived: ['#555', '#eee'], 'low stock': ['#925400', '#fff0d5']
    };
    const accents = ['#16734c', '#2459ad', '#7548b7', '#16734c', '#2459ad', '#925400'];
    function decorate() {
        const active = pages.has(document.body.dataset.page);
        document.body.classList.toggle('px-unified', active);
        if (!active)
            return;
        const app = document.querySelector('#app');
        app.querySelectorAll('.section > p').forEach(p => p.classList.add('px-intro'));
        app.querySelectorAll('.bi-tools, .px8-tools, .archive-tabs, .section > label').forEach(el => el.classList.add('px-toolbar'));
        app.querySelectorAll('.bi-kpis .panel').forEach((card, i) => {
            const label = card.querySelector('small')?.textContent.trim().toLowerCase();
            card.style.setProperty('--accent', palette[label]?.[0] || accents[i % accents.length]);
        });
        app.querySelectorAll('table').forEach(table => {
            const index = [...table.querySelectorAll('thead th')].findIndex(th => th.textContent.trim().toLowerCase() === 'status');
            if (index < 0)
                return;
            table.querySelectorAll('tbody tr').forEach(row => {
                const cell = row.cells[index];
                if (!cell || cell.children.length)
                    return;
                const value = cell.textContent.trim();
                const colors = palette[value.toLowerCase().split(' · ')[0]];
                if (!colors)
                    return;
                const badge = document.createElement('span');
                badge.className = 'px-status';
                badge.textContent = value.toUpperCase();
                badge.style.setProperty('--accent', colors[0]);
                badge.style.setProperty('--tint', colors[1]);
                cell.replaceChildren(badge);
            });
        });
    }
    const app = document.querySelector('#app');
    if (!app)
        return;
    new MutationObserver(decorate).observe(app, { childList: true, subtree: true });
    decorate();
})();
