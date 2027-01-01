(function () {
  const ICONS = {
    hub: '<span style="font-size:17px;line-height:1;">⛴️</span>',
    sar: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/></svg>',
    planer: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    pogoda: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>',
    porty: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22V10l3-6 3 6v12"/><path d="M7 22h10"/><path d="M9 10h6"/><path d="M4 7l3 1"/><path d="M20 7l-3 1"/><path d="M12 2v2"/></svg>',
    mayday: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>',
    colreg: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    kalk: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/></svg>',
    kotwica: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>',
    logbook: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="#e03131" stroke="none"/></svg>'
  };

  window.SKIPPER_MODULES = [
    { id: 'sar-drift', svg: ICONS.sar, title: 'Kalkulator znosu (SAR)' },
    { id: 'planer-rejsu', svg: ICONS.planer, title: 'Planer Rejsu + Paliwo + Pogoda' },
    { id: 'okno-pogodowe', svg: ICONS.pogoda, title: 'Okno Pogodowe 48h + Hipotermia' },
    { id: 'porty-pl', svg: ICONS.porty, title: 'Porty i Schronienia Wybrzeża PL' },
    { id: 'colreg-lights', svg: ICONS.colreg, title: 'Ściąga COLREG (Światła w nocy)' },
    { id: 'nav-calc', svg: ICONS.kalk, title: 'Kalkulator Nawigacyjny i Jednostki' },
    { id: 'anchor-watch', svg: ICONS.kotwica, title: 'Alarm Kotwiczny (Anchor Watch)' },
    { id: 'logbook', svg: ICONS.logbook, title: 'Rejestrator REC i Logbook' },
    { id: 'mob-mayday', svg: ICONS.mayday, title: 'MOB' }
  ];

  const st = document.createElement('style');
  st.textContent = `
    #sk-sub { position:fixed; z-index:1005; display:none; flex-direction:column; gap:3px; background:#14171f; border:1px solid #2b3340; border-radius:8px; padding:3px; box-shadow:0 6px 24px rgba(0,0,0,0.8); }
    #sk-sub.open { display:flex; }
    .sk-b { position:relative; width:auto; min-width:32px; height:32px; padding:0 7px; gap:7px; border:1px solid transparent; border-radius:6px; background:#1b202b; color:#ffffff; cursor:pointer; display:flex; align-items:center; justify-content:flex-start; }
    .sk-b.active { background:#e03131; border-color:#f03e3e; color:#ffffff; }
    .sk-lbl-pop { font-size:11px; font-weight:600; color:#ffffff; white-space:nowrap; max-width:190px; overflow:hidden; opacity:1; transition:max-width 0.35s ease, opacity 0.25s ease, margin 0.35s ease; }
    #sk-sub.compact .sk-lbl-pop { max-width:0; opacity:0; margin:0; }
    #sk-sub.compact .sk-b { padding:0; justify-content:center; width:32px; }
    #sk-win { position:fixed; top:10px; bottom:44px; left:86px; z-index:1010; width:310px; max-width:calc(100vw - 94px); background:#14171f; border:1px solid #2b3340; border-radius:10px; box-shadow:0 12px 36px rgba(0,0,0,0.9); color:#ffffff; display:none; flex-direction:column; overflow:hidden; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
    #sk-win.open { display:flex; }
    #sk-win.minimized #sk-wb { display:none; }
    .sk-wh { display:flex; align-items:center; justify-content:space-between; padding:7px 10px; border-bottom:1.5px solid #e03131; background:#14171f; font-size:13px; font-weight:700; color:#ffffff; gap:6px; }
    .sk-wbtns { display:flex; gap:4px; }
    .sk-wc { width:22px; height:22px; border:1px solid #303947; border-radius:5px; background:#1c222d; color:#ffffff; font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center; line-height:1; }
    .sk-wb { flex:1 1 auto; min-height:0; padding:8px 10px; overflow-y:auto; font-size:11px; color:#ffffff; }
    .sk-lbl { font-size:10px; color:#b0b8c4; margin-bottom:2px; display:block; }
    .sk-inp, .sk-sel { width:100%; box-sizing:border-box; background:#1b202b; border:1px solid #364152; color:#ffffff; border-radius:6px; padding:0 7px; height:28px; font-size:12px; outline:none; }
    .sk-card { background:#1b202b; border:1px solid #2b3340; border-radius:7px; padding:6px 8px; margin-bottom:6px; }
    .sk-card-hdr { font-size:11px; font-weight:700; color:#ffffff; padding-bottom:4px; margin-bottom:5px; border-bottom:1.5px solid #e03131; display:flex; justify-content:space-between; align-items:center; }
    .sk-btn-pri { background:#e03131; border:1px solid #f03e3e; color:#ffffff; border-radius:6px; padding:6px 10px; font-size:11px; font-weight:700; cursor:pointer; }
    .sk-btn-sec { background:#232936; border:1px solid #384354; color:#ffffff; border-radius:6px; padding:6px 10px; font-size:11px; font-weight:600; cursor:pointer; }
    .sk-tab { background:#1b202b; border:1px solid #364152; color:#ffffff; border-radius:6px; padding:4px 8px; font-size:11px; cursor:pointer; }
    .sk-tab.active { background:#e03131; border-color:#f03e3e; font-weight:700; }
    .sk-toggles { display:flex; flex-direction:column; gap:3px; border-bottom:1px solid #2b3340; padding-bottom:4px; margin-bottom:2px; }
    .sk-tgl { justify-content:flex-start !important; width:auto !important; min-width:32px; padding:0 7px !important; gap:6px; font-size:11px; font-weight:600; }
    .sk-tgl.on { background:#1c7ed6 !important; border-color:#339af0 !important; color:#ffffff !important; }
    .sk-tgl.night-on { background:#c92a2a !important; border-color:#ff6b6b !important; color:#ffffff !important; }
    #sk-sub.compact .sk-tgl { width:32px !important; padding:0 !important; justify-content:center !important; }
    #sk-sub.compact .sk-tgl .sk-lbl-pop { max-width:0; opacity:0; margin:0; }
    body.sk-night-vision { filter: sepia(100%) hue-rotate(-50deg) saturate(450%) brightness(0.65) contrast(1.2); }
    #sk-sub .sk-b[data-mod-id="anchor-watch"].anchor-running,
    #sk-sub .sk-b[data-mod-id="anchor-watch"].anchor-running.active,
    .bottom-nav [data-module="anchor-watch"].anchor-running,
    [data-anchor-btn].anchor-running {
      background: #dc2626 !important;
      border-color: #f87171 !important;
      color: #ffffff !important;
      box-shadow: 0 0 0 1px #fca5a5, 0 0 10px rgba(220, 38, 38, 0.75) !important;
    }
  `;
  document.head.appendChild(st);

  let sharedAudioCtx = null;
  window.getSkipperAudioCtx = function () {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  };

  function boot() {
    if (document.getElementById('btn-skipper-hub')) return;
    const lewa = document.getElementById('lewa');
    const refBtn = lewa ? (Array.from(lewa.querySelectorAll('button')).find(b => (b.textContent || '').includes('⚓')) || lewa.lastElementChild) : null;
    if (!refBtn || !refBtn.parentElement) return setTimeout(boot, 300);

    const hub = document.createElement('button');
    hub.id = 'btn-skipper-hub';
    hub.type = 'button';
    hub.className = refBtn.className;
    hub.style.cssText = refBtn.style.cssText;
    hub.title = 'Narzędzia Sternika';
    hub.innerHTML = ICONS.hub;
    refBtn.insertAdjacentElement('afterend', hub);

    const sub = document.createElement('div');
    sub.id = 'sk-sub';
    document.body.appendChild(sub);

    const tglBox = document.createElement('div');
    tglBox.className = 'sk-toggles';
    tglBox.innerHTML = `
      <button type="button" class="sk-b sk-tgl" id="sk-t-osm" title="Mapa morska (OpenSeaMap)">🗺️<span class="sk-lbl-pop">Mapa morska</span></button>
      <button type="button" class="sk-b sk-tgl" id="sk-t-bhmw" title="Strefy BHMW i poligony wojskowe">⚠️<span class="sk-lbl-pop">Strefy BHMW</span></button>
      <button type="button" class="sk-b sk-tgl" id="sk-t-night" title="Tryb nocny (Night Vision)">🔴<span class="sk-lbl-pop">Tryb nocny</span></button>
    `;
    sub.appendChild(tglBox);

    const btnOsm = tglBox.querySelector('#sk-t-osm');
    const btnBhmw = tglBox.querySelector('#sk-t-bhmw');
    const btnNight = tglBox.querySelector('#sk-t-night');

    btnOsm.onclick = () => {
      const on = btnOsm.classList.toggle('on');
      const m = (window.NAWI_HOST && window.NAWI_HOST.getMap && window.NAWI_HOST.getMap()) || (typeof map !== 'undefined' ? map : null);
      if (!m || !m.isStyleLoaded()) return;

      const API_KEY = '58aebaa5-926d-4ce4-8f06-a39507448b70';
      const beforeLayer = m.getLayer('statki-postoj') ? 'statki-postoj' : undefined;

      const baseUrl = 'https://' + ['tiles', 'stadiamaps', 'com'].join('.') +
        `/tiles/alidade_smooth/{z}/{x}/{y}.png?api_key=${API_KEY}`;
      const bathyUrl = 'https://' + ['ows', 'emodnet-bathymetry', 'eu'].join('.') +
        '/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image%2Fpng&TRANSPARENT=true' +
        '&LAYERS=emodnet%3Amean_atlas_land,emodnet%3Acontours&STYLES=&CRS=EPSG%3A3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}';
      const seamarkUrl = 'https://' + ['tiles', 'openseamap', 'org'].join('.') + '/seamark/{z}/{x}/{y}.png';

      const layers = [
        { id: 'sk-enc-base-api', url: baseUrl, maxzoom: 19, opacity: 1.0 },
        { id: 'sk-bathy-api', url: bathyUrl, maxzoom: 16, opacity: 0.45 },
        { id: 'sk-osm-api', url: seamarkUrl, maxzoom: 18, opacity: 1.0 }
      ];

      layers.forEach(l => {
        if (!m.getSource(l.id)) {
          m.addSource(l.id, { type: 'raster', tiles: [l.url], tileSize: 256, maxzoom: l.maxzoom });
        }
        if (!m.getLayer(l.id + '-layer')) {
          m.addLayer({ id: l.id + '-layer', type: 'raster', source: l.id, paint: { 'raster-opacity': l.opacity } }, beforeLayer);
        }
        m.setLayoutProperty(l.id + '-layer', 'visibility', on ? 'visible' : 'none');
      });
    };

    btnBhmw.onclick = () => {
      const on = btnBhmw.classList.toggle('on');
      if (window.BALTYK_API && typeof window.BALTYK_API.setStrefy === 'function') window.BALTYK_API.setStrefy(on);
    };
    btnNight.onclick = () => {
      const on = btnNight.classList.toggle('night-on');
      document.body.classList.toggle('sk-night-vision', on);
    };

    const win = document.createElement('div');
    win.id = 'sk-win';
    win.innerHTML = '<div class="sk-wh"><span id="sk-wt" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></span><div class="sk-wbtns"><button type="button" class="sk-wc" id="sk-wmin" title="Zwiń/Rozwiń">▾</button><button type="button" class="sk-wc" id="sk-wc" title="Zamknij">&times;</button></div></div><div class="sk-wb" id="sk-wb"></div>';
    document.body.appendChild(win);

    let active = null;
    let labelsTimer = null;
    let userGpsMarker = null;

    const getMapRef = () => (window.NAWI_HOST && window.NAWI_HOST.getMap && window.NAWI_HOST.getMap()) || (typeof map !== 'undefined' ? map : null);

    const syncDrawerMinBody = () => {
      const isMin = win.classList.contains('open') && win.classList.contains('minimized');
      document.body.classList.toggle('sk-drawer-min', isMin);
    };

    const syncAnchorRunningUI = () => {
      const running = Boolean(window.__anchorWatchActive);
      document.querySelectorAll('[data-mod-id="anchor-watch"], [data-module="anchor-watch"], [data-anchor-btn]').forEach(el => {
        el.classList.toggle('anchor-running', running);
        if (running) {
          el.style.setProperty('background', '#dc2626', 'important');
          el.style.setProperty('border-color', '#f87171', 'important');
          el.style.setProperty('color', '#ffffff', 'important');
          el.style.setProperty('box-shadow', '0 0 0 1px #fca5a5, 0 0 10px rgba(220, 38, 38, 0.75)', 'important');
        } else {
          el.style.removeProperty('background');
          el.style.removeProperty('border-color');
          el.style.removeProperty('color');
          el.style.removeProperty('box-shadow');
        }
      });
    };

    const close = () => {
      const m = getMapRef();
      if (active && active.onClose) active.onClose(m);
      document.querySelectorAll('[id*="sar"]').forEach(el => {
        if (el.id !== 'sk-sub' && !el.closest('#sk-sub')) el.style.display = 'none';
      });
      active = null;
      win.classList.remove('open');
      win.classList.remove('minimized');
      document.getElementById('sk-wmin').textContent = '▾';
      syncDrawerMinBody();
      sub.querySelectorAll('.sk-b').forEach(x => x.classList.remove('active'));
      syncAnchorRunningUI();
    };

    window.closeDrawer = close;
    window.toggleMinimizeDrawer = () => {
      const min = win.classList.toggle('minimized');
      syncDrawerMinBody();
      document.getElementById('sk-wmin').textContent = min ? '▸' : '▾';
    };

    window.SKIPPER_MODULES.forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sk-b';
      b.title = m.title;
      b.dataset.modId = m.id;
      b.innerHTML = `${m.svg}<span class="sk-lbl-pop">${m.title}</span>`;
      b.onclick = () => {
        sub.classList.add('compact');
        if (active === m) return close();
        close();
        active = m;
        b.classList.add('active');
        syncAnchorRunningUI();
        document.getElementById('sk-wt').textContent = m.title;
        const body = document.getElementById('sk-wb');
        body.innerHTML = '<div style="color:#8b949e;">Ładowanie modułu...</div>';
        win.classList.add('open');
        if (m.render) m.render(body, getMapRef());
      };
      sub.appendChild(b);
    });

    document.getElementById('sk-wmin').onclick = () => window.toggleMinimizeDrawer();
    document.getElementById('sk-wc').onclick = close;

    hub.onclick = () => {
      const r = refBtn.parentElement.getBoundingClientRect();
      sub.style.left = (r.right + 6) + 'px';
      sub.style.top = (r.top + r.height / 2) + 'px';
      sub.style.transform = 'translateY(-50%)';
      const open = sub.classList.toggle('open');
      hub.classList.toggle('active', open);

      if (!open) {
        close();
        if (labelsTimer) { clearTimeout(labelsTimer); labelsTimer = null; }
        return;
      }

      syncAnchorRunningUI();
      sub.classList.remove('compact');
      if (labelsTimer) clearTimeout(labelsTimer);
      labelsTimer = setTimeout(() => sub.classList.add('compact'), 8000);

      const m = getMapRef();
      if (navigator.geolocation && m && typeof maplibregl !== 'undefined') {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords = [pos.coords.longitude, pos.coords.latitude];
            m.flyTo({ center: coords, zoom: Math.max(m.getZoom(), 13), duration: 1200 });
            if (!userGpsMarker) {
              const el = document.createElement('div');
              el.style.cssText = 'width:9px;height:9px;border-radius:50%;background:#38bdf8;border:1.5px solid #ffffff;box-shadow:0 0 8px #38bdf8;';
              userGpsMarker = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(m);
            } else {
              userGpsMarker.setLngLat(coords);
            }
          },
          () => {
            const toast = document.createElement('div');
            toast.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:1050;background:#14171f;border:1px solid #e03131;color:#fff;padding:8px 14px;border-radius:8px;font:12px sans-serif;box-shadow:0 4px 16px rgba(0,0,0,0.8);';
            toast.textContent = '⚠️ Włącz GPS w telefonie, aby wyśrodkować mapę na Twojej pozycji.';
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3500);
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      }
    };
  }
  setTimeout(boot, 450);
})();

