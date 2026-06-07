registerRoute('/global-stats', async function globalStatsPage() {
    document.getElementById('app').innerHTML = `
        <div class="container page">
            <h1 class="page-title">Global Statistics</h1>
            <p class="page-subtitle mb-3">Aggregated data from all public collections</p>
            <div class="stats-summary">
                ${Array(3).fill(`<div class="stat-card skeleton" style="min-height:80px;"></div>`).join('')}
            </div>
            <div class="skeleton" style="height:220px;margin-top:1.5rem;border-radius:var(--radius-lg);"></div>
        </div>`;

    try {
        const res = await fetch(apiUrl('/stats/global.php')).then(r => r.json());
        if (!res.success) throw new Error(res.message);
        renderGlobalStats(res.data);
    } catch (err) {
        document.getElementById('app').innerHTML = `
            <div class="container">
                <div class="empty-state" style="padding-top:5rem;">
                    <div class="empty-state-icon"><i class="fa-solid fa-chart-bar"></i></div>
                    <h3>No public data yet</h3>
                    <p>Set a collection to Public to contribute to global stats.</p>
                    ${auth.isLoggedIn()
                        ? `<a href="/dashboard" data-link class="btn btn-primary">My Collections</a>`
                        : `<a href="/register" data-link class="btn btn-primary">Join now</a>`}
                </div>
            </div>`;
    }
});

function renderGlobalStats(data) {
    const topCountries = (data.map_data || []).slice(0, 10);

    const countryRows = topCountries.map((c, i) => `
        <tr>
            <td class="text-muted text-sm">${i + 1}</td>
            <td><strong>${escapeHtml(c.country || c.country_code)}</strong>
                <span class="badge badge-muted" style="margin-left:0.4rem;">${escapeHtml(c.country_code)}</span>
            </td>
            <td>${c.coin_count}</td>
            <td>${formatters.currency(c.total_value)}</td>
        </tr>`).join('');

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <h1 class="page-title">Global Statistics</h1>
            <p class="page-subtitle mb-3">All public collections combined</p>

            <div class="stats-summary" style="grid-template-columns:repeat(3,1fr);">
                ${statCard(data.total_coins, 'Public Coins', '<i class="fa-solid fa-coins"></i>')}
                ${statCard(data.total_collections, 'Collections', '<i class="fa-solid fa-layer-group"></i>')}
                ${statCard(data.total_collectors, 'Collectors', '<i class="fa-solid fa-users"></i>')}
            </div>

            ${topCountries.length ? `
            <div class="chart-card mt-3">
                <h3 class="chart-title">Top Countries by Coin Count</h3>
                <div class="global-stats-table-wrapper">
                    <table class="import-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Country</th>
                                <th>Coins</th>
                                <th>Total Value</th>
                            </tr>
                        </thead>
                        <tbody>${countryRows}</tbody>
                    </table>
                </div>
            </div>` : `
            <div class="empty-state" style="padding-top:3rem;">
                <div class="empty-state-icon"><i class="fa-solid fa-globe"></i></div>
                <h3>No map data yet</h3>
                <p>Coins need an ISO country code to appear here.</p>
            </div>`}

            <p class="text-muted text-sm mt-3">
                Want to see these coins on the world map?
                <a href="/map" data-link>Open World Map</a>
            </p>
        </div>`;
}
