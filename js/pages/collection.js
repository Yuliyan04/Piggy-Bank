/* Collection page - implemented in PR 5 */
registerRoute('/collection', function collectionPage() {
    if (!requireAuth()) return;
    document.getElementById('app').innerHTML = `<div class="container"><p class="text-muted mt-3">Collection - coming in PR 5</p></div>`;
});
