registerRoute('/dashboard', async function dashboardPage() {
    if (!requireAuth()) return;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">My Collections</h1>
                    <p class="page-subtitle" id="collections-subtitle"></p>
                </div>
                <button class="btn btn-primary" id="create-collection-btn">+ New Collection</button>
            </div>
            <div class="grid-cards" id="collections-grid">
                ${[1, 2, 3].map(() =>
                    `<div class="skeleton" style="height:200px;border-radius:var(--radius-lg);"></div>`
                ).join('')}
            </div>
        </div>`;

    document.getElementById('create-collection-btn').addEventListener('click', openCreateCollectionModal);

    await loadCollections();
});

async function loadCollections() {
    try {
        const res         = await api.get('/collections/index.php');
        const collections = res.data;
        const grid        = document.getElementById('collections-grid');
        if (!grid) return;

        const subtitle = document.getElementById('collections-subtitle');
        if (subtitle) subtitle.textContent = `${collections.length} collection${collections.length !== 1 ? 's' : ''}`;

        if (!collections.length) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <div class="empty-state-icon"><i class="fa-solid fa-coins"></i></div>
                    <h3>No collections yet</h3>
                    <p>Create your first collection to start adding coins.</p>
                    <button class="btn btn-primary" onclick="openCreateCollectionModal()">Create collection</button>
                </div>`;
            return;
        }

        grid.innerHTML = collections.map(renderCollectionCard).join('');
    } catch (err) {
        toast.error(err.message);
    }
}

function openCreateCollectionModal() {
    modal.open('New Collection', collectionFormHtml(), {
        confirmLabel: 'Create',
        onConfirm: async () => {
            const name        = document.getElementById('col-name').value.trim();
            const description = document.getElementById('col-desc').value.trim();
            const visibility  = document.getElementById('col-visibility').value;

            if (!name) {
                document.getElementById('col-name-error').textContent = 'Name is required.';
                return;
            }

            try {
                await api.post('/collections/index.php', { name, description, visibility });
                modal.close();
                toast.success('Collection created!');
                await loadCollections();
            } catch (err) {
                showModalError(err.message);
            }
        },
    });
}

async function openEditCollectionModal(id) {
    let collection;
    try {
        const res  = await api.get(`/collections/single.php?id=${id}`);
        collection = res.data;
    } catch (err) {
        toast.error(err.message);
        return;
    }

    modal.open('Edit Collection', collectionFormHtml(collection), {
        confirmLabel: 'Save',
        onConfirm: async () => {
            const name        = document.getElementById('col-name').value.trim();
            const description = document.getElementById('col-desc').value.trim();
            const visibility  = document.getElementById('col-visibility').value;

            if (!name) {
                document.getElementById('col-name-error').textContent = 'Name is required.';
                return;
            }

            try {
                await api.put(`/collections/single.php?id=${id}`, { name, description, visibility });
                modal.close();
                toast.success('Collection updated!');
                await loadCollections();
            } catch (err) {
                showModalError(err.message);
            }
        },
    });
}

async function deleteCollection(id) {
    confirmDialog('Delete this collection and all its coins? This cannot be undone.', async () => {
        try {
            await api.delete(`/collections/single.php?id=${id}`);
            toast.success('Collection deleted.');
            await loadCollections();
        } catch (err) {
            toast.error(err.message);
        }
    });
}

function collectionFormHtml(c = {}) {
    return `
        <div class="form">
            <div class="form-group">
                <label for="col-name">Name <span class="required-mark">*</span></label>
                <input type="text" id="col-name" placeholder="e.g. Bulgarian Coins"
                    value="${escapeHtml(c.name || '')}" maxlength="255">
                <span class="field-error" id="col-name-error"></span>
            </div>
            <div class="form-group">
                <label for="col-desc">Description <span class="form-hint">(optional)</span></label>
                <textarea id="col-desc" placeholder="A brief description...">${escapeHtml(c.description || '')}</textarea>
            </div>
            <div class="form-group">
                <label for="col-visibility">Visibility</label>
                <select id="col-visibility">
                    <option value="private" ${(!c.visibility || c.visibility === 'private') ? 'selected' : ''}>Private - only you</option>
                    <option value="shared"  ${c.visibility === 'shared'  ? 'selected' : ''}>Shared - anyone with the link</option>
                    <option value="public"  ${c.visibility === 'public'  ? 'selected' : ''}>Public - listed for everyone</option>
                </select>
            </div>
            <span class="form-error hidden" id="col-form-error"></span>
        </div>`;
}

function showModalError(message) {
    const el = document.getElementById('col-form-error');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
}
