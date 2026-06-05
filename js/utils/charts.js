/**
 * Vanilla JS canvas chart utilities.
 * Draws directly on a <canvas> element using the 2D API - no libraries.
 */
const Charts = {
    C: {
        primary: '#c9a84c',
        surface: '#1a1a1a',
        border:  '#333333',
        text:    '#e8e8e8',
        muted:   '#888888',
        track:   '#2a2a2a',
    },

    /**
     * Vertical bar chart - best for condition distribution.
     * @param {string} canvasId
     * @param {{ labels: string[], values: number[], title?: string }} data
     */
    drawBars(canvasId, { labels, values, title = '' }) {
        const canvas = document.getElementById(canvasId);
        if (!canvas || !labels.length) return;

        const dpr = window.devicePixelRatio || 1;
        const W   = canvas.offsetWidth || 480;
        const H   = 240;
        canvas.width  = W * dpr;
        canvas.height = H * dpr;
        canvas.style.height = H + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const pad = { top: title ? 32 : 16, right: 16, bottom: 48, left: 42 };
        const cW  = W - pad.left - pad.right;
        const cH  = H - pad.top  - pad.bottom;
        const max = Math.max(...values, 1);
        const slot = cW / labels.length;
        const barW = slot * 0.55;

        this._bg(ctx, W, H);
        if (title) this._title(ctx, title, W, 18);

        /* Y-axis grid + labels */
        for (let i = 0; i <= 4; i++) {
            const y = pad.top + cH - (i / 4) * cH;
            this._gridLine(ctx, pad.left, y, pad.left + cW, y);
            ctx.fillStyle = this.C.muted;
            ctx.font      = '11px Segoe UI,system-ui,sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round(max * i / 4), pad.left - 6, y + 4);
        }

        /* Bars */
        labels.forEach((label, i) => {
            const v    = values[i] || 0;
            const bH   = (v / max) * cH;
            const x    = pad.left + i * slot + (slot - barW) / 2;
            const y    = pad.top + cH - bH;

            this._rect(ctx, x, y, barW, bH, 4, this.C.primary);

            if (v > 0) {
                ctx.fillStyle = this.C.text;
                ctx.font      = 'bold 12px Segoe UI,system-ui,sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(v, x + barW / 2, y - 6);
            }

            ctx.fillStyle = this.C.muted;
            ctx.font      = '11px Segoe UI,system-ui,sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(label, x + barW / 2, pad.top + cH + 18);
        });
    },

    /**
     * Horizontal bar chart - best for country/period value breakdowns.
     * Canvas height is auto-calculated from number of rows.
     * @param {string} canvasId
     * @param {{ labels: string[], values: number[], unit?: string, title?: string }} data
     */
    drawHorizBars(canvasId, { labels, values, unit = '$', title = '' }) {
        const canvas = document.getElementById(canvasId);
        if (!canvas || !labels.length) return;

        const dpr  = window.devicePixelRatio || 1;
        const W    = canvas.offsetWidth || 480;
        const rowH = 38;
        const pad  = { top: title ? 30 : 8, right: 88, bottom: 8, left: 128 };
        const H    = pad.top + labels.length * rowH + pad.bottom;

        canvas.width  = W * dpr;
        canvas.height = H * dpr;
        canvas.style.height = H + 'px';

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);

        const cW  = W - pad.left - pad.right;
        const max = Math.max(...values.map(v => parseFloat(v) || 0), 0.01);

        this._bg(ctx, W, H);
        if (title) this._title(ctx, title, W, 18);

        labels.forEach((label, i) => {
            const v   = parseFloat(values[i]) || 0;
            const bW  = (v / max) * cW;
            const bH  = rowH * 0.48;
            const y   = pad.top + i * rowH;
            const bY  = y + (rowH - bH) / 2;

            /* Row label */
            const lbl = label.length > 17 ? label.slice(0, 16) + '…' : label;
            ctx.fillStyle = this.C.muted;
            ctx.font      = '12px Segoe UI,system-ui,sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(lbl, pad.left - 8, bY + bH / 2 + 4);

            /* Track */
            this._rect(ctx, pad.left, bY, cW, bH, 3, this.C.track);
            /* Fill */
            if (bW > 0) this._rect(ctx, pad.left, bY, bW, bH, 3, this.C.primary);

            /* Value */
            ctx.fillStyle = this.C.text;
            ctx.font      = '12px Segoe UI,system-ui,sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(unit + parseFloat(v).toFixed(2), pad.left + cW + 8, bY + bH / 2 + 4);
        });
    },

    /* ---- helpers ---- */
    _bg(ctx, w, h) {
        ctx.fillStyle = this.C.surface;
        ctx.fillRect(0, 0, w, h);
    },

    _title(ctx, text, canvasW, y) {
        ctx.fillStyle = this.C.text;
        ctx.font      = 'bold 13px Segoe UI,system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, canvasW / 2, y);
    },

    _gridLine(ctx, x1, y, x2) {
        ctx.strokeStyle = this.C.border;
        ctx.lineWidth   = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.setLineDash([]);
    },

    _rect(ctx, x, y, w, h, r, color) {
        if (w <= 0 || h <= 0) return;
        r = Math.min(r, w / 2, h / 2);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h,     x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y,         x + r, y);
        ctx.closePath();
        ctx.fill();
    },
};
