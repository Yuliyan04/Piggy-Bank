/**
 * Client-side router using the History API.
 * Pages register themselves; the router calls the matching render function
 * and updates the navbar on every navigation.
 */

const routes = {};

function registerRoute(path, handler) {
    routes[path] = handler;
}

function navigate(path, replace = false) {
    if (replace) {
        window.history.replaceState({}, '', path);
    } else {
        window.history.pushState({}, '', path);
    }
    resolve();
}

function requireAuth() {
    if (!auth.isLoggedIn()) {
        navigate('/login', true);
        return false;
    }
    return true;
}

function resolve() {
    const path = window.location.pathname;
    const handler = routes[path];

    if (handler) {
        handler();
    } else {
        document.getElementById('app').innerHTML = `
            <div class="container">
                <div class="empty-state" style="padding-top: 6rem;">
                    <div class="empty-state-icon">404</div>
                    <h3>Page not found</h3>
                    <p>The page you are looking for does not exist.</p>
                    <a href="/" data-link class="btn btn-primary">Go home</a>
                </div>
            </div>`;
    }

    updateNavbar();
    window.scrollTo(0, 0);
}

/* Intercept all <a data-link> clicks for client-side navigation */
document.addEventListener('click', e => {
    const link = e.target.closest('[data-link]');
    if (!link) return;
    e.preventDefault();
    const href = link.getAttribute('href');
    if (href && href !== window.location.pathname) {
        navigate(href);
    }
});

window.addEventListener('popstate', resolve);

document.addEventListener('DOMContentLoaded', resolve);
