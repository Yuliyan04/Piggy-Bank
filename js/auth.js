/* Authentication helpers - implemented in PR 2 */
const auth = {
    getToken()  { return localStorage.getItem('cc_token'); },
    getUser()   { return JSON.parse(localStorage.getItem('cc_user') || 'null'); },
    isLoggedIn(){ return !!this.getToken(); },
    logout() {
        localStorage.removeItem('cc_token');
        localStorage.removeItem('cc_user');
        navigate('/login');
    },
};
