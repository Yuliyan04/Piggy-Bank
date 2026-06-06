/* Module state - reset on each page navigation */
let _collection = null;
let _allCoins   = [];
let _filters    = { search: '', country: '', period: '', condition: '' };
let _page       = 1;
const _perPage  = 12;

registerRoute('/collection', async function collectionPage() {
    if (!requireAuth()) return;

    const params       = new URLSearchParams(window.location.search);
    const collectionId = parseInt(params.get('id'));
    if (!collectionId) { navigate('/dashboard'); return; }

    /* Read any filters already in the URL */
    _filters = {
        search:    params.get('search')    || '',
        country:   params.get('country')   || '',
        period:    params.get('period')    || '',
        condition: params.get('condition') || '',
    };
    _page = parseInt(params.get('page') || '1') || 1;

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
                    <button class="btn btn-secondary" id="import-csv-btn">Import CSV</button>
                    <button class="btn btn-secondary" id="export-csv-btn">Export CSV</button>
                    <button class="btn btn-primary"   id="add-coin-btn">+ Add Coin</button>
                </div>
            </div>

            ${c.visibility === 'shared' && c.share_token ? `
            <div class="share-bar">
                <span>Shareable link:</span>
                <span class="share-bar-url" id="share-url">${window.location.origin}/public?token=${c.share_token}</span>
                <button class="btn btn-ghost btn-sm" id="copy-link-btn">Copy</button>
            </div>` : ''}

            ${renderFilterBar()}

            <div id="active-filters" class="active-filters"></div>

            <div id="coins-grid" class="grid-cards"></div>
            <div id="pagination" class="pagination"></div>
        </div>`;

    document.getElementById('add-coin-btn').addEventListener('click',  () => openCoinModal(c.id));
    document.getElementById('export-csv-btn').addEventListener('click', () => exportCSV(c.id, c.name));
    document.getElementById('import-csv-btn').addEventListener('click', () => openImportModal(c.id));
    document.getElementById('copy-link-btn')?.addEventListener('click', () => {
        const url = document.getElementById('share-url')?.textContent;
        if (url) navigator.clipboard.writeText(url).then(() => toast.success('Link copied!'));
    });

    bindFilterEvents();
    filterAndRender();
}

/* ============================================================
   Filter bar
   ============================================================ */
function renderFilterBar() {
    const hasFilters = _filters.search || _filters.country || _filters.period || _filters.condition;

    return `
        <div class="filter-bar">
            <div class="filter-search-wrapper">
                <span class="filter-search-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
                <input type="search" id="coin-search" class="filter-search-input"
                    placeholder="Search name, country, period, tags..."
                    value="${escapeHtml(_filters.search)}">
            </div>
            <select id="filter-type-select" class="filter-select">
                <option value="">Filter by...</option>
                <option value="country">Country</option>
                <option value="period">Period</option>
                <option value="condition">Condition</option>
            </select>
            <select id="filter-value-select" class="filter-select" disabled>
                <option value="">Select value...</option>
            </select>
            <button id="add-filter-btn" class="btn btn-secondary btn-sm" disabled>+ Add</button>
            <button id="clear-all-filters" class="btn btn-ghost btn-sm ${hasFilters ? '' : 'hidden'}">
                Clear all
            </button>
        </div>`;
}

function bindFilterEvents() {
    document.getElementById('coin-search')?.addEventListener('input', e => {
        _filters.search = e.target.value.trim(); _page = 1;
        filterAndRender(); syncFiltersToURL();
    });

    const typeSelect  = document.getElementById('filter-type-select');
    const valueSelect = document.getElementById('filter-value-select');
    const addBtn      = document.getElementById('add-filter-btn');

    typeSelect?.addEventListener('change', () => {
        const type = typeSelect.value;
        valueSelect.innerHTML = '<option value="">Select value...</option>';
        valueSelect.disabled  = !type;
        addBtn.disabled       = true;

        if (!type) return;

        const countries       = uniqueValues(_allCoins, 'country');
        const periods         = uniqueValues(_allCoins, 'historical_period');
        const conditions      = uniqueValues(_allCoins, 'condition_grade');
        const hasUnknownPeriod = _allCoins.some(c => !c.historical_period);

        let options = [];
        if (type === 'country')   options = countries;
        if (type === 'period')    options = periods;
        if (type === 'condition') options = conditions;

        options.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v; opt.textContent = v;
            valueSelect.appendChild(opt);
        });

        if (type === 'period' && hasUnknownPeriod) {
            const opt = document.createElement('option');
            opt.value = '__unknown__'; opt.textContent = 'Unknown';
            valueSelect.appendChild(opt);
        }

        /* Pre-select current active filter for this type */
        const current = _filters[type];
        if (current) valueSelect.value = current;
    });

    valueSelect?.addEventListener('change', () => {
        addBtn.disabled = !valueSelect.value;
    });

    addBtn?.addEventListener('click', () => {
        const type  = typeSelect.value;
        const value = valueSelect.value;
        if (!type || !value) return;
        _filters[type] = value;
        _page = 1;
        filterAndRender(); syncFiltersToURL();
        /* Reset selectors */
        typeSelect.value  = '';
        valueSelect.innerHTML = '<option value="">Select value...</option>';
        valueSelect.disabled  = true;
        addBtn.disabled       = true;
    });

    document.getElementById('clear-all-filters')?.addEventListener('click', () => {
        _filters = { search: '', country: '', period: '', condition: '' };
        _page = 1;
        renderCollectionPage();
        syncFiltersToURL();
    });
}

/* ============================================================
   Filtering logic
   ============================================================ */
function filterAndRender() {
    const filtered = applyFilters(_allCoins, _filters);

    const hasFilters = _filters.search || _filters.country || _filters.period || _filters.condition;
    document.getElementById('clear-all-filters')?.classList.toggle('hidden', !hasFilters);

    renderActiveChips();

    const subtitle = document.getElementById('coin-count-subtitle');
    if (subtitle) {
        const total   = _allCoins.length;
        const showing = filtered.length;
        subtitle.textContent = hasFilters
            ? `Showing ${showing} of ${total} coin${total !== 1 ? 's' : ''}`
            : `${total} coin${total !== 1 ? 's' : ''} • ${formatters.currency(_collection.total_value)} total value`;
    }

    const grid = document.getElementById('coins-grid');
    if (!grid) return;

    if (!_allCoins.length) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon"><i class="fa-solid fa-coins"></i></div>
                <h3>No coins yet</h3>
                <p>Add your first coin to this collection.</p>
            </div>`;
        renderPagination(0);
        return;
    }

    if (!filtered.length) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon"><i class="fa-solid fa-magnifying-glass"></i></div>
                <h3>No results</h3>
                <p>No coins match your current filters.</p>
                <button class="btn btn-secondary btn-sm" onclick="
                    _filters={search:'',country:'',period:'',condition:''};
                    _page=1; renderCollectionPage(); syncFiltersToURL();">
                    Clear filters
                </button>
            </div>`;
        renderPagination(0);
        return;
    }

    const totalPages = Math.ceil(filtered.length / _perPage);
    _page            = Math.min(Math.max(1, _page), totalPages);
    const start      = (_page - 1) * _perPage;
    grid.innerHTML   = filtered.slice(start, start + _perPage).map(renderCoinCard).join('');
    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const el = document.getElementById('pagination');
    if (!el) return;
    if (totalPages <= 1) { el.innerHTML = ''; return; }

    el.innerHTML = `
        <button class="btn btn-ghost btn-sm" id="prev-page" ${_page <= 1 ? 'disabled' : ''}>&larr; Prev</button>
        <span class="pagination-info">Page ${_page} of ${totalPages}</span>
        <button class="btn btn-ghost btn-sm" id="next-page" ${_page >= totalPages ? 'disabled' : ''}>Next &rarr;</button>`;

    el.querySelector('#prev-page')?.addEventListener('click', () => {
        _page--; filterAndRender(); syncFiltersToURL(); window.scrollTo(0, 0);
    });
    el.querySelector('#next-page')?.addEventListener('click', () => {
        _page++; filterAndRender(); syncFiltersToURL(); window.scrollTo(0, 0);
    });
}

function applyFilters(coins, { search, country, period, condition }) {
    return coins.filter(coin => {
        if (search) {
            const q   = search.toLowerCase();
            const hay = [coin.name, coin.country, coin.historical_period, coin.tags, coin.notes]
                .filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
        }
        if (country && coin.country !== country) return false;
        if (period) {
            if (period === '__unknown__') { if (coin.historical_period) return false; }
            else if (coin.historical_period !== period) return false;
        }
        if (condition && coin.condition_grade   !== condition) return false;
        return true;
    });
}

function renderActiveChips() {
    const container = document.getElementById('active-filters');
    if (!container) return;

    const chips = [];
    if (_filters.search)    chips.push(chip(`"${_filters.search}"`, 'search'));
    if (_filters.country)   chips.push(chip(_filters.country, 'country'));
    if (_filters.period)    chips.push(chip(_filters.period === '__unknown__' ? 'Unknown period' : _filters.period, 'period'));
    if (_filters.condition) chips.push(chip(_filters.condition, 'condition'));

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
    _page = 1;
    if (key === 'search') {
        const input = document.getElementById('coin-search');
        if (input) input.value = '';
    } else {
        const elId = key === 'country' ? 'filter-country' :
                     key === 'period'  ? 'filter-period'  : 'filter-condition';
        const el = document.getElementById(elId);
        if (el) el.value = '';
    }
    filterAndRender();
    syncFiltersToURL();
}

function uniqueValues(coins, field) {
    return [...new Set(coins.map(c => c[field]).filter(Boolean))].sort();
}

function syncFiltersToURL() {
    const params = new URLSearchParams({ id: _collection.id });
    if (_filters.search)    params.set('search',    _filters.search);
    if (_filters.country)   params.set('country',   _filters.country);
    if (_filters.period)    params.set('period',     _filters.period);
    if (_filters.condition) params.set('condition',  _filters.condition);
    if (_page > 1)          params.set('page',       _page);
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
function openCoinModal(collectionId, coin = null, onAfterSave = null) {
    const isEdit = !!coin;

    modal.open(isEdit ? 'Edit Coin' : 'Add Coin', coinFormHtml(coin), {
        confirmLabel: isEdit ? 'Save' : 'Add Coin',
        onConfirm: async () => {
            const fd = new FormData(document.getElementById('coin-form'));
            if (!isEdit) fd.append('collection_id', collectionId);

            const name      = fd.get('name')?.trim();
            const country   = fd.get('country')?.trim();
            const condition = fd.get('condition_grade')?.trim();
            const errEl     = document.getElementById('coin-form-error');
            if (!name || !country || !condition) {
                const missing = [];
                if (!name)      missing.push('coin name');
                if (!country)   missing.push('country');
                if (!condition) missing.push('condition');
                if (errEl) { errEl.textContent = `Required: ${missing.join(', ')}.`; errEl.classList.remove('hidden'); }
                return;
            }

            try {
                if (isEdit) {
                    await api.upload(`/coins/single.php?id=${coin.id}`, fd);
                    toast.success('Coin updated!');
                } else {
                    await api.upload('/coins/index.php', fd);
                    toast.success('Coin added!');
                }
                modal.close();
                if (onAfterSave) { onAfterSave(); return; }
                await reloadCoins(collectionId);
            } catch (err) {
                const errEl = document.getElementById('coin-form-error');
                if (errEl) { errEl.textContent = err.message; errEl.classList.remove('hidden'); }
            }
        },
    });

    setupImagePreview('obverse_image', 'obverse-preview');
    setupImagePreview('reverse_image', 'reverse-preview');
    setupGradeSelector();
    setupCountryPicker();
}

function setupGradeSelector() {
    const selector = document.getElementById('grade-selector');
    const hidden   = document.getElementById('coin-grade');
    if (!selector || !hidden) return;
    selector.addEventListener('click', e => {
        const btn = e.target.closest('.grade-btn');
        if (!btn) return;
        selector.querySelectorAll('.grade-btn').forEach(b => b.classList.remove('selected'));
        if (hidden.value === btn.dataset.grade) {
            hidden.value = '';
        } else {
            btn.classList.add('selected');
            hidden.value = btn.dataset.grade;
        }
    });
}

function coinFormHtml(coin = null) {
    const c          = coin || {};
    const grades     = ['Poor', 'Fair', 'Good', 'Fine', 'VF', 'EF', 'UNC'];
    const currencies = ['USD', 'EUR', 'BGN', 'GBP', 'JPY'];

    const gradeButtons    = grades.map(g =>
        `<button type="button" class="grade-btn${c.condition_grade === g ? ' selected' : ''}" data-grade="${g}">${g}</button>`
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
                <label for="coin-name">Name <span class="required-mark">*</span></label>
                <input type="text" id="coin-name" name="name" placeholder="e.g. 1 Lev 1981"
                    value="${escapeHtml(c.name || '')}">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="coin-country">Country <span class="required-mark">*</span></label>
                    <div class="country-picker">
                        <input type="text" id="coin-country" name="country"
                            placeholder="Search country..." autocomplete="off"
                            value="${escapeHtml(c.country || '')}">
                        <ul class="country-dropdown hidden" id="country-dropdown"></ul>
                    </div>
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
                <label>Condition <span class="required-mark">*</span></label>
                <div class="grade-selector" id="grade-selector">
                    ${gradeButtons}
                </div>
                <input type="hidden" id="coin-grade" name="condition_grade"
                    value="${escapeHtml(c.condition_grade || '')}">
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

/* ============================================================
   CSV Export
   ============================================================ */
async function exportCSV(collectionId, collectionName) {
    try {
        const response = await fetch(`/api/export/csv.php?collection_id=${collectionId}`, {
            headers: { 'Authorization': `Bearer ${auth.getToken()}` },
        });

        if (!response.ok) {
            const err = await response.json();
            toast.error(err.message || 'Export failed.');
            return;
        }

        const blob     = await response.blob();
        const url      = URL.createObjectURL(blob);
        const a        = document.createElement('a');
        const filename = collectionName.replace(/[^a-z0-9_-]/gi, '_') + '_export.csv';
        a.href         = url;
        a.download     = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('CSV exported!');
    } catch (err) {
        toast.error(err.message);
    }
}

/* ============================================================
   CSV Import - two-step modal
   Step 1: file select
   Step 2: preview + column mapping -> submit
   ============================================================ */
const COIN_FIELD_OPTIONS = [
    { value: '',                  label: '— Ignore —' },
    { value: 'name',              label: 'Name' },
    { value: 'country',           label: 'Country' },
    { value: 'country_code',      label: 'ISO Code' },
    { value: 'historical_period', label: 'Historical Period' },
    { value: 'estimated_value',   label: 'Estimated Value' },
    { value: 'currency',          label: 'Currency' },
    { value: 'condition_grade',   label: 'Condition Grade' },
    { value: 'tags',              label: 'Tags' },
    { value: 'notes',             label: 'Notes' },
];

function openImportModal(collectionId) {
    modal.open('Import CSV', importStep1Html(), {
        confirmLabel: 'Next',
        onConfirm: () => {
            const input = document.getElementById('csv-file-input');
            if (!input?.files[0]) {
                document.getElementById('csv-file-error').textContent = 'Please choose a CSV file.';
                return;
            }
            const reader = new FileReader();
            reader.onload = e => showImportStep2(collectionId, e.target.result);
            reader.readAsText(input.files[0]);
        },
    });

    document.getElementById('csv-file-input')?.addEventListener('change', function () {
        const label = document.querySelector('label[for="csv-file-input"] span');
        if (label) label.textContent = this.files[0] ? this.files[0].name : 'Choose CSV file';
    });
}

function importStep1Html() {
    return `
        <div class="form">
            <p class="text-muted text-sm mb-1">
                Select a CSV file to import coins into this collection.
                The first row must be a header row.
            </p>
            <div class="form-group">
                <label class="file-input-label" for="csv-file-input">
                    <span>Choose CSV file</span>
                </label>
                <input type="file" id="csv-file-input" accept=".csv,text/csv">
                <span class="field-error" id="csv-file-error"></span>
            </div>
            <p class="form-hint">
                Expected columns: name, country, country_code, historical_period,
                estimated_value, currency, condition_grade, tags, notes
            </p>
        </div>`;
}

function showImportStep2(collectionId, csvText) {
    const { headers, rows } = csv.parse(csvText);

    if (!headers.length || !rows.length) {
        document.getElementById('csv-file-error').textContent = 'File is empty or invalid.';
        return;
    }

    const autoMapping = csv.autoMap(headers);
    const preview     = rows.slice(0, 5);

    /* Rebuild modal body content in place */
    const modalBody = document.querySelector('.modal-body');
    if (!modalBody) return;

    const mappingRows = headers.map(h => {
        const options = COIN_FIELD_OPTIONS.map(f =>
            `<option value="${f.value}" ${autoMapping[h] === f.value ? 'selected' : ''}>${f.label}</option>`
        ).join('');
        return `
            <tr>
                <td class="import-col-name">${escapeHtml(h)}</td>
                <td class="import-col-sample text-muted text-sm">${escapeHtml(preview[0]?.[h] ?? '')}</td>
                <td><select class="col-map-select" data-col="${escapeHtml(h)}">${options}</select></td>
            </tr>`;
    }).join('');

    const previewCols = headers.map(h => `<th>${escapeHtml(h)}</th>`).join('');
    const previewRows = preview.map(row =>
        `<tr>${headers.map(h => `<td>${escapeHtml(row[h] ?? '')}</td>`).join('')}</tr>`
    ).join('');

    modalBody.innerHTML = `
        <p class="text-sm mb-2">
            <strong>${rows.length}</strong> row${rows.length !== 1 ? 's' : ''} found.
            Map your CSV columns to coin fields below.
        </p>

        <h4 class="import-section-title">Column Mapping</h4>
        <div class="import-table-wrapper">
            <table class="import-table">
                <thead><tr><th>CSV Column</th><th>Sample</th><th>Map To</th></tr></thead>
                <tbody>${mappingRows}</tbody>
            </table>
        </div>

        <h4 class="import-section-title mt-2">Preview (first ${preview.length} rows)</h4>
        <div class="import-table-wrapper">
            <table class="import-table">
                <thead><tr>${previewCols}</tr></thead>
                <tbody>${previewRows}</tbody>
            </table>
        </div>
        <span class="form-error hidden" id="import-error"></span>`;

    /* Replace the confirm button action */
    const confirmBtn = document.getElementById('modal-confirm-btn');
    if (confirmBtn) {
        confirmBtn.textContent = `Import ${rows.length} rows`;
        const newBtn = confirmBtn.cloneNode(true);
        confirmBtn.replaceWith(newBtn);
        newBtn.addEventListener('click', () => submitImport(collectionId, rows));
    }
}

async function submitImport(collectionId, rows) {
    const selects  = document.querySelectorAll('.col-map-select');
    const mapping  = {};
    selects.forEach(s => { mapping[s.dataset.col] = s.value; });

    const mapped = csv.applyMapping(rows, mapping);

    const confirmBtn = document.getElementById('modal-confirm-btn');
    if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = 'Importing...'; }

    try {
        const res = await api.post('/import/csv.php', {
            collection_id: collectionId,
            rows: mapped,
        });

        const { inserted, errors } = res.data;
        modal.close();

        if (inserted > 0) {
            toast.success(`${inserted} coin${inserted !== 1 ? 's' : ''} imported!`);
            await reloadCoins(collectionId);
        }
        if (errors?.length) {
            errors.forEach(e => toast.error(e));
        }
    } catch (err) {
        const errEl = document.getElementById('import-error');
        if (errEl) { errEl.textContent = err.message; errEl.classList.remove('hidden'); }
        if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = 'Retry'; }
    }
}