// === MODUŁ 1: PLANER REJSU + PALIWO 1/3 + GPX + KARTA BEZPIECZEŃSTWA ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'planer-rejsu');
  if (!mod) return;

  const toRad = d => (d * Math.PI) / 180;
  const toDeg = r => (r * 180) / Math.PI;

  function calcLeg(p1, p2) {
    const R = 3440.065;
    const dLat = toRad(p2[1] - p1[1]), dLon = toRad(p2[0] - p1[0]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.sin(dLon / 2) ** 2;
    const y = Math.sin(dLon) * Math.cos(toRad(p2[1]));
    const x = Math.cos(toRad(p1[1])) * Math.sin(toRad(p2[1])) - Math.sin(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.cos(dLon);
    return { dist: 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)), brg: (toDeg(Math.atan2(y, x)) + 360) % 360 };
  }

  function waveColor(h) {
    if (h == null) return '#868e96';
    if (h < 0.5) return '#51cf66';
    if (h < 1.0) return '#fcc419';
    if (h < 1.5) return '#ff922b';
    if (h < 2.5) return '#f03e3e';
    return '#862e9c';
  }
  function windColor(kn) {
    if (kn == null || kn < 11) return '#51cf66';
    if (kn < 17) return '#fcc419';
    if (kn < 22) return '#ff922b';
    return '#f03e3e';
  }

  let wps = [], clickHandler = null, boundMap = null, simTimer = null, boatMarker = null, waveMarker = null, wpMarkers = [], forecast = null;

  function detachClick() {
    if (boundMap && clickHandler) boundMap.off('click', clickHandler);
    clickHandler = null;
    boundMap = null;
  }

  function drawFuelCircle(mapa, center, safeNm, maxNm) {
    if (!mapa || !mapa.isStyleLoaded() || !center) return;
    const ring = (nm) => {
      const pts = [];
      for (let i = 0; i <= 64; i++) {
        const a = toRad((i / 64) * 360);
        pts.push([center[0] + (nm * Math.sin(a)) / (60 * Math.cos(toRad(center[1]))), center[1] + (nm * Math.cos(a)) / 60]);
      }
      return pts;
    };
    const fc = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { k: 's' }, geometry: { type: 'LineString', coordinates: ring(safeNm) } },
        { type: 'Feature', properties: { k: 'm' }, geometry: { type: 'LineString', coordinates: ring(maxNm) } }
      ]
    };
    if (mapa.getSource('sk-fuel-src')) mapa.getSource('sk-fuel-src').setData(fc);
    else {
      mapa.addSource('sk-fuel-src', { type: 'geojson', data: fc });
      mapa.addLayer({ id: 'sk-fuel-safe', type: 'line', source: 'sk-fuel-src', filter: ['==', 'k', 's'], paint: { 'line-color': '#51cf66', 'line-width': 1.8, 'line-dasharray': [3, 2] } });
      mapa.addLayer({ id: 'sk-fuel-max', type: 'line', source: 'sk-fuel-src', filter: ['==', 'k', 'm'], paint: { 'line-color': '#ff922b', 'line-width': 1.2, 'line-dasharray': [1, 2] } });
    }
  }

  function clearMap(mapa) {
    if (simTimer) { clearInterval(simTimer); simTimer = null; }
    [boatMarker, waveMarker].forEach(m => { if (m) m.remove(); });
    boatMarker = waveMarker = null;
    wpMarkers.forEach(m => m.remove());
    wpMarkers = [];
    if (!mapa) return;
    ['sk-route-line', 'sk-fuel-safe', 'sk-fuel-max'].forEach(l => { if (mapa.getLayer(l)) mapa.removeLayer(l); });
    ['sk-route-src', 'sk-fuel-src'].forEach(s => { if (mapa.getSource(s)) mapa.removeSource(s); });
  }

  function drawRoute(mapa) {
    if (!mapa || !mapa.isStyleLoaded()) return;
    wpMarkers.forEach(m => m.remove());
    wpMarkers = wps.map((pt, i) => {
      const el = document.createElement('div');
      el.style.cssText = 'background:#e03131;color:#fff;border:1px solid #fff;border-radius:50%;width:18px;height:18px;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;';
      el.textContent = String(i + 1);
      return new maplibregl.Marker({ element: el }).setLngLat(pt).addTo(mapa);
    });
    const geo = { type: 'Feature', geometry: { type: 'LineString', coordinates: wps } };
    if (mapa.getSource('sk-route-src')) mapa.getSource('sk-route-src').setData(geo);
    else {
      mapa.addSource('sk-route-src', { type: 'geojson', data: geo });
      mapa.addLayer({ id: 'sk-route-line', type: 'line', source: 'sk-route-src', paint: { 'line-color': '#e03131', 'line-width': 2.5, 'line-dasharray': [2, 1] } });
    }
  }

  function exportRouteGPX(points) {
    if (points.length < 2) return;
    const nowIso = new Date().toISOString();
    const wptsXml = points.map((p, i) => `  <wpt lat="${p[1].toFixed(6)}" lon="${p[0].toFixed(6)}"><name>WP${i + 1}</name></wpt>`).join('\n');
    const rteptsXml = points.map((p, i) => `    <rtept lat="${p[1].toFixed(6)}" lon="${p[0].toFixed(6)}"><name>WP${i + 1}</name></rtept>`).join('\n');
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="NawiPlaner" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><time>${nowIso}</time></metadata>\n${wptsXml}\n  <rte><name>Trasa_${nowIso.slice(0, 10)}</name>\n${rteptsXml}\n  </rte>\n</gpx>`;
    const blob = new Blob([gpx], { type: 'application/gpx+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `trasa_${nowIso.slice(0, 10)}.gpx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 300);
  }

  mod.onClose = (mapa) => {
    detachClick();
    if (!window.__orcaActiveRoute) clearMap(mapa);
  };

  mod.render = (box, mapa) => {
    detachClick();
    const now = new Date();
    const defTime = `${String(now.getHours()).padStart(2, '0')}:00`;
    const savedBoat = localStorage.getItem('sk_fp_boat') || '';
    const savedCrew = localStorage.getItem('sk_fp_crew') || '2';
    const savedTel = localStorage.getItem('sk_fp_tel') || '';

    box.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px;margin-bottom:6px;">
        <div style="min-width:0;"><span class="sk-lbl">Start</span><input id="rp-time" type="time" value="${defTime}" class="sk-inp" style="padding:0 4px;font-size:11px;"></div>
        <div style="min-width:0;"><span class="sk-lbl">Prędk.(kt)</span><input id="rp-spd" type="number" min="1" max="50" value="12" class="sk-inp" style="padding:0 5px;"></div>
        <div style="min-width:0;"><span class="sk-lbl">Paliwo(L)</span><input id="rp-fuel-lit" type="number" min="1" max="5000" value="60" class="sk-inp" style="padding:0 5px;"></div>
        <div style="min-width:0;"><span class="sk-lbl">Spal.(L/h)</span><input id="rp-fuel-burn" type="number" min="0.5" max="500" step="0.5" value="12" class="sk-inp" style="padding:0 5px;"></div>
      </div>
      <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;">
        <button id="rp-calc" class="sk-btn-pri" style="flex:1;">Oblicz trasę</button>
        <button id="rp-gpx" class="sk-btn-sec" title="Pobierz plik GPX">📥 GPX</button>
        <button id="rp-fp-tgl" class="sk-btn-sec" title="Karta Bezpieczeństwa">📋 Float Plan</button>
        <button id="rp-nav" class="sk-btn-pri" style="padding:6px 8px;white-space:nowrap;" title="Nawiguj po trasie">🧭 Nawiguj</button>
        <button id="rp-clr" class="sk-btn-sec" title="Wyczyść">✕</button>
      </div>
      <div id="rp-fp-box" style="display:none;" class="sk-card">
        <div class="sk-card-hdr"><span>📋 Karta Bezpieczeństwa (Float Plan)</span><span style="font-size:9px;color:#51cf66;">SMS</span></div>
        <div style="display:grid;grid-template-columns:1.5fr 0.7fr;gap:4px;margin-bottom:4px;">
          <div><span class="sk-lbl">Jednostka</span><input id="fp-boat" class="sk-inp" value="${savedBoat}"></div>
          <div><span class="sk-lbl">Osób</span><input id="fp-crew" type="number" min="1" max="30" class="sk-inp" value="${savedCrew}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:6px;">
          <div><span class="sk-lbl">Cel</span><input id="fp-dest" class="sk-inp" placeholder="np. Hel"></div>
          <div><span class="sk-lbl">Tel. ląd</span><input id="fp-tel" type="tel" class="sk-inp" value="${savedTel}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          <button id="fp-sms" class="sk-btn-sec" style="padding:5px 4px;font-size:10px;">💬 SMS</button>
          <button id="fp-cpy" class="sk-btn-sec" style="padding:5px 4px;font-size:10px;">📄 Kopiuj</button>
        </div>
        <div id="fp-msg-info" style="font-size:9px;color:#51cf66;margin-top:4px;display:none;"></div>
      </div>
      <div id="rp-fuel-box"></div>
      <div id="rp-alerts"></div>
      <div id="rp-sim-box" style="display:none;" class="sk-card">
        <div class="sk-card-hdr">
          <span id="rp-sim-clock">Symulacja 00:00</span>
          <button id="rp-play" class="sk-btn-pri" style="padding:2px 8px;font-size:10px;">▶ Odtwórz</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px;">
          <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:4px 6px;">
            <div style="font-size:9px;color:#b0b8c4;">Wiatr / porywy</div>
            <div id="rp-stat-wind" style="font-weight:700;font-size:12px;">–</div>
            <div id="rp-stat-wdir" style="font-size:9px;color:#b0b8c4;">–</div>
          </div>
          <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:4px 6px;">
            <div style="font-size:9px;color:#b0b8c4;">Fala / okres</div>
            <div id="rp-stat-wave" style="font-weight:700;font-size:12px;">–</div>
            <div id="rp-stat-fdir" style="font-size:9px;color:#b0b8c4;">–</div>
          </div>
        </div>
        <input id="rp-slider" type="range" min="0" max="100" value="0" style="width:100%;accent-color:#e03131;margin:0;">
      </div>
      <div id="rp-legs"></div>
    `;

    const fuelBox = box.querySelector('#rp-fuel-box'), alertsEl = box.querySelector('#rp-alerts'),
      simBox = box.querySelector('#rp-sim-box'), slider = box.querySelector('#rp-slider'),
      playBtn = box.querySelector('#rp-play'), legsEl = box.querySelector('#rp-legs'),
      fpBox = box.querySelector('#rp-fp-box');

    function getRouteStats() {
      const spd = Math.max(1, parseFloat(box.querySelector('#rp-spd').value) || 12);
      const [hh, mm] = (box.querySelector('#rp-time').value || '12:00').split(':').map(Number);
      const start = new Date(); start.setHours(hh, mm, 0, 0);
      let totalDist = 0, legs = [];
      for (let i = 0; i < wps.length - 1; i++) {
        const { dist, brg } = calcLeg(wps[i], wps[i + 1]);
        totalDist += dist;
        legs.push({ from: i + 1, to: i + 2, dist, brg, eta: new Date(start.getTime() + (totalDist / spd) * 3600000) });
      }
      return { spd, start, end: new Date(start.getTime() + (totalDist / spd) * 3600000), totalDist, legs };
    }

    function updateFuel(totalDist, spd) {
      const lit = Math.max(0, parseFloat(box.querySelector('#rp-fuel-lit').value) || 0);
      const burn = Math.max(0.1, parseFloat(box.querySelector('#rp-fuel-burn').value) || 12);
      const safeNm = (lit / 3 / burn) * spd, maxNm = ((lit * 2) / 3 / burn) * spd;
      const needed = (totalDist / spd) * burn, left = lit - needed;
      if (wps.length > 0) drawFuelCircle(mapa, wps[0], safeNm, maxNm);
      if (wps.length < 2) { fuelBox.innerHTML = ''; return; }
      let col = '#51cf66', msg = 'Paliwo OK (reguła 1/3 zachowana)';
      if (left < 0) { col = '#f03e3e'; msg = 'ALARM: Braknie paliwa na trasę!'; }
      else if (left < lit / 3) { col = '#ff922b'; msg = 'UWAGA: Naruszasz rezerwę 1/3!'; }
      fuelBox.innerHTML = `<div class="sk-card" style="padding:5px 8px;"><div style="display:flex;justify-content:space-between;font-weight:700;color:${col};"><span>Zużycie: ${needed.toFixed(1)}/${lit} L</span><span>Zostaje: ${left.toFixed(1)} L</span></div><div style="font-size:10px;color:#ffffff;">${msg} (zasięg 1/3: ${safeNm.toFixed(1)} NM)</div></div>`;
    }

    function renderLegs() {
      const { spd, totalDist, legs, end } = getRouteStats();
      updateFuel(totalDist, spd);
      if (wps.length < 2) {
        legsEl.innerHTML = `<div class="sk-card" style="color:#b0b8c4;">Klikaj punkty trasy na mapie (wybrano: ${wps.length}).</div>`;
        return;
      }
      const fmtT = d => d.toTimeString().slice(0, 5);
      legsEl.innerHTML = `<div class="sk-card"><div class="sk-card-hdr"><span>Trasa: ${totalDist.toFixed(1)} NM</span><span>ETA: ${fmtT(end)}</span></div>${legs.map(l => `<div style="font-size:10px;padding:2px 0;display:flex;justify-content:space-between;border-bottom:1px solid #242b38;"><span>WP${l.from}→WP${l.to} (${Math.round(l.brg)}°)</span><span>${l.dist.toFixed(1)} NM · ${fmtT(l.eta)}</span></div>`).join('')}</div>`;
    }

    function posAndCourseAt(ratio, totalDist, legs) {
      const target = ratio * totalDist;
      let acc = 0;
      for (let i = 0; i < legs.length; i++) {
        const d = legs[i].dist;
        if (acc + d >= target || i === legs.length - 1) {
          const f = d > 0 ? Math.min(1, (target - acc) / d) : 0;
          return { pos: [wps[i][0] + (wps[i + 1][0] - wps[i][0]) * f, wps[i][1] + (wps[i + 1][1] - wps[i][1]) * f], course: legs[i].brg };
        }
        acc += d;
      }
      return { pos: wps[0], course: 0 };
    }

    function updateSim(pct) {
      if (!mapa || wps.length < 2) return;
      const { start, end, totalDist, legs } = getRouteStats();
      const { pos, course } = posAndCourseAt(pct / 100, totalDist, legs);
      const curTime = new Date(start.getTime() + (pct / 100) * (end - start));
      const hrIdx = Math.min(47, curTime.getHours() + (curTime.getDate() !== start.getDate() ? 24 : 0));
      const ws = forecast?.w?.hourly?.wind_speed_10m?.[hrIdx] || 0;
      const wg = forecast?.w?.hourly?.wind_gusts_10m?.[hrIdx] || 0;
      const wdir = forecast?.w?.hourly?.wind_direction_10m?.[hrIdx] || 0;
      const wh = forecast?.m?.hourly?.wave_height?.[hrIdx];
      const wp = forecast?.m?.hourly?.wave_period?.[hrIdx];
      const fdir = forecast?.m?.hourly?.wave_direction?.[hrIdx] || 0;
      const wCol = windColor(ws), fCol = waveColor(wh);
      box.querySelector('#rp-sim-clock').textContent = `${curTime.toTimeString().slice(0, 5)} · ${((pct / 100) * totalDist).toFixed(1)} NM`;
      box.querySelector('#rp-stat-wind').style.color = wCol;
      box.querySelector('#rp-stat-wind').textContent = `${Math.round(ws)} / ${Math.round(wg)} kt`;
      box.querySelector('#rp-stat-wdir').textContent = `Wiatr z ${Math.round(wdir)}°`;
      box.querySelector('#rp-stat-wave').style.color = fCol;
      box.querySelector('#rp-stat-wave').textContent = wh != null ? `${wh.toFixed(1)} m · ${wp ? wp.toFixed(1) + 's' : ''}` : '–';
      box.querySelector('#rp-stat-fdir').textContent = wh != null ? `Fala z ${Math.round(fdir)}°` : 'Brak danych fali';
      if (!boatMarker) {
        const el = document.createElement('div');
        boatMarker = new maplibregl.Marker({ element: el }).setLngLat(pos).addTo(mapa);
      } else boatMarker.setLngLat(pos);
      boatMarker.getElement().innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" style="transform:rotate(${course}deg);display:block;"><path d="M12 2L20 21L12 16.5L4 21Z" fill="#e03131" stroke="#ffffff" stroke-width="1.3"/></svg>`;
      if (!waveMarker) {
        const wel = document.createElement('div');
        waveMarker = new maplibregl.Marker({ element: wel, offset: [28, -18] }).setLngLat(pos).addTo(mapa);
      } else waveMarker.setLngLat(pos);
      waveMarker.getElement().innerHTML = `<div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:2px 5px;font-size:10px;font-weight:700;"><div style="color:${wCol};">↑ ${Math.round(ws)}kt</div>${wh != null ? `<div style="color:${fCol};">↑ ${wh.toFixed(1)}m</div>` : ''}</div>`;
    }

    if (mapa) {
      boundMap = mapa;
      clickHandler = (e) => { wps.push([e.lngLat.lng, e.lngLat.lat]); drawRoute(mapa); renderLegs(); };
      mapa.on('click', clickHandler);
      if (wps.length) drawRoute(mapa);
    }

    function buildFloatPlanText() {
      const boat = box.querySelector('#fp-boat').value.trim() || 'Jednostka rekreacyjna';
      const crew = box.querySelector('#fp-crew').value || '1';
      const dest = box.querySelector('#fp-dest').value.trim() || 'Zatoka Gdańska';
      const tel = box.querySelector('#fp-tel').value.trim();
      try { localStorage.setItem('sk_fp_boat', boat); localStorage.setItem('sk_fp_crew', crew); localStorage.setItem('sk_fp_tel', tel); } catch (_) {}
      const { start, end, totalDist } = getRouteStats();
      const fmtT = d => d.toTimeString().slice(0, 5);
      return `KARTA BEZPIECZEŃSTWA: ${boat}, załoga ${crew}, wyjście ${fmtT(start)}, ETA ${fmtT(end)}, cel ${dest} (${totalDist.toFixed(1)} NM). SAR: +48 58 620 55 51 / 984.`;
    }

    box.querySelector('#rp-fp-tgl').onclick = () => { fpBox.style.display = fpBox.style.display === 'none' ? 'block' : 'none'; };
    box.querySelector('#fp-sms').onclick = () => {
      const tel = box.querySelector('#fp-tel').value.trim().replace(/\s+/g, '');
      window.location.href = `sms:${tel}?body=${encodeURIComponent(buildFloatPlanText())}`;
    };
    box.querySelector('#fp-cpy').onclick = () => {
      navigator.clipboard?.writeText(buildFloatPlanText()).catch(() => {});
      const info = box.querySelector('#fp-msg-info');
      info.style.display = 'block';
      info.textContent = '✅ Skopiowano!';
      setTimeout(() => { info.style.display = 'none'; }, 2500);
    };
    box.querySelector('#rp-gpx').onclick = () => {
      if (wps.length < 2) { alertsEl.innerHTML = `<div class="sk-card" style="color:#ff922b;">⚠️ Kliknij min. 2 punkty.</div>`; return; }
      exportRouteGPX(wps);
    };
    box.querySelector('#rp-nav').onclick = () => {
      if (wps.length < 2) { alertsEl.innerHTML = `<div class="sk-card" style="color:#ff922b;">⚠️ Wyznacz min. 2 punkty.</div>`; return; }
      const stats = getRouteStats();
      const prev = window.__orcaActiveRoute || {};
      const routeData = {
        ...prev, wps: wps.map(p => [p[0], p[1]]), legs: stats.legs, totalDist: stats.totalDist, spd: stats.spd,
        forecast: forecast || prev.forecast || null, sunsetIso: forecast?.w?.daily?.sunset?.[0] || prev.sunsetIso || null,
        activeLegIdx: 0, name: `Trasa ${new Date().toISOString().slice(0, 10)}`
      };
      window.__orcaActiveRoute = routeData;
      if (typeof window.startNavigationWithRec === 'function') window.startNavigationWithRec(routeData);
    };
    ['#rp-spd', '#rp-fuel-lit', '#rp-fuel-burn', '#rp-time'].forEach(sel => box.querySelector(sel).addEventListener('input', renderLegs));

    box.querySelector('#rp-calc').onclick = async () => {
      if (wps.length < 2) return;
      renderLegs();
      const mid = wps[Math.floor(wps.length / 2)];
      alertsEl.innerHTML = `<div class="sk-card" style="color:#b0b8c4;">Pobieranie prognozy...</div>`;
      try {
        const u1 = 'https://' + ['api', 'open-meteo', 'com'].join('.') + '/v1/forecast';
        const u2 = 'https://' + ['marine-api', 'open-meteo', 'com'].join('.') + '/v1/marine';
        const q = `?latitude=${mid[1].toFixed(4)}&longitude=${mid[0].toFixed(4)}&timezone=auto&forecast_days=2`;
        const [wRes, mRes] = await Promise.all([
          fetch(u1 + q + '&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m&daily=sunset&wind_speed_unit=kn').then(r => r.json()),
          fetch(u2 + q + '&hourly=wave_height,wave_direction,wave_period').then(r => r.json())
        ]);
        forecast = { w: wRes, m: mRes };
        const sunsetIso = forecast?.w?.daily?.sunset?.[0] || null;
        if (sunsetIso) {
          const { end } = getRouteStats();
          const sunset = new Date(sunsetIso);
          alertsEl.innerHTML = end > sunset
            ? `<div class="sk-card" style="color:#fca5a5;border-color:#e03131;">⚠️ Zachód o <b>${sunset.toTimeString().slice(0, 5)}</b> — powrót po zmroku!</div>`
            : `<div class="sk-card" style="color:#86efac;border-color:#51cf66;">☀️ Powrót przed zachodem (${sunset.toTimeString().slice(0, 5)}).</div>`;
        } else alertsEl.innerHTML = '';
        simBox.style.display = 'block'; slider.value = 0; updateSim(0);
      } catch (err) {
        alertsEl.innerHTML = `<div class="sk-card" style="color:#f03e3e;">Błąd: ${err.message}</div>`;
      }
    };

    slider.oninput = () => updateSim(parseInt(slider.value, 10));
    playBtn.onclick = () => {
      if (simTimer) { clearInterval(simTimer); simTimer = null; playBtn.textContent = '▶ Odtwórz'; return; }
      playBtn.textContent = '⏸ Pauza';
      simTimer = setInterval(() => {
        let v = parseInt(slider.value, 10) + 2;
        if (v > 100) { v = 0; clearInterval(simTimer); simTimer = null; playBtn.textContent = '▶ Odtwórz'; }
        slider.value = v; updateSim(v);
      }, 150);
    };
    box.querySelector('#rp-clr').onclick = () => {
      wps = []; forecast = null; fuelBox.innerHTML = ''; alertsEl.innerHTML = ''; simBox.style.display = 'none';
      clearMap(mapa);
      if (typeof window.clearActiveRouteOnMap === 'function') window.clearActiveRouteOnMap();
      renderLegs();
    };

    if (window.__orcaActiveRoute && Array.isArray(window.__orcaActiveRoute.wps) && window.__orcaActiveRoute.wps.length >= 2) {
      wps = window.__orcaActiveRoute.wps.map(p => [p[0], p[1]]);
      forecast = window.__orcaActiveRoute.forecast || null;
      if (mapa) drawRoute(mapa);
      renderLegs();
      if (forecast) { simBox.style.display = 'block'; updateSim(0); }
    } else renderLegs();
  };
})();

