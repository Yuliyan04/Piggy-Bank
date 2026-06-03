const modal = {
    open(title, bodyHtml, { confirmLabel = 'Confirm', onConfirm = null, showFooter = true } = {}) {
        const overlay = document.getElementById('modal-overlay');

        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <span class="modal-title">${title}</span>
                    <button class="modal-close" id="modal-close-btn">&times;</button>
                </div>
                <div class="modal-body">${bodyHtml}</div>
                ${showFooter ? `
                <div class="modal-footer">
                    <button class="btn btn-secondary" id="modal-cancel-btn">Cancel</button>
                    ${onConfirm ? `<button class="btn btn-primary" id="modal-confirm-btn">${confirmLabel}</button>` : ''}
                </div>` : ''}
            </div>`;

        overlay.classList.remove('hidden');

        overlay.querySelector('#modal-close-btn').addEventListener('click',  () => this.close());
        overlay.querySelector('#modal-cancel-btn')?.addEventListener('click', () => this.close());
        overlay.querySelector('#modal-confirm-btn')?.addEventListener('click', () => onConfirm && onConfirm());

        const closeOnOverlay = e => { if (e.target === overlay) this.close(); };
        overlay.addEventListener('click', closeOnOverlay);

        const closeOnEsc = e => { if (e.key === 'Escape') this.close(); };
        document.addEventListener('keydown', closeOnEsc);

        this._cleanup = () => {
            overlay.removeEventListener('click', closeOnOverlay);
            document.removeEventListener('keydown', closeOnEsc);
        };
    },

    close() {
        this._cleanup?.();
        const overlay = document.getElementById('modal-overlay');
        overlay.classList.add('hidden');
        overlay.innerHTML = '';
    },
};
