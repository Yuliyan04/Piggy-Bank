let _allListings  = [];
let _mktFilters   = { type: '', country: '', period: '' };

registerRoute('/marketplace', async function marketplacePage() {
    _mktFilters = { type: '', country: '', period: '' };

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">Marketplace</h1>
                    <p class="page-subtitle">Coins available for sale, trade, or wanted by collectors</p>
                </div>
            </div>
            <div class="skeleton" style="height:48px;border-radius:8px;margin-bottom:1.5rem;"></div>
            <div class="marketplace-grid" id="listings-grid">
                ${Array(6).fill(`<div class="skeleton" style="height:220px;border-radius:14px;"></div>`).join('')}
            </div>
        </div>`;

    try {
        const res    = await api.get('/listings/index.php');
        _allListings = res.data.listings;
        renderMarketplace();
    } catch (err) {
        toast.error(err.message);
    }
});

function renderMarketplace() {
    const typeLabels = { sale: 'For Sale', trade: 'For Trade', wanted: 'Wanted' };
    const hasFilters = _mktFilters.type || _mktFilters.country || _mktFilters.period;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">Marketplace</h1>
                    <p class="page-subtitle" id="mkt-subtitle"></p>
                </div>
            </div>

            <div class="filter-bar">
                <select id="mkt-filter-type" class="filter-select">
                    <option value="">Filter by...</option>
                    <option value="type">Listing Type</option>
                    <option value="country">Country</option>
                    <option value="period">Period</option>
                </select>
                <select id="mkt-filter-value" class="filter-select" disabled>
                    <option value="">Select value...</option>
                </select>
                <button id="mkt-add-filter-btn" class="btn btn-secondary btn-sm" disabled>+ Add</button>
                <button id="mkt-clear-filters" class="btn btn-ghost btn-sm ${hasFilters ? '' : 'hidden'}">Clear all</button>
            </div>

            <div id="mkt-active-filters" class="active-filters"></div>
            <div id="listings-grid" class="marketplace-grid"></div>
        </div>`;

    bindMktFilterEvents();
    applyMktFilters();
}

function bindMktFilterEvents() {
    const typeSelect  = document.getElementById('mkt-filter-type');
    const valueSelect = document.getElementById('mkt-filter-value');
    const addBtn      = document.getElementById('mkt-add-filter-btn');

    typeSelect?.addEventListener('change', () => {
        const dim = typeSelect.value;
        valueSelect.innerHTML = '<option value="">Select value...</option>';
        valueSelect.disabled  = !dim;
        addBtn.disabled       = true;
        if (!dim) return;

        let options = [];
        if (dim === 'type') {
            options = [
                { value: 'sale',   label: 'For Sale' },
                { value: 'trade',  label: 'For Trade' },
                { value: 'wanted', label: 'Wanted' },
            ];
        } else if (dim === 'country') {
            options = [...new Set(_allListings.map(l => l.coin_country).filter(Boolean))].sort()
                .map(v => ({ value: v, label: v }));
        } else if (dim === 'period') {
            options = [...new Set(_allListings.map(l => l.coin_period).filter(Boolean))].sort()
                .map(v => ({ value: v, label: v }));
        }

        options.forEach(o => {
            const opt = document.createElement('option');
            opt.value = o.value; opt.textContent = o.label;
            valueSelect.appendChild(opt);
        });

        if (_mktFilters[dim]) valueSelect.value = _mktFilters[dim];
    });

    valueSelect?.addEventListener('change', () => {
        addBtn.disabled = !valueSelect.value;
    });

    addBtn?.addEventListener('click', () => {
        const dim   = typeSelect.value;
        const value = valueSelect.value;
        if (!dim || !value) return;
        _mktFilters[dim] = value;
        typeSelect.value  = '';
        valueSelect.innerHTML = '<option value="">Select value...</option>';
        valueSelect.disabled  = true;
        addBtn.disabled       = true;
        applyMktFilters();
    });

    document.getElementById('mkt-clear-filters')?.addEventListener('click', () => {
        _mktFilters = { type: '', country: '', period: '' };
        renderMarketplace();
    });
}

function applyMktFilters() {
    const typeLabels = { sale: 'For Sale', trade: 'For Trade', wanted: 'Wanted' };
    const dimLabels  = { type: 'Type', country: 'Country', period: 'Period' };
    const hasFilters = _mktFilters.type || _mktFilters.country || _mktFilters.period;

    /* Active filter chips */
    const chipsEl = document.getElementById('mkt-active-filters');
    if (chipsEl) {
        chipsEl.innerHTML = Object.entries(_mktFilters)
            .filter(([, v]) => v)
            .map(([k, v]) => {
                const label = k === 'type' ? typeLabels[v] : v;
                return `<span class="filter-chip">${escapeHtml(label)}
                    <button class="chip-remove" onclick="
                        _mktFilters['${k}']=''; applyMktFilters();">&#215;</button>
                </span>`;
            }).join('');
    }

    document.getElementById('mkt-clear-filters')?.classList.toggle('hidden', !hasFilters);

    const filtered = _allListings.filter(l => {
        if (_mktFilters.type    && l.type         !== _mktFilters.type)    return false;
        if (_mktFilters.country && l.coin_country  !== _mktFilters.country) return false;
        if (_mktFilters.period  && l.coin_period   !== _mktFilters.period)  return false;
        return true;
    });

    const subtitle = document.getElementById('mkt-subtitle');
    if (subtitle) subtitle.textContent = hasFilters
        ? `Showing ${filtered.length} of ${_allListings.length} listing${_allListings.length !== 1 ? 's' : ''}`
        : `${_allListings.length} listing${_allListings.length !== 1 ? 's' : ''}`;

    const grid = document.getElementById('listings-grid');
    if (!grid) return;
    grid.innerHTML = filtered.length
        ? filtered.map(renderListingCard).join('')
        : `<div class="empty-state" style="grid-column:1/-1">
               <div class="empty-state-icon"><i class="fa-solid fa-tag"></i></div>
               <h3>${hasFilters ? 'No listings match your filters' : 'No listings yet'}</h3>
               <p>${hasFilters ? '' : 'Be the first - mark a coin as For Sale, For Trade, or Wanted from its detail page.'}</p>
           </div>`;

    grid.querySelectorAll('.contact-btn').forEach(btn => {
        btn.addEventListener('click', () => showContactModal(btn.dataset.username, btn.dataset.email));
    });
}

function renderListingCard(l) {
    const typeLabels = { sale: 'For Sale', trade: 'For Trade', wanted: 'Wanted' };
    const typeColors = { sale: 'badge-success', trade: 'badge-gold', wanted: 'badge-danger' };
    const img = l.coin_obverse
        ? `<img src="/uploads/${l.coin_obverse}" alt="${escapeHtml(l.coin_name || '')}" loading="lazy">`
        : `<div class="listing-img-placeholder">&#9711;</div>`;

    const meta = [l.coin_country, l.coin_period].filter(Boolean).join(' - ');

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
                    <button class="btn btn-primary btn-sm contact-btn"
                        data-username="${escapeHtml(l.seller_username)}"
                        data-email="${escapeHtml(l.seller_email)}">
                        Contact
                    </button>
                </div>
            </div>
        </div>`;
}

window.showContactModal = function showContactModal(username, email) {
    modal.open('Contact Seller', `
        <div class="form">
            <p class="text-muted text-sm mb-2">Reach out to this seller directly:</p>
            <div class="form-group">
                <label>Email</label>
                <div style="padding:0.6rem 0.75rem;background:var(--color-surface-2);border:1px solid var(--color-border);border-radius:var(--radius);">
                    ${email}
                </div>
            </div>
        </div>`, { confirmLabel: 'Close', onConfirm: () => modal.close() });
}
