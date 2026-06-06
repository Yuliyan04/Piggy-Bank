registerRoute('/login', function loginPage() {
    if (auth.isLoggedIn()) { navigate('/dashboard', true); return; }

    document.getElementById('app').innerHTML = `
        <div class="auth-page">
            <div class="auth-card">
                <div class="auth-logo"><i class="fa-solid fa-coins"></i></div>
                <h1 class="auth-title">Welcome back</h1>
                <p class="auth-subtitle">Sign in to your collection</p>

                <form id="auth-form" class="auth-form" novalidate>
                    <div class="form-group">
                        <label for="email">Email <span class="required-mark">*</span></label>
                        <input type="email" id="email" placeholder="you@example.com" autocomplete="email" required>
                        <span class="field-error" id="email-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="password">Password <span class="required-mark">*</span></label>
                        <input type="password" id="password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" autocomplete="current-password" required>
                        <span class="field-error" id="password-error"></span>
                    </div>
                    <span class="form-error hidden" id="form-error"></span>
                    <button type="submit" class="btn btn-primary btn-full" id="submit-btn">Sign in</button>
                </form>

                <p class="auth-footer">
                    No account? <a href="/register" data-link>Register here</a>
                </p>
            </div>
        </div>`;

    document.getElementById('auth-form').addEventListener('submit', async e => {
        e.preventDefault();
        clearErrors();

        const email    = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        const emailErr = validators.email(email);
        if (emailErr) { showFieldError('email', emailErr); return; }
        if (!password) { showFieldError('password', 'Password is required.'); return; }

        const btn = document.getElementById('submit-btn');
        btn.disabled = true;
        btn.textContent = 'Signing in...';

        try {
            await auth.login(email, password);
            navigate('/dashboard', true);
        } catch (err) {
            showFormError(err.message);
            btn.disabled = false;
            btn.textContent = 'Sign in';
        }
    });
});

function showFieldError(field, message) {
    document.getElementById(`${field}-error`).textContent = message;
    document.getElementById(field).classList.add('input-error');
}

function showFormError(message) {
    const el = document.getElementById('form-error');
    el.textContent = message;
    el.classList.remove('hidden');
}

function clearErrors() {
    document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    document.getElementById('form-error')?.classList.add('hidden');
}
