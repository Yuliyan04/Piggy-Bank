registerRoute('/coin', async function coinDetailPage() {
    if (!requireAuth()) return;

    const coinId = parseInt(new URLSearchParams(window.location.search).get('id'));
    if (!coinId) { navigate('/dashboard'); return; }

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="skeleton" style="width:180px;height:180px;border-radius:50%;margin:0 auto 2rem;"></div>
            <div class="skeleton skeleton-title" style="width:200px;margin:0 auto 0.5rem;"></div>
            <div class="skeleton skeleton-text" style="width:140px;margin:0 auto;"></div>
        </div>`;

    let coin;
    try {
        const res = await api.get(`/coins/single.php?id=${coinId}`);
        coin = res.data;
    } catch (err) {
        toast.error(err.message);
        navigate('/dashboard');
        return;
    }

    renderCoinDetailPage(coin);
});

function renderCoinDetailPage(coin) {
    const grade  = coin.condition_grade ? formatters.conditionLabel(coin.condition_grade) : null;
    const tags   = formatters.tags(coin.tags);
    const meta   = [coin.country, coin.historical_period].filter(Boolean).join(' - ');

    const obverse = coin.obverse_image
        ? `<img src="/uploads/${coin.obverse_image}" alt="Obverse">`
        : `<div class="coin-face-placeholder large">&#9711;</div>`;

    const reverse = coin.reverse_image
        ? `<img src="/uploads/${coin.reverse_image}" alt="Reverse">`
        : `<div class="coin-face-placeholder large">&#8645;</div>`;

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

                    <p class="text-muted text-sm mt-2">
                        Added ${formatters.date(coin.created_at)}
                    </p>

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
        openCoinModal(coin.collection_id, coin);
    });

    document.getElementById('delete-coin-btn').addEventListener('click', () => {
        confirmDialog('Delete this coin? This cannot be undone.', async () => {
            try {
                await api.delete(`/coins/single.php?id=${coin.id}`);
                toast.success('Coin deleted.');
                navigate(`/collection?id=${coin.collection_id}`);
            } catch (err) {
                toast.error(err.message);
            }
        });
    });
}
