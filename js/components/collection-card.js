function renderCollectionCard(collection) {
    const visMap = {
        private: 'Private',
        shared:  'Shared',
        public:  'Public',
    };

    return `
        <div class="collection-card">
            <div class="collection-card-header">
                <h3 class="collection-card-name">${escapeHtml(collection.name)}</h3>
                <span class="badge badge-muted">${visMap[collection.visibility] || collection.visibility}</span>
            </div>
            ${collection.description
                ? `<p class="collection-card-desc">${escapeHtml(formatters.truncate(collection.description, 80))}</p>`
                : ''}
            <div class="collection-card-stats">
                <div class="stat">
                    <span class="stat-value">${collection.coin_count}</span>
                    <span class="stat-label">coins</span>
                </div>
                <div class="stat">
                    <span class="stat-value">${formatters.currency(collection.total_value)}</span>
                    <span class="stat-label">total value</span>
                </div>
            </div>
            <div class="collection-card-actions">
                <a href="/collection?id=${collection.id}" data-link class="btn btn-primary btn-sm">View</a>
                <button class="btn btn-ghost btn-sm" onclick="openEditCollectionModal(${collection.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteCollection(${collection.id})">Delete</button>
            </div>
        </div>`;
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
