/* Coin detail page - implemented in PR 5 */
registerRoute('/coin', function coinDetailPage() {
    if (!requireAuth()) return;
    document.getElementById('app').innerHTML = `<div class="container"><p class="text-muted mt-3">Coin detail - coming in PR 5</p></div>`;
});
