registerRoute('/register', function registerPage() {
    if (auth.isLoggedIn()) { navigate('/dashboard', true); return; }

    document.getElementById('app').innerHTML = `
        <div class="auth-page">
            <div class="auth-card">
                <div class="auth-logo"><i class="fa-solid fa-coins"></i></div>
                <h1 class="auth-title">Create account</h1>
                <p class="auth-subtitle">Start building your collection</p>

                <form id="auth-form" class="auth-form" novalidate>
                    <div class="form-group">
                        <label for="username">Username <span class="required-mark">*</span></label>
                        <input type="text" id="username" placeholder="CoinMaster99" autocomplete="username" required>
                        <span class="field-error" id="username-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="email">Email <span class="required-mark">*</span></label>
                        <input type="email" id="email" placeholder="you@example.com" autocomplete="email" required>
                        <span class="field-error" id="email-error"></span>
                    </div>
                    <div class="form-group">
                        <label for="password">Password <span class="required-mark">*</span></label>
                        <input type="password" id="password" placeholder="min. 6 characters" autocomplete="new-password" required>
                        <span class="field-error" id="password-error"></span>
                    </div>
                    <span class="form-error hidden" id="form-error"></span>
                    <button type="submit" class="btn btn-primary btn-full" id="submit-btn">Create account</button>
                </form>

                <p class="auth-footer">
                    Already have an account? <a href="/login" data-link>Sign in</a>
                </p>
            </div>
        </div>`;

    document.getElementById('auth-form').addEventListener('submit', async e => {
        e.preventDefault();
        clearRegisterErrors();

        const username = document.getElementById('username').value.trim();
        const email    = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        let hasError = false;

        const usernameErr = validators.first(
            validators.required(username, 'Username'),
            validators.minLength(username, 2, 'Username'),
            validators.maxLength(username, 50, 'Username')
        );
        if (usernameErr) { showRegisterFieldError('username', usernameErr); hasError = true; }

        const emailErr = validators.email(email);
        if (emailErr) { showRegisterFieldError('email', emailErr); hasError = true; }

        const passErr = validators.minLength(password, 6, 'Password');
        if (passErr) { showRegisterFieldError('password', passErr); hasError = true; }

        if (hasError) return;

        const btn = document.getElementById('submit-btn');
        btn.disabled = true;
        btn.textContent = 'Creating account...';

        try {
            await auth.register(email, password, username);
            navigate('/dashboard', true);
        } catch (err) {
            showRegisterFormError(err.message);
            btn.disabled = false;
            btn.textContent = 'Create account';
        }
    });
});

function showRegisterFieldError(field, message) {
    document.getElementById(`${field}-error`).textContent = message;
    document.getElementById(field).classList.add('input-error');
}

function showRegisterFormError(message) {
    const el = document.getElementById('form-error');
    el.textContent = message;
    el.classList.remove('hidden');
}

function clearRegisterErrors() {
    document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    document.getElementById('form-error')?.classList.add('hidden');
}
