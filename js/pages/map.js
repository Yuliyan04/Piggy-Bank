/* Approximate center lat/lon for common coin-collecting countries */
const MAP_COORDS = {
    AD:[42.55,1.60],  AF:[33.84,66.03], AL:[41.15,20.17], AM:[40.07,45.04],
    AR:[-38.42,-63.62],AT:[47.52,14.55],AU:[-25.27,133.78],AZ:[40.14,47.58],
    BA:[43.92,17.68], BE:[50.50,4.47],  BG:[42.73,25.49], BR:[-14.24,-51.93],
    BY:[53.71,27.95], CA:[56.13,-106.35],CH:[46.82,8.23],  CN:[35.86,104.20],
    CY:[35.13,33.43], CZ:[49.82,15.47], DE:[51.17,10.45], DK:[56.26,9.50],
    EG:[26.82,30.80], ES:[40.46,-3.75], FI:[61.92,25.75], FR:[46.23,2.21],
    GB:[55.38,-3.44], GR:[39.07,21.82], HR:[45.10,15.20], HU:[47.16,19.50],
    IN:[20.59,78.96], IQ:[33.22,43.68], IR:[32.43,53.69], IT:[41.87,12.57],
    JP:[36.20,138.25],KR:[35.91,127.77],LT:[55.17,23.88], LU:[49.82,6.13],
    LV:[56.88,24.60], MD:[47.41,28.37], ME:[42.71,19.37], MK:[41.61,21.75],
    MT:[35.90,14.45], MX:[23.63,-102.55],NL:[52.13,5.29], NO:[60.47,8.47],
    PL:[51.92,19.15], PT:[39.40,-8.22], RO:[45.94,24.97], RS:[44.02,21.01],
    RU:[61.52,105.32],SE:[60.13,18.64], SI:[46.15,14.99], SK:[48.67,19.70],
    SM:[43.94,12.46], TR:[38.96,35.24], UA:[48.38,31.17], US:[37.09,-95.71],
    XK:[42.60,20.90], ZA:[-30.56,22.94],
};

/* Module state */
let _mapMode       = 'personal'; /* 'personal' | 'global' */
let _collections   = [];
let _selectedColId = null;
let _bubbleData    = [];

