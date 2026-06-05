registerRoute('/public', async function publicCollectionPage() {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) { navigate('/'); return; }

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="skeleton skeleton-title" style="width:220px;height:1.75rem;margin-bottom:2rem;"></div>
            <div class="grid-cards">
                ${Array(6).fill(`<div class="coin-card-skeleton skeleton"></div>`).join('')}
            </div>
        </div>`;

    try {
        const res        = await fetch(`/api/collections/public.php?token=${encodeURIComponent(token)}`);
        const json       = await res.json();
        if (!json.success) throw new Error(json.message || 'Collection not found.');
        const { collection, coins } = json.data;

        document.getElementById('app').innerHTML = `
            <div class="container page">
                <div class="page-header">
                    <div>
                        <p class="text-muted text-sm mb-1">Public Collection by <strong>${escapeHtml(collection.owner_username)}</strong></p>
                        <h1 class="page-title">${escapeHtml(collection.name)}</h1>
                        <p class="page-subtitle">
                            ${collection.coin_count} coin${collection.coin_count != 1 ? 's' : ''}
                            &bull; ${formatters.currency(collection.total_value)} total value
                        </p>
                    </div>
                </div>
                <div class="grid-cards">
                    ${coins.length
                        ? coins.map(renderPublicCoinCard).join('')
                        : `<div class="empty-state" style="grid-column:1/-1">
                               <div class="empty-state-icon"><i class="fa-solid fa-coins"></i></div>
                               <h3>No coins in this collection yet</h3>
                           </div>`}
                </div>
            </div>`;
    } catch (err) {
        document.getElementById('app').innerHTML = `
            <div class="container">
                <div class="empty-state" style="padding-top:6rem;">
                    <div class="empty-state-icon"><i class="fa-solid fa-circle-xmark"></i></div>
                    <h3>Collection not found</h3>
                    <p>This link may have expired or the collection is no longer public.</p>
                    <a href="/" data-link class="btn btn-primary">Go home</a>
                </div>
            </div>`;
    }
});

function renderPublicCoinCard(coin) {
    const obverse = coin.obverse_image
        ? `<img src="/uploads/${coin.obverse_image}" alt="Obverse" loading="lazy">`
        : `<div class="coin-face-placeholder"><i class="fa-regular fa-circle"></i></div>`;
    const reverse = coin.reverse_image
        ? `<img src="/uploads/${coin.reverse_image}" alt="Reverse" loading="lazy">`
        : `<div class="coin-face-placeholder"><i class="fa-solid fa-circle-half-stroke"></i></div>`;
    const meta = [coin.country, coin.historical_period].filter(Boolean).join(' - ');

    return `
        <div class="coin-card-wrapper">
            <div class="coin-card">
                <div class="coin-card-inner">
                    <div class="coin-face coin-face-front">${obverse}</div>
                    <div class="coin-face coin-face-back">${reverse}</div>
                </div>
            </div>
            <div class="coin-card-info">
                <div class="coin-card-name">${escapeHtml(coin.name || coin.country || 'Unknown')}</div>
                ${meta ? `<div class="coin-card-meta">${escapeHtml(meta)}</div>` : ''}
                ${coin.estimated_value
                    ? `<div class="coin-card-value">${formatters.currency(coin.estimated_value, coin.currency)}</div>`
                    : ''}
            </div>
        </div>`;
}