// === MODUŁ 2: OKNO POGODOWE 48H + HIPOTERMIA ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'okno-pogodowe');
  if (!mod) return;

  function waveColor(h) {
    if (h == null) return '#868e96';
    if (h < 0.5) return '#51cf66';
    if (h < 1.0) return '#fcc419';
    if (h < 1.5) return '#ff922b';
    if (h < 2.5) return '#f03e3e';
    return '#862e9c';
  }
  function windColor(kn) {
    if (kn == null || kn < 11) return '#51cf66';
    if (kn < 17) return '#fcc419';
    if (kn < 22) return '#ff922b';
    return '#f03e3e';
  }
  function hypothermiaInfo(tempC) {
    if (tempC == null) return { col: '#868e96', unc: '–', surv: '–' };
    if (tempC <= 2) return { col: '#f03e3e', unc: '< 15 min', surv: '15–45 min' };
    if (tempC <= 5) return { col: '#f03e3e', unc: '15–30 min', surv: '30–90 min' };
    if (tempC <= 10) return { col: '#ff922b', unc: '30–60 min', surv: '1–3 godz.' };
    if (tempC <= 15) return { col: '#fcc419', unc: '1–2 godz.', surv: '1–6 godz.' };
    return { col: '#51cf66', unc: '> 2 godz.', surv: '> 3 godz.' };
  }

  let ptMarker = null, clickHandler = null, boundMap = null;
  function detachClick() {
    if (boundMap && clickHandler) boundMap.off('click', clickHandler);
    clickHandler = null; boundMap = null;
  }

  mod.onClose = () => { detachClick(); if (ptMarker) { ptMarker.remove(); ptMarker = null; } };
  mod.render = (box, mapa) => {
    detachClick();
    const c = mapa ? mapa.getCenter() : { lat: 54.55, lng: 18.65 };
    let target = [c.lng, c.lat], data = null;
    box.innerHTML = `<div id="ow-body"><div class="sk-card" style="color:#b0b8c4;">Pobieranie prognozy morskiej 48h...</div></div>`;
    const bodyEl = box.querySelector('#ow-body');

    async function loadData() {
      try {
        const u1 = 'https://' + ['api', 'open-meteo', 'com'].join('.') + '/v1/forecast';
        const u2 = 'https://' + ['marine-api', 'open-meteo', 'com'].join('.') + '/v1/marine';
        const q = `?latitude=${target[1].toFixed(4)}&longitude=${target[0].toFixed(4)}&timezone=auto&forecast_days=2`;
        const [wRes, mRes] = await Promise.all([
          fetch(u
