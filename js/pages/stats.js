registerRoute('/stats', async function statsPage() {
    if (!requireAuth()) return;

    const collectionId = parseInt(new URLSearchParams(window.location.search).get('id'));
    if (!collectionId) { navigate('/dashboard'); return; }

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="skeleton skeleton-title" style="width:220px;height:1.75rem;margin-bottom:2rem;"></div>
            <div class="stats-summary">
                ${Array(4).fill(`<div class="stat-card skeleton" style="min-height:80px;"></div>`).join('')}
            </div>
        </div>`;

    try {
        const res = await api.get(`/stats/collection.php?id=${collectionId}`);
        renderStatsPage(res.data);
    } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
    }
});

function renderStatsPage(data) {
    const c = data.collection;
    const hasCharts = data.condition_breakdown.length
                   || data.value_by_country.length
                   || data.value_by_period.length;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <p class="collection-breadcrumb mb-2">
                <a href="/dashboard" data-link class="text-muted text-sm">My Collections</a>
                <span class="text-muted text-sm"> / </span>
                <a href="/collection?id=${c.id}" data-link class="text-muted text-sm">${escapeHtml(c.name)}</a>
                <span class="text-muted text-sm"> / </span>
                <span class="text-sm">Statistics</span>
            </p>

            <h1 class="page-title">Statistics</h1>
            <p class="page-subtitle mb-3">${escapeHtml(c.name)}</p>

            <div class="stats-summary">
                ${statCard(data.coin_count, 'Total Coins', '<i class="fa-solid fa-coins"></i>')}
                ${statCard(formatters.currency(data.total_value), 'Total Value', '<i class="fa-solid fa-dollar-sign"></i>')}
                ${statCard(data.unique_countries, 'Countries', '<i class="fa-solid fa-globe"></i>')}
                ${statCard(data.unique_periods, 'Historical Periods', '<i class="fa-solid fa-clock-rotate-left"></i>')}
            </div>

            ${hasCharts ? `<div class="charts-grid">
                ${data.condition_breakdown.length ? `
                <div class="chart-card">
                    <h3 class="chart-title">Condition Distribution</h3>
                    <canvas id="chart-condition" class="chart-canvas"></canvas>
                </div>` : ''}

                ${data.value_by_country.length ? `
                <div class="chart-card">
                    <h3 class="chart-title">Value by Country <span class="chart-subtitle">(top ${data.value_by_country.length})</span></h3>
                    <canvas id="chart-country" class="chart-canvas"></canvas>
                </div>` : ''}

                ${data.value_by_period.length ? `
                <div class="chart-card">
                    <h3 class="chart-title">Value by Period <span class="chart-subtitle">(top ${data.value_by_period.length})</span></h3>
                    <canvas id="chart-period" class="chart-canvas"></canvas>
                </div>` : ''}
            </div>` : `
            <div class="empty-state" style="padding-top:3rem;">
                <div class="empty-state-icon"><i class="fa-solid fa-chart-bar"></i></div>
                <h3>Not enough data yet</h3>
                <p>Add coins with country, period, and condition to see charts.</p>
                <a href="/collection?id=${c.id}" data-link class="btn btn-primary">Add coins</a>
            </div>`}
        </div>`;

    requestAnimationFrame(() => {
        if (data.condition_breakdown.length) {
            Charts.drawBars('chart-condition', {
                labels: data.condition_breakdown.map(r => r.grade),
                values: data.condition_breakdown.map(r => parseInt(r.count)),
            });
        }
        if (data.value_by_country.length) {
            Charts.drawHorizBars('chart-country', {
                labels: data.value_by_country.map(r => r.country),
                values: data.value_by_country.map(r => parseFloat(r.total)),
                unit:   '$',
            });
        }
        if (data.value_by_period.length) {
            Charts.drawHorizBars('chart-period', {
                labels: data.value_by_period.map(r => r.period),
                values: data.value_by_period.map(r => parseFloat(r.total)),
                unit:   '$',
            });
        }
    });
}

function statCard(value, label, icon = '') {
    return `
        <div class="stat-card">
            ${icon ? `<div class="stat-card-icon">${icon}</div>` : ''}
            <div class="stat-card-value">${value}</div>
            <div class="stat-card-label">${label}</div>
        </div>`;
}
