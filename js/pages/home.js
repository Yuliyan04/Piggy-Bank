registerRoute('/', function homePage() {
    if (auth.isLoggedIn()) {
        navigate('/dashboard', true);
        return;
    }

    document.getElementById('app').innerHTML = `
        <div class="hero">
            <div class="hero-inner container">
                <div class="hero-coin"><i class="fa-solid fa-coins"></i></div>
                <h1 class="hero-title">Your Coin Collection,<br>Beautifully Organized</h1>
                <p class="hero-subtitle">
                    Track every coin you own. Explore by country, period, and condition.
                    Share your collection with the world.
                </p>
                <div class="hero-actions">
                    <a href="/register" data-link class="btn btn-primary">Start collecting</a>
                    <a href="/login"    data-link class="btn btn-secondary">Sign in</a>
                </div>
            </div>
        </div>`;
});
