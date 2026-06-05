/**
 * Styled confirm dialog using the existing modal overlay.
 * Replaces browser-native window.confirm() everywhere in the app.
 */
function confirmDialog(message, onConfirm, { label = 'Confirm', danger = true } = {}) {
    const overlay = document.getElementById('modal-overlay');

    overlay.innerHTML = `
        <div class="modal" style="max-width:400px;">
            <div class="modal-header">
                <span class="modal-title">Confirm</span>
                <button class="modal-close" id="cd-close">&times;</button>
            </div>
            <div class="modal-body">
                <p class="text-muted">${escapeHtml(message)}</p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cd-cancel">Cancel</button>
                <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="cd-confirm">
                    ${escapeHtml(label)}
                </button>
            </div>
        </div>`;

    overlay.classList.remove('hidden');

    const close = () => {
        overlay.classList.add('hidden');
        overlay.innerHTML = '';
        document.removeEventListener('keydown', onEsc);
    };

    const onEsc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);

    overlay.querySelector('#cd-close').addEventListener('click', close);
    overlay.querySelector('#cd-cancel').addEventListener('click', close);
    overlay.querySelector('#cd-confirm').addEventListener('click', () => {
        close();
        onConfirm();
    });
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); }, { once: true });
}
