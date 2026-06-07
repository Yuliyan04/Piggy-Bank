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

let _mapMode = 'personal';
let _collections = [];
let _selectedColId = null;
let _leafletMap = null;
let _markerLayer = null;
let _geoData = null;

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
        const res = await api.get('/collections/index.php');
        _collections = res.data;
        _selectedColId = _collections[0]?.id || null;
        renderMapPage();
        await loadAndDraw();
    } catch (err) {
        toast.error(err.message);
    }
});

function renderMapPage() {
    if (_leafletMap) { _leafletMap.remove(); _leafletMap = null; _markerLayer = null; }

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
                    <button class="map-toggle-btn ${_mapMode === 'personal' ? 'active' : ''}" id="btn-personal">My Collection</button>
                    <button class="map-toggle-btn ${_mapMode === 'global' ? 'active' : ''}" id="btn-global">Global (Public)</button>
                </div>
                ${_mapMode === 'personal' && _collections.length ? `
                <select id="collection-select" class="filter-select">
                    ${colOptions}
                </select>` : ''}
            </div>

            <div class="map-leaflet-wrapper">
                <div id="map-container"></div>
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

    _leafletMap = L.map('map-container', { zoomControl: true, worldCopyJump: true }).setView([20, 10], 2);
    _leafletMap.createPane('countries');
    _leafletMap.getPane('countries').style.zIndex = 250;

    _markerLayer = L.layerGroup().addTo(_leafletMap);
    addCountryLayer(_leafletMap);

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
}

function largestRingCentroid(geometry) {
    let polys = [];
    if (geometry.type === 'Polygon') polys = [geometry.coordinates];
    else if (geometry.type === 'MultiPolygon') polys = geometry.coordinates;
    else return null;

    let best = null, bestArea = -1;
    polys.forEach(poly => {
        const ring = poly[0];
        let a = 0, cx = 0, cy = 0;
        for (let i = 0; i < ring.length - 1; i++) {
            const [x0, y0] = ring[i];
            const [x1, y1] = ring[i + 1];
            const cross = x0 * y1 - x1 * y0;
            a += cross;
            cx += (x0 + x1) * cross;
            cy += (y0 + y1) * cross;
        }
        a *= 0.5;
        if (a !== 0 && Math.abs(a) > bestArea) {
            bestArea = Math.abs(a);
            best = [cy / (6 * a), cx / (6 * a)];
        }
    });
    return best;
}

async function addCountryLayer(map) {
    try {
        if (!_geoData) {
            _geoData = await fetch(appPath('/vendor/geo/countries.geojson')).then(r => r.json());
        }
        L.geoJSON(_geoData, {
            pane: 'countries',
            style: { color: '#2c3e50', weight: 0.6, fillColor: '#16202c', fillOpacity: 1 },
            onEachFeature: (feature, layer) => {
                const name = feature.properties.NAME || feature.properties.ADMIN;
                const center = largestRingCentroid(feature.geometry);
                if (name && center) {
                    L.tooltip({ permanent: true, direction: 'center', className: 'country-label' })
                        .setLatLng(center)
                        .setContent(name)
                        .addTo(map);
                }
            },
        }).addTo(map);
    } catch (err) {
        document.getElementById('map-container')?.classList.add('map-no-base');
    }
}

async function loadAndDraw() {
    let mapData = [], subtitle = '';

    try {
        if (_mapMode === 'global') {
            const res = await fetch(apiUrl('/stats/global.php')).then(r => r.json());
            mapData = res.data?.map_data || [];
            subtitle = `${res.data?.total_coins || 0} public coins from ${res.data?.total_collectors || 0} collectors`;
        } else if (_selectedColId) {
            const res = await api.get(`/stats/collection.php?id=${_selectedColId}`);
            mapData = res.data?.map_data || [];
            subtitle = `${res.data?.coin_count || 0} coins in ${escapeHtml(res.data?.collection?.name || '')}`;
        }
    } catch (err) {
        toast.error(err.message);
    }

    const sub = document.getElementById('map-subtitle');
    if (sub) sub.textContent = subtitle;

    drawMarkers(mapData);
}

function drawMarkers(mapData) {
    if (!_markerLayer) return;
    _markerLayer.clearLayers();

    if (!mapData.length) return;

    const maxCount = Math.max(...mapData.map(d => parseInt(d.coin_count)));

    mapData.forEach(d => {
        const coords = MAP_COORDS[d.country_code?.toUpperCase()];
        if (!coords) return;

        const count = parseInt(d.coin_count);
        const ratio = count / maxCount;
        const radius = Math.max(8, Math.sqrt(ratio) * 30);
        const fillOpacity = 0.5 + ratio * 0.45;

        const marker = L.circleMarker([coords[0], coords[1]], {
            radius,
            color: '#e8c96a',
            weight: 1.5,
            fillColor: '#c9a84c',
            fillOpacity,
        });

        const periods = d.periods ? `<br><span style="color:#999">${d.periods}</span>` : '';
        marker.bindTooltip(
            `<strong>${d.country || d.country_code}</strong><br>${count} coin${count !== 1 ? 's' : ''} · ${formatters.currency(d.total_value)}${periods}`,
            { direction: 'top', offset: [0, -radius] }
        );

        marker.addTo(_markerLayer);
    });
}
