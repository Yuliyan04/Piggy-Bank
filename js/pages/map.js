/* World map page - implemented in PR 9 */
registerRoute('/map', function mapPage() {
    if (!requireAuth()) return;
    document.getElementById('app').innerHTML = `<div class="container"><p class="text-muted mt-3">World map - coming in PR 9</p></div>`;
});
