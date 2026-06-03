/* Confirm dialog - implemented in PR 10 */
function confirmDialog(message, onConfirm) {
    if (window.confirm(message)) onConfirm();
}
