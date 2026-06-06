const validators = {
    required(value, fieldName = 'This field') {
        return value && String(value).trim() ? null : `${fieldName} is required.`;
    },

    email(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            ? null
            : 'Enter a valid email address.';
    },

    minLength(value, min, fieldName = 'This field') {
        return String(value).length >= min
            ? null
            : `${fieldName} must be at least ${min} characters.`;
    },

    maxLength(value, max, fieldName = 'This field') {
        return String(value).length <= max
            ? null
            : `${fieldName} must be at most ${max} characters.`;
    },

    positiveNumber(value, fieldName = 'Value') {
        const n = parseFloat(value);
        return (!isNaN(n) && n >= 0) ? null : `${fieldName} must be a positive number.`;
    },

    imageFile(file) {
        if (!file) return null;
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowed.includes(file.type)) return 'Only JPEG, PNG, and WebP images are allowed.';
        if (file.size > 5 * 1024 * 1024) return 'Image must be smaller than 5 MB.';
        return null;
    },

    first(...results) {
        return results.find(r => r !== null) || null;
    },
};
