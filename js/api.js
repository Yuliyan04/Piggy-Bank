/**
 * Fetch wrapper that handles auth headers, JSON encoding, and error responses.
 * All API modules use this instead of calling fetch() directly.
 */
const api = (() => {
    async function request(method, endpoint, data = null, isFormData = false) {
        const headers = {};

        const token = localStorage.getItem('cc_token');
        if (token) headers['Authorization'] = `Bearer ${token}`;

        if (!isFormData && data !== null) {
            headers['Content-Type'] = 'application/json';
        }

        const options = { method, headers };
        if (data !== null) {
            options.body = isFormData ? data : JSON.stringify(data);
        }

        const response = await fetch(`/api${endpoint}`, options);

        let json;
        try {
            json = await response.json();
        } catch {
            throw new Error('Server returned an invalid response');
        }

        if (!response.ok) {
            throw new Error(json.message || `Request failed (${response.status})`);
        }

        return json;
    }

    return {
        get:    (endpoint)               => request('GET',    endpoint),
        post:   (endpoint, data)         => request('POST',   endpoint, data),
        put:    (endpoint, data)         => request('PUT',    endpoint, data),
        delete: (endpoint)               => request('DELETE', endpoint),
        upload: (endpoint, formData)     => request('POST',   endpoint, formData, true),
    };
})();
