/**
 * Display formatting helpers used across pages.
 */
const formatters = {
    currency(value, currency = 'USD') {
        if (value == null || value === '') return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 2,
        }).format(value);
    },

    date(dateString) {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
        });
    },

    conditionLabel(grade) {
        const map = {
            Poor: { label: 'Poor',             color: '#888' },
            Fair: { label: 'Fair',             color: '#aaa' },
            Good: { label: 'Good',             color: '#6bc' },
            Fine: { label: 'Fine',             color: '#4a9ede' },
            VF:   { label: 'Very Fine',        color: '#52c97a' },
            EF:   { label: 'Extremely Fine',   color: '#c9a84c' },
            UNC:  { label: 'Uncirculated',     color: '#e8c96a' },
        };
        return map[grade] || { label: grade || 'Unknown', color: '#555' };
    },

    tags(tagsString) {
        if (!tagsString) return [];
        return tagsString.split(',').map(t => t.trim()).filter(Boolean);
    },

    truncate(str, max = 40) {
        if (!str) return '';
        return str.length > max ? str.slice(0, max) + '...' : str;
    },
};
