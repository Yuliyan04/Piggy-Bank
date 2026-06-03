/* Module state - reset on each page navigation */
let _collection = null;
let _allCoins   = [];
let _filters    = { search: '', country: '', period: '' };

registerRoute('/collection', async function collectionPage() {
    if (!requireAuth()) return;

    const params       = new URLSearchParams(window.location.search);
    const collectionId = parseInt(params.get('id'));
    if (!collectionId) { navigate('/dashboard'); return; }

    /* Read any filters already in the URL */
    _filters = {
        search:  params.get('search')  || '',
        country: params.get('country') || '',
        period:  params.get('period')  || '',
    };

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="skeleton skeleton-title" style="width:220px;height:1.75rem;margin-bottom:0.5rem;"></div>
            <div class="skeleton skeleton-text" style="width:180px;margin-bottom:2rem;"></div>
            <div class="grid-cards">
                ${Array(6).fill(`<div class="coin-card-skeleton skeleton"></div>`).join('')}
            </div>
        </div>`;

    try {
        const [colRes, coinsRes] = await Promise.all([
            api.get(`/collections/single.php?id=${collectionId}`),
            api.get(`/coins/index.php?collection_id=${collectionId}`),
        ]);
        _collection = colRes.data;
        _allCoins   = coinsRes.data;
        renderCollectionPage();
    } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
    }
});

/* ============================================================
   Page rendering
   ============================================================ */
function renderCollectionPage() {
    const c = _collection;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <p class="collection-breadcrumb">
                        <a href="/dashboard" data-link class="text-muted text-sm">My Collections</a>
                        <span class="text-muted text-sm"> / </span>
                        <span class="text-sm">${escapeHtml(c.name)}</span>
                    </p>
                    <h1 class="page-title">${escapeHtml(c.name)}</h1>
                    <p class="page-subtitle" id="coin-count-subtitle">
                        ${c.coin_count} coin${c.coin_count != 1 ? 's' : ''}
                        &bull; ${formatters.currency(c.total_value)} total value
                    </p>
                </div>
                <div class="page-header-actions">
                    <a href="/stats?id=${c.id}" data-link class="btn btn-secondary">Stats</a>
                    <button class="btn btn-primary" id="add-coin-btn">+ Add Coin</button>
                </div>
            </div>

            ${renderFilterBar()}

            <div id="active-filters" class="active-filters"></div>

            <div id="coins-grid" class="grid-cards"></div>
        </div>`;

    document.getElementById('add-coin-btn').addEventListener('click',
        () => openCoinModal(c.id));

    bindFilterEvents();
    filterAndRender();
}

/* ============================================================
   Filter bar
   ============================================================ */
function renderFilterBar() {
    const countries = uniqueValues(_allCoins, 'country');
    const periods   = uniqueValues(_allCoins, 'historical_period');

    const countryOptions = countries.map(v =>
        `<option value="${escapeHtml(v)}" ${_filters.country === v ? 'selected' : ''}>${escapeHtml(v)}</option>`
    ).join('');

    const periodOptions = periods.map(v =>
        `<option value="${escapeHtml(v)}" ${_filters.period === v ? 'selected' : ''}>${escapeHtml(v)}</option>`
    ).join('');

    const hasFilters = _filters.search || _filters.country || _filters.period;

    return `
        <div class="filter-bar">
            <div class="filter-search-wrapper">
                <span class="filter-search-icon">&#128269;</span>
                <input type="search" id="coin-search" class="filter-search-input"
                    placeholder="Search name, country, period, tags..."
                    value="${escapeHtml(_filters.search)}">
            </div>
            ${countries.length > 1 ? `
            <select id="filter-country" class="filter-select">
                <option value="">All countries</option>
                ${countryOptions}
            </select>` : ''}
            ${periods.length > 1 ? `
            <select id="filter-period" class="filter-select">
                <option value="">All periods</option>
                ${periodOptions}
            </select>` : ''}
            <button id="clear-all-filters" class="btn btn-ghost btn-sm ${hasFilters ? '' : 'hidden'}">
                Clear all
            </button>
        </div>`;
}

function bindFilterEvents() {
    document.getElementById('coin-search')?.addEventListener('input', e => {
        _filters.search = e.target.value.trim();
        filterAndRender();
        syncFiltersToURL();
    });

    document.getElementById('filter-country')?.addEventListener('change', e => {
        _filters.country = e.target.value;
        filterAndRender();
        syncFiltersToURL();
    });

    document.getElementById('filter-period')?.addEventListener('change', e => {
        _filters.period = e.target.value;
        filterAndRender();
        syncFiltersToURL();
    });

    document.getElementById('clear-all-filters')?.addEventListener('click', () => {
        _filters = { search: '', country: '', period: '' };
        renderCollectionPage();
        syncFiltersToURL();
    });
}

/* ============================================================
   Filtering logic
   ============================================================ */
function filterAndRender() {
    const filtered = applyFilters(_allCoins, _filters);

    /* Update clear-all visibility */
    const hasFilters = _filters.search || _filters.country || _filters.period;
    document.getElementById('clear-all-filters')?.classList.toggle('hidden', !hasFilters);

    /* Render active chips */
    renderActiveChips();

    /* Update subtitle */
    const subtitle = document.getElementById('coin-count-subtitle');
    if (subtitle) {
        const total    = _allCoins.length;
        const showing  = filtered.length;
        subtitle.textContent = hasFilters
            ? `Showing ${showing} of ${total} coin${total !== 1 ? 's' : ''}`
            : `${total} coin${total !== 1 ? 's' : ''} • ${formatters.currency(_collection.total_value)} total value`;
    }

    /* Render grid */
    const grid = document.getElementById('coins-grid');
    if (!grid) return;

    if (!_allCoins.length) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon">&#9711;</div>
                <h3>No coins yet</h3>
                <p>Add your first coin to this collection.</p>
            </div>`;
        return;
    }

    if (!filtered.length) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon">&#128269;</div>
                <h3>No results</h3>
                <p>No coins match your current filters.</p>
                <button class="btn btn-secondary btn-sm" onclick="
                    _filters={search:'',country:'',period:''};
                    renderCollectionPage(); syncFiltersToURL();">
                    Clear filters
                </button>
            </div>`;
        return;
    }

    grid.innerHTML = filtered.map(renderCoinCard).join('');
}