registerRoute('/map', async function mapPage() {
    if (!requireAuth()) return;

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">World Map</h1>
                    <p class="page-subtitle">Visualize your collection geographically</p>
                </div>
            </div>
            <div class="skeleton" style="height:60px;margin-bottom:1rem;border-radius:8px;"></div>
            <div class="skeleton" style="height:460px;border-radius:12px;"></div>
        </div>`;

    try {
        const res  = await api.get('/collections/index.php');
        _collections   = res.data;
        _selectedColId = _collections[0]?.id || null;
        renderMapPage();
        await loadAndDraw();
    } catch (err) {
        toast.error(err.message);
    }
});

/* ============================================================
   Page shell
   ============================================================ */
function renderMapPage() {
    const colOptions = _collections.map(c =>
        `<option value="${c.id}" ${c.id === _selectedColId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
    ).join('');

    document.getElementById('app').innerHTML = `
        <div class="container page">
            <div class="page-header">
                <div>
                    <h1 class="page-title">World Map</h1>
                    <p class="page-subtitle" id="map-subtitle">Loading...</p>
                </div>
            </div>

            <div class="map-controls">
                <div class="map-toggle">
                    <button class="map-toggle-btn ${_mapMode === 'personal' ? 'active' : ''}"
                            id="btn-personal">My Collection</button>
                    <button class="map-toggle-btn ${_mapMode === 'global' ? 'active' : ''}"
                            id="btn-global">Global (Public)</button>
                </div>
                ${_mapMode === 'personal' && _collections.length ? `
                <select id="collection-select" class="filter-select">
                    ${colOptions}
                </select>` : ''}
            </div>

            <div class="map-canvas-wrapper">
                <canvas id="map-canvas" class="map-canvas"></canvas>
                <div class="map-tooltip hidden" id="map-tooltip">
                    <strong id="tt-country"></strong>
                    <p id="tt-stats"></p>
                    <p id="tt-periods" class="text-sm text-muted"></p>
                </div>
            </div>

            <div class="map-legend">
                <span class="map-legend-label">Fewer coins</span>
                <div class="map-legend-scale">
                    ${[1,2,3,4,5].map(i =>
                        `<span class="map-legend-dot" style="width:${i*6}px;height:${i*6}px;opacity:${0.4+i*0.12};"></span>`
                    ).join('')}
                </div>
                <span class="map-legend-label">More coins</span>
            </div>

            <p class="text-muted text-sm map-note">
                Only coins with a 2-letter ISO country code set appear on the map.
                Edit a coin and fill in the ISO Code field to include it.
            </p>
        </div>`;

    document.getElementById('btn-personal').addEventListener('click', async () => {
        _mapMode = 'personal';
        renderMapPage();
        await loadAndDraw();
    });
    document.getElementById('btn-global').addEventListener('click', async () => {
        _mapMode = 'global';
        renderMapPage();
        await loadAndDraw();
    });
    document.getElementById('collection-select')?.addEventListener('change', async e => {
        _selectedColId = parseInt(e.target.value);
        await loadAndDraw();
    });

    setupMapHover();
}

/* ============================================================
   Data loading
   ============================================================ */
async function loadAndDraw() {
    let mapData = [], subtitle = '';

    try {
        if (_mapMode === 'global') {
            const res = await fetch('/api/stats/global.php').then(r => r.json());
            mapData  = res.data?.map_data || [];
            subtitle = `${res.data?.total_coins || 0} public coins from ${res.data?.total_collectors || 0} collectors`;
        } else if (_selectedColId) {
            const res = await api.get(`/stats/collection.php?id=${_selectedColId}`);
            mapData  = res.data?.map_data || [];
            subtitle = `${res.data?.coin_count || 0} coins in ${escapeHtml(res.data?.collection?.name || '')}`;
        }
    } catch (err) {
        toast.error(err.message);
    }

    const sub = document.getElementById('map-subtitle');
    if (sub) sub.textContent = subtitle;

    drawMap(mapData);
}

/* ============================================================
   Canvas drawing
   ============================================================ */
function drawMap(mapData) {
    const canvas = document.getElementById('map-canvas');
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const W   = canvas.offsetWidth || canvas.parentElement.offsetWidth || 800;
    const H   = Math.round(W * 0.52);

    canvas.width        = W * dpr;
    canvas.height       = H * dpr;
    canvas.style.height = H + 'px';

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    /* Ocean background */
    ctx.fillStyle = '#0d1520';
    ctx.fillRect(0, 0, W, H);

    /* Grid lines */
    ctx.strokeStyle = '#182030';
    ctx.lineWidth   = 0.8;
    for (let lon = -180; lon <= 180; lon += 30) {
        const [x] = project(0, lon, W, H);
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let lat = -60; lat <= 75; lat += 30) {
        const [, y] = project(lat, 0, W, H);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    /* Equator highlight */
    const [, eqY] = project(0, 0, W, H);
    ctx.strokeStyle = '#223040';
    ctx.lineWidth   = 1.5;
    ctx.beginPath(); ctx.moveTo(0, eqY); ctx.lineTo(W, eqY); ctx.stroke();

    if (!mapData.length) {
        ctx.fillStyle = '#555';
        ctx.font      = '16px Segoe UI, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No coins with ISO codes found', W / 2, H / 2);
        _bubbleData = [];
        return;
    }

    const maxCount = Math.max(...mapData.map(d => parseInt(d.coin_count)));
    _bubbleData    = [];

    mapData.forEach(d => {
        const coords = MAP_COORDS[d.country_code?.toUpperCase()];
        if (!coords) return;

        const [x, y] = project(coords[0], coords[1], W, H);
        const count  = parseInt(d.coin_count);
        const r      = Math.max(7, Math.sqrt(count / maxCount) * 28);
        const alpha  = 0.45 + (count / maxCount) * 0.55;

        /* Glow */
        const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 1.8);
        grd.addColorStop(0,   `rgba(201,168,76,${alpha * 0.35})`);
        grd.addColorStop(1,   'rgba(201,168,76,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, Math.PI * 2); ctx.fill();

        /* Bubble */
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = '#c9a84c';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;

        ctx.strokeStyle = '#e8c96a';
        ctx.lineWidth   = 1.5;
        ctx.stroke();

        /* Count label */
        if (r >= 13) {
            ctx.fillStyle     = '#000';
            ctx.font          = `bold ${Math.min(Math.round(r * 0.72), 13)}px Segoe UI,system-ui,sans-serif`;
            ctx.textAlign     = 'center';
            ctx.textBaseline  = 'middle';
            ctx.fillText(count, x, y);
            ctx.textBaseline  = 'alphabetic';
        }

        _bubbleData.push({ x, y, r, data: d });
    });
}

/* Mercator projection, clamped to ±82° */
function project(lat, lon, W, H) {
    const x      = ((lon + 180) / 360) * W;
    const latRad = Math.min(82, Math.max(-82, lat)) * Math.PI / 180;
    const mercN  = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y      = H / 2 - (W * mercN / (2 * Math.PI));
    return [x, y];
}

/* ============================================================
   Hover tooltip
   ============================================================ */
function setupMapHover() {
    const canvas  = document.getElementById('map-canvas');
    const tooltip = document.getElementById('map-tooltip');
    if (!canvas || !tooltip) return;

    const getPos = e => {
        const rect  = canvas.getBoundingClientRect();
        const scaleX = canvas.offsetWidth  / rect.width;
        const scaleY = canvas.offsetHeight / rect.height;
        return [(e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY];
    };

    canvas.addEventListener('mousemove', e => {
        const [mx, my] = getPos(e);
        const hit = _bubbleData.find(b => Math.hypot(mx - b.x, my - b.y) <= b.r + 4);

        if (hit) {
            const d = hit.data;
            document.getElementById('tt-country').textContent  = d.country || d.country_code;
            document.getElementById('tt-stats').textContent    =
                `${d.coin_count} coin${d.coin_count != 1 ? 's' : ''} · ${formatters.currency(d.total_value)}`;
            document.getElementById('tt-periods').textContent  = d.periods || '';

            const rect = canvas.getBoundingClientRect();
            const cx   = hit.x / (canvas.offsetWidth  / rect.width)  + rect.left + window.scrollX;
            const cy   = hit.y / (canvas.offsetHeight / rect.height) + rect.top  + window.scrollY;

            tooltip.style.left = (cx + 14) + 'px';
            tooltip.style.top  = (cy - 10) + 'px';
            tooltip.classList.remove('hidden');
            canvas.style.cursor = 'pointer';
        } else {
            tooltip.classList.add('hidden');
            canvas.style.cursor = 'default';
        }
    });

    canvas.addEventListener('mouseleave', () => {
        tooltip.classList.add('hidden');
    });

    canvas.addEventListener('click', e => {
        const [mx, my] = getPos(e);
        const hit = _bubbleData.find(b => Math.hypot(mx - b.x, my - b.y) <= b.r + 4);
        if (hit) {
            const d = hit.data;
            toast.info(`${d.country || d.country_code}: ${d.coin_count} coin${d.coin_count != 1 ? 's' : ''}`);
        }
    });
}
