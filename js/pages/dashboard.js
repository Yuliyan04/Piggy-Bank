/* Dashboard page - implemented in PR 4 */
registerRoute('/dashboard', function dashboardPage() {
    if (!requireAuth()) return;
    document.getElementById('app').innerHTML = `<div class="container"><p class="text-muted mt-3">Dashboard - coming in PR 4</p></div>`;
});
