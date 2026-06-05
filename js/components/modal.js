/* Modal component - implemented in PR 3 */
const modal = {
    open(title, contentHtml, onConfirm) { console.log('modal.open', title); },
    close() { console.log('modal.close'); },
};
