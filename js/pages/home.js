/* Home page - implemented in PR 3 */
function updateNavbar() {}

registerRoute('/', function homePage() {
    document.getElementById('app').innerHTML = `
        <div class="container">
            <div class="empty-state" style="padding-top: 6rem;">
                <div class="empty-state-icon">&#9711;</div>
                <h3>Coin Collector</h3>
                <p>Your personal coin collection manager.</p>
                <a href="/login" data-link class="btn btn-primary">Get started</a>
            </div>
        </div>`;
});
