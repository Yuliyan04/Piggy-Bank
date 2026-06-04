/**
 * CSV utilities - no libraries, pure JS.
 * Handles quoted fields, escaped quotes (""), and \r\n line endings.
 */
const csv = {
    /**
     * Parse a CSV string into { headers, rows }.
     * rows is an array of objects keyed by header name.
     */
    parse(text) {
        const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
        const lines = normalized.split('\n');
        if (lines.length < 1) return { headers: [], rows: [] };

        const headers = this._parseRow(lines[0]);
        const rows = lines.slice(1)
            .filter(l => l.trim())
            .map(l => {
                const values = this._parseRow(l);
                const obj = {};
                headers.forEach((h, i) => { obj[h] = values[i] ?? ''; });
                return obj;
            });

        return { headers, rows };
    },

    /** Parse one CSV row, respecting quoted fields. */
    _parseRow(line) {
        const result = [];
        let current  = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
                else inQuotes = !inQuotes;
            } else if (ch === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += ch;
            }
        }
        result.push(current.trim());
        return result;
    },

    /**
     * Apply a column mapping to an array of row objects.
     * mapping = { csvColumnName: coinFieldName, ... }
     * Returns array of coin data objects (ignoring columns mapped to '').
     */
    applyMapping(rows, mapping) {
        return rows.map(row => {
            const coin = {};
            for (const [csvCol, coinField] of Object.entries(mapping)) {
                if (coinField) coin[coinField] = row[csvCol] ?? '';
            }
            return coin;
        });
    },

    /**
     * Auto-detect mapping by matching CSV header names to known coin fields.
     * Returns a mapping object { csvColumn: coinField }.
     */
    autoMap(headers) {
        const knownFields = [
            'name', 'country', 'country_code', 'historical_period',
            'estimated_value', 'currency', 'condition_grade', 'tags', 'notes',
        ];
        const mapping = {};
        headers.forEach(h => {
            const norm = h.toLowerCase().replace(/[\s-]/g, '_');
            mapping[h] = knownFields.includes(norm) ? norm : '';
        });
        return mapping;
    },
};
