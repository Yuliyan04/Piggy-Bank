registerRoute('/marketplace', async function marketplacePage() {
    const params  = new URLSearchParams(window.location.search);
    const filters = {
        type:    params.get('type')    || '',
        country: params.get('country') || '',
        period:  params.get('period')  || '',
    };

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">Marketplace</h1>
                    <p class="page-subtitle">Coins available for sale, trade, or wanted by collectors</p>
                </div>
            </div>
            <div class="skeleton" style="height:48px;border-radius:8px;margin-bottom:1.5rem;"></div>
            <div class="grid-cards" id="listings-grid">
                ${Array(6).fill(`<div class="skeleton" style="height:220px;border-radius:14px;"></div>`).join('')}
            </div>
        </div>`;

    try {
        const query = new URLSearchParams(Object.fromEntries(
            Object.entries(filters).filter(([, v]) => v)
        ));
        const res = await api.get(`/listings/index.php${query.toString() ? '?' + query : ''}`);
        renderMarketplace(res.data.listings, res.data.filter_options, filters);
    } catch (err) {
        toast.error(err.message);
    }
});

function renderMarketplace(listings, options, activeFilters) {
    const typeOptions = [
        { value: '',       label: 'All types' },
        { value: 'sale',   label: 'For Sale' },
        { value: 'trade',  label: 'For Trade' },
        { value: 'wanted', label: 'Wanted' },
    ].map(o => `<option value="${o.value}" ${activeFilters.type === o.value ? 'selected' : ''}>${o.label}</option>`).join('');

    const countryOptions = ['', ...options.countries].map(v =>
        `<option value="${escapeHtml(v)}" ${activeFilters.country === v ? 'selected' : ''}>${v || 'All countries'}</option>`
    ).join('');

    const periodOptions = ['', ...options.periods].map(v =>
        `<option value="${escapeHtml(v)}" ${activeFilters.period === v ? 'selected' : ''}>${v || 'All periods'}</option>`
    ).join('');

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">Marketplace</h1>
                    <p class="page-subtitle">${listings.length} listing${listings.length !== 1 ? 's' : ''}</p>
                </div>
            </div>

            <div class="filter-bar">
                <select id="mkt-type"    class="filter-select">${typeOptions}</select>
                ${options.countries.length ? `<select id="mkt-country" class="filter-select">${countryOptions}</select>` : ''}
                ${options.periods.length   ? `<select id="mkt-period"  class="filter-select">${periodOptions}</select>`  : ''}
            </div>

            <div id="listings-grid" class="marketplace-grid">
                ${listings.length
                    ? listings.map(renderListingCard).join('')
                    : `<div class="empty-state" style="grid-column:1/-1">
                           <div class="empty-state-icon"><i class="fa-solid fa-tag"></i></div>
                           <h3>No listings yet</h3>
                           <p>Be the first - mark a coin as For Sale, For Trade, or Wanted from its detail page.</p>
                       </div>`}
            </div>
        </div>`;

    const reload = () => {
        const t = document.getElementById('mkt-type')?.value    || '';
        const c = document.getElementById('mkt-country')?.value || '';
        const p = document.getElementById('mkt-period')?.value  || '';
        const q = new URLSearchParams(Object.fromEntries(Object.entries({ type: t, country: c, period: p }).filter(([, v]) => v)));
        history.replaceState({}, '', `/marketplace${q.toString() ? '?' + q : ''}`);
        navigate('/marketplace');
    };

    document.getElementById('mkt-type')?.addEventListener('change',    reload);
    document.getElementById('mkt-country')?.addEventListener('change', reload);
    document.getElementById('mkt-period')?.addEventListener('change',  reload);
}

function renderListingCard(l) {
    const typeLabels = { sale: 'For Sale', trade: 'For Trade', wanted: 'Wanted' };
    const typeColors = { sale: 'badge-success', trade: 'badge-gold', wanted: 'badge-danger' };
    const img = l.coin_obverse
        ? `<img src="/uploads/${l.coin_obverse}" alt="${escapeHtml(l.coin_name || '')}" loading="lazy">`
        : `<div class="listing-img-placeholder">&#9711;</div>`;

    const meta = [l.coin_country, l.coin_period].filter(Boolean).join(' - ');

    const subject = encodeURIComponent(`Coin Collector - ${typeLabels[l.type]}: ${l.coin_name || l.coin_country || 'Coin'}`);
    const body    = encodeURIComponent(
        `Hi ${l.seller_username},\n\nI saw your listing on Coin Collector.\n\nCoin: ${l.coin_name || l.coin_country || 'Unknown'}\nType: ${typeLabels[l.type]}\n${l.price ? 'Price: $' + parseFloat(l.price).toFixed(2) + '\n' : ''}\nI would like to discuss this further.\n\nBest regards`
    );

    return `
        <div class="listing-card">
            <div class="listing-img">${img}</div>
            <div class="listing-body">
                <div class="listing-header">
                    <span class="badge ${typeColors[l.type]}">${typeLabels[l.type]}</span>
                    ${l.price ? `<span class="listing-price">${formatters.currency(l.price)}</span>` : ''}
                </div>
                <h3 class="listing-name">${escapeHtml(l.coin_name || l.coin_country || 'Unknown Coin')}</h3>
                ${meta ? `<p class="listing-meta">${escapeHtml(meta)}</p>` : ''}
                ${l.coin_grade ? `<span class="listing-grade">${escapeHtml(l.coin_grade)}</span>` : ''}
                ${l.notes ? `<p class="listing-notes">${escapeHtml(formatters.truncate(l.notes, 80))}</p>` : ''}
                <div class="listing-footer">
                    <span class="listing-seller"><i class="fa-regular fa-circle-user"></i> ${escapeHtml(l.seller_username)}</span>
                    <a href="mailto:${escapeHtml(l.seller_email)}?subject=${subject}&body=${body}"
                       class="btn btn-primary btn-sm">Contact</a>
                </div>
            </div>
        </div>`;
}
