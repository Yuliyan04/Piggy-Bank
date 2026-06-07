function renderCoinCard(coin) {
    const obverse = coin.obverse_image
        ? `<img src="${uploadUrl(coin.obverse_image)}" alt="Obverse" loading="lazy">`
        : `<div class="coin-face-placeholder"><i class="fa-regular fa-circle"></i></div>`;

    const reverse = coin.reverse_image
        ? `<img src="${uploadUrl(coin.reverse_image)}" alt="Reverse" loading="lazy">`
        : `<div class="coin-face-placeholder"><i class="fa-solid fa-circle-half-stroke"></i></div>`;

    const grade = coin.condition_grade
        ? formatters.conditionLabel(coin.condition_grade)
        : null;

    const meta = [coin.country, coin.historical_period].filter(Boolean).join(' - ');

    return `
        <div class="coin-card-wrapper">
            <a href="/coin?id=${coin.id}" data-link class="coin-card"
               title="${escapeHtml(coin.name || coin.country || 'View coin')}">
                <div class="coin-card-inner">
                    <div class="coin-face coin-face-front">${obverse}</div>
                    <div class="coin-face coin-face-back">${reverse}</div>
                </div>
            </a>
            <div class="coin-card-info">
                <div class="coin-card-name">${escapeHtml(coin.name || coin.country || 'Unknown')}</div>
                ${meta ? `<div class="coin-card-meta">${escapeHtml(meta)}</div>` : ''}
                ${coin.estimated_value
                    ? `<div class="coin-card-value">${formatters.currency(coin.estimated_value, coin.currency)}</div>`
                    : ''}
                ${grade
                    ? `<span class="coin-card-grade" style="color:${grade.color}">${grade.label}</span>`
                    : ''}
            </div>
        </div>`;
}
