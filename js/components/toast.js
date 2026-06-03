/* Toast notifications - implemented in PR 10 */
const toast = {
    show(message, type = 'success') { console.log(`[${type}] ${message}`); },
    success(message) { this.show(message, 'success'); },
    error(message)   { this.show(message, 'error'); },
    info(message)    { this.show(message, 'info'); },
};
