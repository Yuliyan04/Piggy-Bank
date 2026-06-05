function updateNavbar() {
    const user = auth.getUser();
    const path = window.location.pathname;

    const navLink = (href, label) => `
        <a href="${href}" data-link class="nav-link${path === href ? ' active' : ''}">${label}</a>`;

    const html = user ? `
        <div class="navbar-inner container">
            <a href="/dashboard" data-link class="navbar-brand"><i class="fa-solid fa-coins"></i> Coin Collector</a>
            <button class="navbar-toggle" id="navbar-toggle" aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>
            <div class="navbar-links" id="navbar-links">
                ${navLink('/dashboard',    'Dashboard')}
                ${navLink('/map',          'World Map')}
                ${navLink('/marketplace',  'Marketplace')}
                ${navLink('/global-stats', 'Global Stats')}
                <span class="nav-divider"></span>
                <span class="nav-username">${user.username}</span>
                <button class="btn btn-ghost btn-sm" id="logout-btn">Logout</button>
            </div>
        </div>` : `
        <div class="navbar-inner container">
            <a href="/" data-link class="navbar-brand"><i class="fa-solid fa-coins"></i> Coin Collector</a>
            <button class="navbar-toggle" id="navbar-toggle" aria-label="Toggle menu"><i class="fa-solid fa-bars"></i></button>
            <div class="navbar-links" id="navbar-links">
                ${navLink('/global-stats', 'Global Stats')}
                ${navLink('/login',        'Login')}
                <a href="/register" data-link class="btn btn-primary btn-sm">Register</a>
            </div>
        </div>`;

    document.getElementById('navbar').innerHTML = html;

    document.getElementById('logout-btn')?.addEventListener('click', () => auth.logout());

    document.getElementById('navbar-toggle')?.addEventListener('click', () => {
        document.getElementById('navbar-links').classList.toggle('open');
    });
}
