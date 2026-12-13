/* PARADOXICAL | Chart rendering helpers. */

// Offline HTML/CSS bar charts. Values are visible as text for accessibility.
class Chart {
    constructor(canvas, config) {
        const labels = config.data.labels;
        const values = config.data.datasets[0].data;
        const wrap = document.createElement('div');
        wrap.className = 'local-chart';
        const max = Math.max(1, ...values);
        labels.forEach((label, i) => {
            const row = document.createElement('div');
            row.className = 'chart-row';
            const name = document.createElement('span');
            name.textContent = label;
            const track = document.createElement('div');
            track.className = 'chart-track';
            const bar = document.createElement('div');
            bar.style.width = (values[i] / max * 100) + '%';
            track.append(bar);
            const value = document.createElement('strong');
            value.textContent = Number(values[i]).toLocaleString('en-MY');
            row.append(name, track, value);
            wrap.append(row);
        });
        canvas.hidden = true;
        canvas.after(wrap);
        this.wrap = wrap;
    }
    destroy() {
        this.wrap.remove();
    }
}
