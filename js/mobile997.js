/* PARADOXICAL | Responsive table accessibility and mobile labels. */

/* Derive mobile card labels from the existing table headings, including after filtering. */
(() => {
    const app = document.getElementById('app');
    if (!app)
        return;
    function labelTables() {
        app.querySelectorAll('.table-responsive table').forEach(table => {
            const headers = [...table.querySelectorAll('thead tr:last-child th')];
            if (!headers.length || table.querySelector('thead th[colspan],tbody td[rowspan]'))
                return;
            table.classList.add('mobile-record-table');
            table.setAttribute('role', 'table');
            table.querySelectorAll('tr').forEach(row => row.setAttribute('role', 'row'));
            headers.forEach(th => th.setAttribute('role', 'columnheader'));
            table.querySelectorAll('tbody tr').forEach(row => {
                [...row.cells].forEach((cell, i) => {
                    cell.setAttribute('role', 'cell');
                    cell.dataset.mobileLabel = cell.colSpan > 1 ? '' : (headers[i]?.textContent.trim() || '');
                });
            });
        });
    }
    labelTables();
    new MutationObserver(labelTables).observe(app, { childList: true, subtree: true });
})();
