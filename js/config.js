const BASE_PATH = (window.APP_CONFIG && window.APP_CONFIG.basePath) || '';
const OFFLINE_MODE = !!(window.APP_CONFIG && window.APP_CONFIG.offlineMode);

function apiUrl(endpoint) {
    return `${BASE_PATH}/api${endpoint}`;
}

function uploadUrl(filename) {
    return `${BASE_PATH}/uploads/${filename}`;
}

function appPath(route) {
    return `${BASE_PATH}${route}`;
}

function stripBase(pathname) {
    if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
        const stripped = pathname.slice(BASE_PATH.length);
        return stripped || '/';
    }
    return pathname;
}
