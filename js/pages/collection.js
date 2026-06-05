registerRoute('/collection', async function collectionPage() {
    if (!requireAuth()) return;

    const collectionId = parseInt(new URLSearchParams(window.location.search).get('id'));
    if (!collectionId) { navigate('/dashboard'); return; }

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
        renderCollectionPage(colRes.data, coinsRes.data);
    } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
    }
});

function renderCollectionPage(collection, coins) {
    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <p class="collection-breadcrumb">
                        <a href="/dashboard" data-link class="text-muted text-sm">My Collections</a>
                        <span class="text-muted text-sm"> / </span>
                        <span class="text-sm">${escapeHtml(collection.name)}</span>
                    </p>
                    <h1 class="page-title">${escapeHtml(collection.name)}</h1>
                    <p class="page-subtitle">
                        ${collection.coin_count} coin${collection.coin_count != 1 ? 's' : ''}
                        &bull; ${formatters.currency(collection.total_value)} total value
                    </p>
                </div>
                <button class="btn btn-primary" id="add-coin-btn">+ Add Coin</button>
            </div>

            <div id="coins-grid" class="grid-cards">
                ${renderCoinsGrid(coins)}
            </div>
        </div>`;

    document.getElementById('add-coin-btn').addEventListener('click',
        () => openCoinModal(collection.id));
}

function renderCoinsGrid(coins) {
    if (!coins.length) {
        return `
            <div class="empty-state" style="grid-column:1/-1">
                <div class="empty-state-icon">&#9711;</div>
                <h3>No coins yet</h3>
                <p>Add your first coin to this collection.</p>
            </div>`;
    }
    return coins.map(renderCoinCard).join('');
}

async function reloadCoins(collectionId) {
    try {
        const [colRes, coinsRes] = await Promise.all([
            api.get(`/collections/single.php?id=${collectionId}`),
            api.get(`/coins/index.php?collection_id=${collectionId}`),
        ]);
        renderCollectionPage(colRes.data, coinsRes.data);
    } catch (err) {
        toast.error(err.message);
    }
}

/* ============================================================
   Coin form modal
   ============================================================ */
function openCoinModal(collectionId, coin = null) {
    const isEdit = !!coin;

    modal.open(isEdit ? 'Edit Coin' : 'Add Coin', coinFormHtml(coin), {
        confirmLabel: isEdit ? 'Save' : 'Add Coin',
        onConfirm: async () => {
            const form = document.getElementById('coin-form');
            const fd   = new FormData(form);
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
    const c        = coin || {};
    const grades   = ['', 'Poor', 'Fair', 'Good', 'Fine', 'VF', 'EF', 'UNC'];
    const currencies = ['USD', 'EUR', 'BGN', 'GBP', 'JPY'];

    const gradeOptions = grades.map(g =>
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
                        ${obvSrc
                            ? `<img id="obverse-preview" class="image-preview" src="${obvSrc}" alt="Obverse">`
                            : `<span id="obverse-preview">Choose image</span>`}
                    </label>
                    <input type="file" id="obverse_image" name="obverse_image" accept="image/*">
                </div>
                <div class="form-group">
                    <label>Reverse (back)</label>
                    <label class="file-input-label" for="reverse_image">
                        ${revSrc
                            ? `<img id="reverse-preview" class="image-preview" src="${revSrc}" alt="Reverse">`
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
                <textarea id="coin-notes" name="notes" placeholder="Any additional notes...">${escapeHtml(c.notes || '')}</textarea>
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
                img.id        = previewId;
                img.className = 'image-preview';
                img.src       = e.target.result;
                img.alt       = 'Preview';
                preview.replaceWith(img);
            }
        };
        reader.readAsDataURL(file);
    });
}