function applyFilters(coins, { search, country, period }) {
    return coins.filter(coin => {
        if (search) {
            const q   = search.toLowerCase();
            const hay = [coin.name, coin.country, coin.historical_period, coin.tags, coin.notes]
                .filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
        }
        if (country && coin.country !== country) return false;
        if (period  && coin.historical_period !== period) return false;
        return true;
    });
}

function renderActiveChips() {
    const container = document.getElementById('active-filters');
    if (!container) return;

    const chips = [];
    if (_filters.search)  chips.push(chip(`"${_filters.search}"`, 'search'));
    if (_filters.country) chips.push(chip(_filters.country, 'country'));
    if (_filters.period)  chips.push(chip(_filters.period,  'period'));

    container.innerHTML = chips.join('');
}

function chip(label, key) {
    return `<span class="filter-chip">
        ${escapeHtml(label)}
        <button class="chip-remove" onclick="clearFilter('${key}')">&#215;</button>
    </span>`;
}

function clearFilter(key) {
    _filters[key] = '';
    document.getElementById(key === 'search' ? 'coin-search'      :
                             key === 'country' ? 'filter-country'  : 'filter-period')
        ?.dispatchEvent(new Event('change'));

    if (key === 'search') {
        const input = document.getElementById('coin-search');
        if (input) { input.value = ''; _filters.search = ''; filterAndRender(); syncFiltersToURL(); }
    }
}

function uniqueValues(coins, field) {
    return [...new Set(coins.map(c => c[field]).filter(Boolean))].sort();
}

function syncFiltersToURL() {
    const params = new URLSearchParams({ id: _collection.id });
    if (_filters.search)  params.set('search',  _filters.search);
    if (_filters.country) params.set('country', _filters.country);
    if (_filters.period)  params.set('period',  _filters.period);
    history.replaceState({}, '', `/collection?${params}`);
}

/* ============================================================
   Reload after coin add/edit/delete
   ============================================================ */
async function reloadCoins(collectionId) {
    try {
        const [colRes, coinsRes] = await Promise.all([
            api.get(`/collections/single.php?id=${collectionId}`),
            api.get(`/coins/index.php?collection_id=${collectionId}`),
        ]);
        _collection = colRes.data;
        _allCoins   = coinsRes.data;
        renderCollectionPage();
    } catch (err) {
        toast.error(err.message);
    }
}

/* ============================================================
   Coin form modal (carried over from PR 4)
   ============================================================ */
function openCoinModal(collectionId, coin = null) {
    const isEdit = !!coin;

    modal.open(isEdit ? 'Edit Coin' : 'Add Coin', coinFormHtml(coin), {
        confirmLabel: isEdit ? 'Save' : 'Add Coin',
        onConfirm: async () => {
            const fd = new FormData(document.getElementById('coin-form'));
            if (!isEdit) fd.append('collection_id', collectionId);

            try {
                if (isEdit) {
                    await api.upload(`/coins/single.php?id=${coin.id}`, fd);
                    toast.success('Coin updated!');
                } else {
                    await api.upload('/coins/index.php', fd);
                    toast.success('Coin added!');
                }
                modal.close();
                await reloadCoins(collectionId);
            } catch (err) {
                const errEl = document.getElementById('coin-form-error');
                if (errEl) { errEl.textContent = err.message; errEl.classList.remove('hidden'); }
            }
        },
    });

    setupImagePreview('obverse_image', 'obverse-preview');
    setupImagePreview('reverse_image', 'reverse-preview');
}

