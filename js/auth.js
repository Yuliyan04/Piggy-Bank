const auth = {
    getToken()   { return localStorage.getItem('cc_token'); },
    getUser()    { return JSON.parse(localStorage.getItem('cc_user') || 'null'); },
    isLoggedIn() { return !!this.getToken(); },

    _save(token, user) {
        localStorage.setItem('cc_token', token);
        localStorage.setItem('cc_user', JSON.stringify(user));
    },

    async login(email, password) {
        const res = await api.post('/auth/login.php', { email, password });
        this._save(res.data.token, res.data.user);
        return res.data.user;
    },

    async register(email, password, username) {
        const res = await api.post('/auth/register.php', { email, password, username });
        this._save(res.data.token, res.data.user);
        return res.data.user;
    },

    logout() {
        localStorage.removeItem('cc_token');
        localStorage.removeItem('cc_user');
        navigate('/');
    },
};
