const toast = {
    show(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const id = `toast-${Date.now()}`;

        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.id = id;
        el.textContent = message;
        container.appendChild(el);

        requestAnimationFrame(() => el.classList.add('toast-visible'));

        setTimeout(() => {
            el.classList.remove('toast-visible');
            el.addEventListener('transitionend', () => el.remove(), { once: true });
        }, 3000);
    },

    success(message) { this.show(message, 'success'); },
    error(message)   { this.show(message, 'error'); },
    info(message)    { this.show(message, 'info'); },
};