function coinFormHtml(coin = null) {
    const c          = coin || {};
    const grades     = ['', 'Poor', 'Fair', 'Good', 'Fine', 'VF', 'EF', 'UNC'];
    const currencies = ['USD', 'EUR', 'BGN', 'GBP', 'JPY'];

    const gradeOptions    = grades.map(g =>
        `<option value="${g}" ${c.condition_grade === g ? 'selected' : ''}>${g || '- Select grade -'}</option>`
    ).join('');
    const currencyOptions = currencies.map(cur =>
        `<option value="${cur}" ${(c.currency || 'USD') === cur ? 'selected' : ''}>${cur}</option>`
    ).join('');

    const obvSrc = c.obverse_image ? `/uploads/${c.obverse_image}` : '';
    const revSrc = c.reverse_image ? `/uploads/${c.reverse_image}` : '';

    return `
        <form id="coin-form" class="form" novalidate>
            <div class="form-row">
                <div class="form-group">
                    <label>Obverse (front)</label>
                    <label class="file-input-label" for="obverse_image">
                        ${obvSrc ? `<img id="obverse-preview" class="image-preview" src="${obvSrc}" alt="Obverse">`
                                 : `<span id="obverse-preview">Choose image</span>`}
                    </label>
                    <input type="file" id="obverse_image" name="obverse_image" accept="image/*">
                </div>
                <div class="form-group">
                    <label>Reverse (back)</label>
                    <label class="file-input-label" for="reverse_image">
                        ${revSrc ? `<img id="reverse-preview" class="image-preview" src="${revSrc}" alt="Reverse">`
                                 : `<span id="reverse-preview">Choose image</span>`}
                    </label>
                    <input type="file" id="reverse_image" name="reverse_image" accept="image/*">
                </div>
            </div>
            <div class="form-group">
                <label for="coin-name">Name <span class="form-hint">(optional)</span></label>
                <input type="text" id="coin-name" name="name" placeholder="e.g. 1 Lev 1981"
                    value="${escapeHtml(c.name || '')}">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="coin-country">Country</label>
                    <input type="text" id="coin-country" name="country" placeholder="e.g. Bulgaria"
                        value="${escapeHtml(c.country || '')}">
                </div>
                <div class="form-group">
                    <label for="coin-code">ISO Code <span class="form-hint">(2 letters)</span></label>
                    <input type="text" id="coin-code" name="country_code" placeholder="BG"
                        maxlength="2" value="${escapeHtml(c.country_code || '')}">
                </div>
            </div>
            <div class="form-group">
                <label for="coin-period">Historical Period</label>
                <input type="text" id="coin-period" name="historical_period"
                    placeholder="e.g. NRB, Democracy, Ottoman Empire"
                    value="${escapeHtml(c.historical_period || '')}">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="coin-value">Estimated Value</label>
                    <input type="number" id="coin-value" name="estimated_value"
                        placeholder="0.00" min="0" step="0.01"
                        value="${c.estimated_value ?? ''}">
                </div>
                <div class="form-group">
                    <label for="coin-currency">Currency</label>
                    <select id="coin-currency" name="currency">${currencyOptions}</select>
                </div>
            </div>
            <div class="form-group">
                <label for="coin-grade">Condition</label>
                <select id="coin-grade" name="condition_grade">${gradeOptions}</select>
            </div>
            <div class="form-group">
                <label for="coin-tags">Tags <span class="form-hint">(comma-separated)</span></label>
                <input type="text" id="coin-tags" name="tags"
                    placeholder="silver, commemorative, rare"
                    value="${escapeHtml(c.tags || '')}">
            </div>
            <div class="form-group">
                <label for="coin-notes">Notes <span class="form-hint">(optional)</span></label>
                <textarea id="coin-notes" name="notes"
                    placeholder="Any additional notes...">${escapeHtml(c.notes || '')}</textarea>
            </div>
            <span class="form-error hidden" id="coin-form-error"></span>
        </form>`;
}

function setupImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('change', () => {
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            const preview = document.getElementById(previewId);
            if (!preview) return;
            if (preview.tagName === 'IMG') {
                preview.src = e.target.result;
            } else {
                const img = document.createElement('img');
                img.id = previewId; img.className = 'image-preview';
                img.src = e.target.result; img.alt = 'Preview';
                preview.replaceWith(img);
            }
        };
        reader.readAsDataURL(file);
    });
}
