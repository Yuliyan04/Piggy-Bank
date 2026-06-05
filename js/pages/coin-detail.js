registerRoute('/coin', async function coinDetailPage() {
    if (!requireAuth()) return;

    const coinId = parseInt(new URLSearchParams(window.location.search).get('id'));
    if (!coinId) { navigate('/dashboard'); return; }

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="skeleton" style="width:180px;height:180px;border-radius:50%;margin:0 auto 2rem;"></div>
            <div class="skeleton skeleton-title" style="width:200px;margin:0 auto 0.5rem;"></div>
            <div class="skeleton skeleton-text"  style="width:140px;margin:0 auto;"></div>
        </div>`;

    let coin, listing;
    try {
        const [coinRes, listingRes] = await Promise.all([
            api.get(`/coins/single.php?id=${coinId}`),
            fetch(`/api/listings/index.php`).then(r => r.json()).catch(() => null),
        ]);
        coin    = coinRes.data;
        /* Find listing for this specific coin from the global list */
        listing = listingRes?.data?.listings?.find(l => l.coin_id == coinId) || null;
    } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
        return;
    }

    renderCoinDetailPage(coin, listing);
});

function renderCoinDetailPage(coin, listing = null) {
    const grade  = coin.condition_grade ? formatters.conditionLabel(coin.condition_grade) : null;
    const tags   = formatters.tags(coin.tags);
    const meta   = [coin.country, coin.historical_period].filter(Boolean).join(' - ');

    const obverse = coin.obverse_image
        ? `<img src="/uploads/${coin.obverse_image}" alt="Obverse">`
        : `<div class="coin-face-placeholder large"><i class="fa-regular fa-circle"></i></div>`;

    const reverse = coin.reverse_image
        ? `<img src="/uploads/${coin.reverse_image}" alt="Reverse">`
        : `<div class="coin-face-placeholder large"><i class="fa-solid fa-circle-half-stroke"></i></div>`;

    const typeLabels = { sale: 'For Sale', trade: 'For Trade', wanted: 'Wanted' };

    const listingPanel = listing
        ? `<div class="listing-panel listing-active">
               <span class="badge badge-success">${typeLabels[listing.type]}</span>
               ${listing.price ? `<span class="listing-price">${formatters.currency(listing.price)}</span>` : ''}
               <button class="btn btn-ghost btn-sm" id="remove-listing-btn">Remove listing</button>
           </div>`
        : `<div class="listing-panel">
               <p class="text-muted text-sm">List this coin on the marketplace</p>
               <button class="btn btn-secondary btn-sm" id="add-listing-btn">+ Add listing</button>
           </div>`;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <p class="collection-breadcrumb mb-2">
                <a href="/dashboard" data-link class="text-muted text-sm">My Collections</a>
                <span class="text-muted text-sm"> / </span>
                <a href="/collection?id=${coin.collection_id}" data-link class="text-muted text-sm">Collection</a>
                <span class="text-muted text-sm"> / </span>
                <span class="text-sm">${escapeHtml(coin.name || coin.country || 'Coin')}</span>
            </p>

            <div class="coin-detail-layout">
                <div class="coin-detail-flip">
                    <div class="coin-detail-wrapper">
                        <div class="coin-detail-inner" id="coin-detail-inner">
                            <div class="coin-face coin-face-front">${obverse}</div>
                            <div class="coin-face coin-face-back">${reverse}</div>
                        </div>
                    </div>
                    <p class="coin-detail-flip-hint">Click or hover to flip</p>
                </div>

                <div class="coin-detail-info">
                    <h1 class="coin-detail-name">
                        ${escapeHtml(coin.name || coin.country || 'Unknown Coin')}
                    </h1>
                    ${meta ? `<p class="coin-detail-meta">${escapeHtml(meta)}</p>` : ''}

                    <div class="coin-detail-stats">
                        ${coin.estimated_value ? `
                        <div class="coin-detail-stat">
                            <span class="stat-label">Value</span>
                            <span class="stat-value">${formatters.currency(coin.estimated_value, coin.currency)}</span>
                        </div>` : ''}
                        ${grade ? `
                        <div class="coin-detail-stat">
                            <span class="stat-label">Condition</span>
                            <span class="stat-value" style="color:${grade.color}">${grade.label}</span>
                        </div>` : ''}
                        ${coin.country_code ? `
                        <div class="coin-detail-stat">
                            <span class="stat-label">ISO Code</span>
                            <span class="stat-value">${escapeHtml(coin.country_code)}</span>
                        </div>` : ''}
                    </div>

                    ${tags.length ? `
                    <div class="coin-detail-tags">
                        ${tags.map(t => `<span class="badge badge-muted">${escapeHtml(t)}</span>`).join('')}
                    </div>` : ''}

                    ${coin.notes ? `
                    <div class="coin-detail-notes">
                        <span class="stat-label">Notes</span>
                        <p>${escapeHtml(coin.notes)}</p>
                    </div>` : ''}

                    ${listingPanel}

                    <p class="text-muted text-sm mt-2">Added ${formatters.date(coin.created_at)}</p>

                    <div class="coin-detail-actions">
                        <button class="btn btn-secondary" id="edit-coin-btn">Edit</button>
                        <button class="btn btn-danger"    id="delete-coin-btn">Delete</button>
                    </div>
                </div>
            </div>
        </div>`;

    document.getElementById('coin-detail-inner').addEventListener('click', function () {
        this.classList.toggle('flipped');
    });

    document.getElementById('edit-coin-btn').addEventListener('click', () => {
        openCoinModal(coin.collection_id, coin, () => navigate(`/coin?id=${coin.id}`, true));
    });

    document.getElementById('delete-coin-btn').addEventListener('click', () => {
        confirmDialog('Delete this coin? This cannot be undone.', async () => {
            try {
                await api.delete(`/coins/single.php?id=${coin.id}`);
                toast.success('Coin deleted.');
                navigate(`/collection?id=${coin.collection_id}`);
            } catch (err) { toast.error(err.message); }
        });
    });

    document.getElementById('add-listing-btn')?.addEventListener('click', () => openListingModal(coin));

    document.getElementById('remove-listing-btn')?.addEventListener('click', async () => {
        if (!listing) return;
        confirmDialog('Remove this listing from the marketplace?', async () => {
            try {
                await api.delete(`/listings/single.php?id=${listing.id}`);
                toast.success('Listing removed.');
                renderCoinDetailPage(coin, null);
            } catch (err) { toast.error(err.message); }
        });
    });
}

function openListingModal(coin) {
    modal.open('Add to Marketplace', `
        <div class="form">
            <div class="form-group">
                <label for="listing-type">Listing Type</label>
                <select id="listing-type">
                    <option value="sale">For Sale</option>
                    <option value="trade">For Trade</option>
                    <option value="wanted">Wanted</option>
                </select>
            </div>
            <div class="form-group" id="price-group">
                <label for="listing-price">Price <span class="form-hint">(optional)</span></label>
                <input type="number" id="listing-price" placeholder="0.00" min="0" step="0.01">
            </div>
            <div class="form-group">
                <label for="listing-notes">Notes <span class="form-hint">(optional)</span></label>
                <textarea id="listing-notes" placeholder="Additional details for buyers..."></textarea>
            </div>
            <p class="form-hint">
                Note: the collection must be set to <strong>Public</strong> for the listing to appear in the marketplace.
            </p>
            <span class="form-error hidden" id="listing-error"></span>
        </div>`, {
        confirmLabel: 'List Coin',
        onConfirm: async () => {
            const type  = document.getElementById('listing-type').value;
            const price = document.getElementById('listing-price').value;
            const notes = document.getElementById('listing-notes').value.trim();
            try {
                await api.post('/listings/index.php', {
                    coin_id: coin.id,
                    type,
                    price: price ? parseFloat(price) : null,
                    notes,
                });
                modal.close();
                toast.success('Coin listed on marketplace!');
                navigate(`/coin?id=${coin.id}`);
            } catch (err) {
                const el = document.getElementById('listing-error');
                if (el) { el.textContent = err.message; el.classList.remove('hidden'); }
            }
        },
    });

    document.getElementById('listing-type').addEventListener('change', e => {
        document.getElementById('price-group').style.display = e.target.value === 'sale' ? '' : 'none';
    });
}
