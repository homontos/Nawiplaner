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

  window.__pendingOpenModule = null;
  if (!window.openModule) {
    window.openModule = function (modId, title) {
      window.__pendingOpenModule = { modId, title };
    };
  }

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

    window.openModule = function (modId, title) {
      if (typeof window.toggleSidebar === 'function') window.toggleSidebar(false);
      const targetId = modId === 'sar-drift' ? 'mob-mayday' : modId;
      const list = Array.isArray(window.SKIPPER_MODULES) ? window.SKIPPER_MODULES : [];
      const m = list.find(item => item.id === targetId) || list[0];
      if (!m) return;
      close();
      active = m;
      syncAnchorRunningUI();
      const activeBtn = sub.querySelector(`.sk-b[data-mod-id="${m.id}"]`);
      if (activeBtn) activeBtn.classList.add('active');
      document.getElementById('sk-wt').textContent = title || m.title || modId;
      const body = document.getElementById('sk-wb');
      body.innerHTML = '<div style="color:#8b949e;">Ładowanie modułu...</div>';
      win.classList.remove('minimized');
      document.getElementById('sk-wmin').textContent = '▾';
      win.classList.add('open');
      syncDrawerMinBody();
      if (m.render) m.render(body, getMapRef());
    };

    window.openInstruments = function (opts) {
      window.openModule('logbook', (opts && opts.navMode) ? 'Nawigacja i Logbook' : 'Rejestrator REC i Logbook');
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

    if (window.__pendingOpenModule) {
      const p = window.__pendingOpenModule;
      window.__pendingOpenModule = null;
      window.openModule(p.modId, p.title);
    }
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
          fetch(u1 + q + '&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m&wind_speed_unit=kn').then(r => r.json()),
          fetch(u2 + q + '&hourly=wave_height,wave_period,sea_surface_temperature').then(r => r.json())
        ]);
        data = { w: wRes, m: mRes };
        const nowH = new Date().getHours();
        bodyEl.innerHTML = `
          <div class="sk-card">
            <div class="sk-card-hdr"><span id="ow-h-lbl">Teraz</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;text-align:center;">
              <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;"><div style="font-size:9px;color:#b0b8c4;">Wiatr/porywy</div><div id="ow-w" style="font-weight:700;font-size:11px;">–</div></div>
              <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;"><div style="font-size:9px;color:#b0b8c4;">Fala/okres</div><div id="ow-f" style="font-weight:700;font-size:11px;">–</div></div>
              <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;"><div style="font-size:9px;color:#b0b8c4;">Pow./Woda</div><div id="ow-t" style="font-weight:700;font-size:11px;">–</div></div>
            </div>
            <input id="ow-sl" type="range" min="${nowH}" max="47" value="${nowH}" style="width:100%;accent-color:#e03131;margin:6px 0 0 0;">
          </div>
          <div class="sk-card" id="ow-hypo"></div>
        `;
        const sl = bodyEl.querySelector('#ow-sl');
        const upd = (idx) => {
          const tStr = data.w?.hourly?.time?.[idx] || '';
          bodyEl.querySelector('#ow-h-lbl').textContent = `${idx >= 24 ? 'Jutro' : 'Dziś'} ${tStr.slice(11, 16)}`;
          const ws = data.w?.hourly?.wind_speed_10m?.[idx] ?? 0, wg = data.w?.hourly?.wind_gusts_10m?.[idx] ?? 0;
          const wh = data.m?.hourly?.wave_height?.[idx], wp = data.m?.hourly?.wave_period?.[idx];
          const ta = data.w?.hourly?.temperature_2m?.[idx], tw = data.m?.hourly?.sea_surface_temperature?.[idx];
          const wEl = bodyEl.querySelector('#ow-w'); wEl.style.color = windColor(ws); wEl.textContent = `${Math.round(ws)}/${Math.round(wg)}kt`;
          const fEl = bodyEl.querySelector('#ow-f'); fEl.style.color = waveColor(wh); fEl.textContent = wh != null ? `${wh.toFixed(1)}m · ${wp ? wp.toFixed(1) + 's' : ''}` : '–';
          bodyEl.querySelector('#ow-t').textContent = `${ta != null ? ta.toFixed(0) + '°' : '–'} / ${tw != null ? tw.toFixed(1) + '°' : '–'}`;
          const hp = hypothermiaInfo(tw);
          bodyEl.querySelector('#ow-hypo').innerHTML = `<div class="sk-card-hdr" style="margin-bottom:2px;"><span>Hipotermia (woda ${tw != null ? tw.toFixed(1) + '°C' : '–'})</span><span style="color:${hp.col};">${hp.unc}</span></div><div style="font-size:10px;">Przeżycie: <b>${hp.surv}</b></div>`;
        };
        sl.oninput = () => upd(parseInt(sl.value, 10));
        upd(nowH);
      } catch (err) {
        bodyEl.innerHTML = `<div class="sk-card" style="color:#f03e3e;">Błąd: ${err.message}</div>`;
      }
    }

    if (mapa) {
      boundMap = mapa;
      clickHandler = (e) => {
        target = [e.lngLat.lng, e.lngLat.lat];
        if (!ptMarker) {
          const el = document.createElement('div');
          el.style.cssText = 'width:14px;height:14px;border-radius:50%;background:#e03131;border:2px solid #fff;';
          ptMarker = new maplibregl.Marker({ element: el }).setLngLat(target).addTo(mapa);
        } else ptMarker.setLngLat(target);
        loadData();
      };
      mapa.on('click', clickHandler);
    }
    loadData();
  };
})();

// === MODUŁ 3: PORTY WYBRZEŻA PL ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'porty-pl');
  if (!mod) return;
  const PORTS = [
    { n: 'Tolkmicko / Frombork', lat: 54.3245, lon: 19.5245, d: '1,8–2,4 m', vhf: 'CH 71', tel: '+48552316152', warn: 'Małe głębokości w podejściu.' },
    { n: 'Krynica Morska', lat: 54.3745, lon: 19.4465, d: '2,0–2,5 m', vhf: 'CH 71', tel: '+48552476088', warn: 'Płycizny i sieci poza torami.' },
    { n: 'Hel', lat: 54.6025, lon: 18.7985, d: '3,5–5,0 m', vhf: 'CH 10', tel: '+48586750616', warn: 'Silne prądy wzdłuż cypla.' },
    { n: 'Gdańsk', lat: 54.3685, lon: 18.7765, d: '3,0–4,5 m', vhf: 'CH 14', tel: '+48583430510', warn: 'Ruch statków w Martwej Wiśle.' },
    { n: 'Gdynia', lat: 54.5178, lon: 18.5495, d: '3,5–4,5 m', vhf: 'CH 12', tel: '+48586205001', warn: 'Zgłoszenie do VTS przy torze podejściowym.' },
    { n: 'Władysławowo', lat: 54.7965, lon: 18.4215, d: '4,0–5,5 m', vhf: 'CH 10', tel: '+48586740526', warn: 'Przy N–NE > 6 Bft fala w główkach.' },
    { n: 'Łeba', lat: 54.7668, lon: 17.5528, d: '2,5–3,5 m', vhf: 'CH 12', tel: '+48598661524', warn: 'Przy W–NW > 5–6 Bft przybój na rewie.' },
    { n: 'Ustka', lat: 54.5882, lon: 16.8545, d: '3,5–4,5 m', vhf: 'CH 12', tel: '+48598144430', warn: 'Obok poligon wojskowy.' },
    { n: 'Kołobrzeg', lat: 54.1865, lon: 15.5515, d: '3,5–4,5 m', vhf: 'CH 12', tel: '+48943522703', warn: 'Przy N–NW > 7 Bft przybój przed główkami.' },
    { n: 'Świnoujście', lat: 53.9185, lon: 14.2655, d: '3,5–4,5 m', vhf: 'CH 12', tel: '+48913214917', warn: 'Duży ruch promów, nasłuch VTS.' }
  ];
  let portMarker = null;
  mod.onClose = () => { if (portMarker) { portMarker.remove(); portMarker = null; } };
  mod.render = (box, mapa) => {
    const defIdx = Math.max(0, PORTS.findIndex(p => p.n === 'Gdynia'));
    box.innerHTML = `<select id="pt-sel" class="sk-sel" style="margin-bottom:6px;">${PORTS.map((p, i) => `<option value="${i}" ${i === defIdx ? 'selected' : ''}>${p.n}</option>`).join('')}</select><div id="pt-card"></div>`;
    const sel = box.querySelector('#pt-sel'), card = box.querySelector('#pt-card');
    const show = (i) => {
      const p = PORTS[i];
      if (mapa) {
        mapa.flyTo({ center: [p.lon, p.lat], zoom: 13 });
        if (portMarker) portMarker.remove();
        const el = document.createElement('div');
        el.style.cssText = 'background:#14171f;border:2px solid #e03131;color:#fff;border-radius:8px;padding:3px 7px;font-size:10px;font-weight:700;';
        el.textContent = '⚓ ' + p.n;
        portMarker = new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(mapa);
      }
      card.innerHTML = `<div class="sk-card"><div class="sk-card-hdr"><span>${p.n}</span><span>${p.d}</span></div><div style="font-size:10px;margin-bottom:4px;">📻 ${p.vhf} · <a href="tel:${p.tel}" style="color:#51cf66;">${p.tel}</a></div><div style="font-size:10px;color:#fca5a5;">⚠️ ${p.warn}</div></div>`;
    };
    sel.onchange = () => show(parseInt(sel.value, 10));
    show(defIdx);
  };
})();

// === MODUŁ 4: COLREG / IALA / DŹWIĘKI / BEAUFORT ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'colreg-lights');
  if (!mod) return;
  const C = { w: '#ffffff', r: '#ef4444', g: '#22c55e', y: '#eab308', b: '#3b82f6' };
  const LIGHTS = [
    { cols: ['w', 'r', 'g'], n: 'Statek mechaniczny < 50 m', badge: 'Manewr obustronny', bcol: '#ff922b', d: 'Białe masztowe + burtowe.', pts: [[50, 24, 'w'], [28, 70, 'r'], [72, 70, 'g']] },
    { cols: ['r', 'g'], n: 'Jacht żaglowy', badge: 'Ma pierwszeństwo', bcol: '#51cf66', d: 'Tylko burtowe (lub czerwone nad zielonym na topie).', pts: [[30, 55, 'r'], [70, 55, 'g']] },
    { cols: ['r', 'r'], n: 'Bez możliwości manewrowania (NUC)', badge: 'Absolutne pierwszeństwo', bcol: '#f03e3e', d: 'Dwa czerwone w pionie.', pts: [[50, 30, 'r'], [50, 70, 'r']] },
    { cols: ['r', 'w', 'r'], n: 'Ograniczony zdolnością manewrową (RAM)', badge: 'Ma pierwszeństwo', bcol: '#f03e3e', d: 'Czerwone–Białe–Czerwone.', pts: [[50, 20, 'r'], [50, 50, 'w'], [50, 80, 'r']] },
    { cols: ['b'], n: 'Jednostka służb (SAR / SG / Policja)', badge: 'Ustąp z drogi', bcol: '#3b82f6', d: 'Niebieskie błyskowe.', pts: [[50, 50, 'b']] }
  ];
  function playTone(pat) {
    const actx = window.getSkipperAudioCtx && window.getSkipperAudioCtx();
    if (!actx) return;
    let t = actx.currentTime + 0.05;
    pat.forEach(p => {
      const d = p === 'L' ? 1.15 : 0.35;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sawtooth'; o.frequency.value = 145;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + d + 0.02);
      t += d + 0.32;
    });
  }
  mod.render = (box) => {
    let selCols = [];
    box.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:8px;"><button class="sk-tab active" data-m="lights">💡 Światła</button><button class="sk-tab" data-m="sound">🔊 Mgła</button></div><div id="cg-view"></div>`;
    const viewEl = box.querySelector('#cg-view');
    const drawLights = () => {
      const btns = [['w', 'Białe', C.w], ['r', 'Czerwone', C.r], ['g', 'Zielone', C.g], ['y', 'Żółte', C.y], ['b', 'Niebieskie', C.b]];
      const list = selCols.length ? LIGHTS.filter(it => selCols.every(c => it.cols.includes(c))) : LIGHTS;
      viewEl.innerHTML = `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;">${btns.map(([k, l, h]) => `<button class="cg-cbtn" data-c="${k}" style="padding:3px 7px;border-radius:12px;border:1px solid ${selCols.includes(k) ? '#e03131' : '#364152'};background:#1b202b;color:#fff;font-size:10px;cursor:pointer;"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${h};margin-right:4px;"></span>${l}</button>`).join('')}</div>` +
        list.map(it => `<div class="sk-card" style="display:flex;gap:8px;align-items:center;"><div style="position:relative;width:40px;height:40px;background:#0d1017;border-radius:6px;flex-shrink:0;">${it.pts.map(([x, y, col]) => `<span style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);width:7px;height:7px;border-radius:50%;background:${C[col]};"></span>`).join('')}</div><div><b>${it.n}</b><div style="font-size:10px;color:#b0b8c4;">${it.d}</div></div></div>`).join('');
      viewEl.querySelectorAll('.cg-cbtn').forEach(b => b.onclick = () => {
        const k = b.dataset.c;
        selCols = selCols.includes(k) ? selCols.filter(x => x !== k) : [...selCols, k];
        drawLights();
      });
    };
    const drawSound = () => {
      const snds = [['— (co 2 min)', ['L'], 'Statek mechaniczny w drodze'], ['— —', ['L', 'L'], 'Zatrzymany'], ['— • •', ['L', 'S', 'S'], 'Żaglowiec / NUC / RAM'], ['• • • • •', ['S', 'S', 'S', 'S', 'S'], 'Uwaga / kolizja']];
      viewEl.innerHTML = snds.map(([c, p, d], i) => `<div class="sk-card" style="display:flex;justify-content:space-between;align-items:center;"><div><b>${c}</b><div style="font-size:10px;color:#b0b8c4;">${d}</div></div><button class="sk-btn-pri cg-p" data-i="${i}">🔊</button></div>`).join('');
      viewEl.querySelectorAll('.cg-p').forEach(b => b.onclick = () => playTone(snds[b.dataset.i][1]));
    };
    box.querySelectorAll('.sk-tab').forEach(b => b.onclick = () => {
      box.querySelectorAll('.sk-tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      if (b.dataset.m === 'lights') drawLights(); else drawSound();
    });
    drawLights();
  };
})();

// === MODUŁ 5: KALKULATOR NAWIGACYJNY + MGRS ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'nav-calc');
  if (!mod) return;
  const A = 6378137.0, F = 1 / 298.257223563, E2 = F * (2 - F), EP2 = E2 / (1 - E2), K0 = 0.9996;
  const BANDS = 'CDEFGHJKLMNPQRSTUVWX', E100K = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'], N100K = ['ABCDEFGHJKLMNPQRSTUV', 'FGHJKLMNPQRSTUVABCDE'];
  function latLonToMgrs(lat, lon) {
    if (lat < -80 || lat > 84) return 'Poza zakresem';
    const zone = Math.floor((lon + 180) / 6) + 1, lon0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180;
    const N = A / Math.sqrt(1 - E2 * Math.sin(phi) ** 2), T = Math.tan(phi) ** 2, C = EP2 * Math.cos(phi) ** 2, Al = Math.cos(phi) * (lam - lon0);
    const M = A * ((1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256) * phi - (3 * E2 / 8 + 3 * E2 ** 2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * phi) + (15 * E2 ** 2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * phi) - (35 * E2 ** 3 / 3072) * Math.sin(6 * phi));
    let east = K0 * N * (Al + (1 - T + C) * Al ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C - 58 * EP2) * Al ** 5 / 120) + 500000;
    let north = K0 * (M + N * Math.tan(phi) * (Al ** 2 / 2 + (5 - T + 9 * C + 4 * C ** 2) * Al ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C - 330 * EP2) * Al ** 6 / 720));
    if (lat < 0) north += 10000000;
    const band = BANDS[Math.min(19, Math.floor((lat + 80) / 8))];
    return `${zone}${band} ${E100K[(zone - 1) % 3][Math.floor(east / 100000) - 1]}${N100K[(zone - 1) % 2][Math.floor(north / 100000) % 20]} ${String(Math.floor(east % 100000)).padStart(5, '0')} ${String(Math.floor(north % 100000)).padStart(5, '0')}`;
  }
  let clickHandler = null, boundMap = null, gridMarker = null;
  function detachClick() { if (boundMap && clickHandler) boundMap.off('click', clickHandler); clickHandler = null; boundMap = null; }
  mod.onClose = () => { detachClick(); if (gridMarker) { gridMarker.remove(); gridMarker = null; } };
  mod.render = (box, mapa) => {
    detachClick();
    const c = mapa ? mapa.getCenter() : { lat: 54.5189, lng: 18.5305 };
    box.innerHTML = `
      <div class="sk-card"><div class="sk-card-hdr"><span>MGRS ↔ φ/λ</span></div><div id="nc-pos" style="font-family:monospace;font-size:10px;"></div></div>
      <div class="sk-card"><div class="sk-card-hdr"><span>Prędkość</span></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;"><input id="nc-kt" class="sk-inp" type="number" value="12"><input id="nc-km" class="sk-inp" type="number" value="22.2"><input id="nc-ms" class="sk-inp" type="number" value="6.2"></div></div>
      <div class="sk-card"><div class="sk-card-hdr"><span>Kompas</span><span id="nc-kk">KK: 038.5°</span></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;"><input id="nc-kr" class="sk-inp" type="number" value="45"><input id="nc-dk" class="sk-inp" type="number" step="0.5" value="6.5"><input id="nc-dw" class="sk-inp" type="number" step="0.5" value="0"></div></div>
    `;
    const showPos = (lat, lon) => {
      box.querySelector('#nc-pos').innerHTML = `<b>${latLonToMgrs(lat, lon)}</b><br>${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E`;
      if (mapa) {
        if (!gridMarker) {
          const el = document.createElement('div');
          el.style.cssText = 'background:#14171f;border:1.5px solid #e03131;color:#fff;border-radius:6px;padding:2px 6px;font-size:10px;font-family:monospace;';
          gridMarker = new maplibregl.Marker({ element: el }).setLngLat([lon, lat]).addTo(mapa);
        } else gridMarker.setLngLat([lon, lat]);
        gridMarker.getElement().textContent = latLonToMgrs(lat, lon);
      }
    };
    showPos(c.lat, c.lng);
    if (mapa) { boundMap = mapa; clickHandler = (e) => showPos(e.lngLat.lat, e.lngLat.lng); mapa.on('click', clickHandler); }
    const kt = box.querySelector('#nc-kt'), km = box.querySelector('#nc-km'), ms = box.querySelector('#nc-ms');
    kt.oninput = () => { const v = +kt.value || 0; km.value = (v * 1.852).toFixed(1); ms.value = (v * 0.5144).toFixed(1); };
    km.oninput = () => { const v = (+km.value || 0) / 1.852; kt.value = v.toFixed(1); ms.value = (v * 0.5144).toFixed(1); };
    ms.oninput = () => { const v = (+ms.value || 0) / 0.5144; kt.value = v.toFixed(1); km.value = (v * 1.852).toFixed(1); };
    const kr = box.querySelector('#nc-kr'), dk = box.querySelector('#nc-dk'), dw = box.querySelector('#nc-dw'), kk = box.querySelector('#nc-kk');
    [kr, dk, dw].forEach(e => e.oninput = () => { kk.textContent = `KK: ${(((+kr.value || 0) - ((+dk.value || 0) + (+dw.value || 0)) + 360) % 360).toFixed(1)}°`; });
  };
})();

// === MODUŁ 6: ALARM KOTWICZNY ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'anchor-watch');
  if (!mod) return;
  const toRad = d => (d * Math.PI) / 180, toDeg = r => (r * 180) / Math.PI;
  function distMeters(p1, p2) {
    const R = 6371000, dLat = toRad(p2[1] - p1[1]), dLon = toRad(p2[0] - p1[0]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function bearingDeg(p1, p2) {
    const dLon = toRad(p2[0] - p1[0]);
    const y = Math.sin(dLon) * Math.cos(toRad(p2[1]));
    const x = Math.cos(toRad(p1[1])) * Math.sin(toRad(p2[1])) - Math.sin(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.cos(dLon);
    return (Math.round(toDeg(Math.atan2(y, x))) + 360) % 360;
  }
  function angleDiffDeg(a, b) { return Math.abs(((a - b + 540) % 360) - 180); }
  function offsetLngLat(center, distM, brgDeg) {
    const a = toRad(brgDeg);
    return [center[0] + (distM * Math.sin(a)) / (111320 * Math.cos(toRad(center[1]))), center[1] + (distM * Math.cos(a)) / 111320];
  }
  function zoneGeoJSON(center, radiusM, azimDeg, swingDeg) {
    const swing = Math.max(30, Math.min(360, Number(swingDeg) || 360));
    const pts = swing >= 360 ? [] : [center];
    const start = (azimDeg - swing / 2 + 360) % 360;
    const steps = swing >= 360 ? 64 : 48;
    for (let i = 0; i <= steps; i++) pts.push(offsetLngLat(center, radiusM, (start + (i / steps) * swing) % 360));
    if (swing < 360) pts.push(center);
    return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
  }

  let anchorMarker = null, boatMarker = null, clickHandler = null, boundMap = null, pickMode = false;
  let watchId = null, wakeLock = null, alarmTimer = null, isAlarm = false, alarmMuted = false, maxDistSeen = 0, savedAncPos = null;

  const flashEl = document.createElement('div');
  flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;display:none;background:rgba(220,38,38,0.28);';
  document.body.appendChild(flashEl);

  function playAlarmBeep() {
    const actx = window.getSkipperAudioCtx && window.getSkipperAudioCtx();
    if (!actx) return;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(880, actx.currentTime); o.frequency.setValueAtTime(640, actx.currentTime + 0.22);
    g.gain.setValueAtTime(0.35, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.01, actx.currentTime + 0.45);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.46);
  }
  function stopAlarmEffects() { isAlarm = false; flashEl.style.display = 'none'; if (alarmTimer) { clearInterval(alarmTimer); alarmTimer = null; } }
  function clearMap(mapa) {
    if (anchorMarker) { anchorMarker.remove(); anchorMarker = null; }
    if (boatMarker) { boatMarker.remove(); boatMarker = null; }
    if (!mapa) return;
    ['sk-anc-fill', 'sk-anc-line', 'sk-anc-tether'].forEach(l => { if (mapa.getLayer(l)) mapa.removeLayer(l); });
    ['sk-anc-src', 'sk-anc-tether-src'].forEach(s => { if (mapa.getSource(s)) mapa.removeSource(s); });
  }
  function stopAll(mapa) {
    pickMode = false;
    if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; }
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    stopAlarmEffects(); alarmMuted = false; maxDistSeen = 0; clearMap(mapa);
  }
  function detachClick() { if (boundMap && clickHandler) boundMap.off('click', clickHandler); clickHandler = null; boundMap = null; }

  mod.onClose = () => { detachClick(); window.__anchorWatchActive = watchId !== null; };
  mod.render = (box, mapa) => {
    detachClick();
    let ancPos = savedAncPos;
    box.innerHTML = `
      <div class="sk-card">
        <div class="sk-card-hdr"><span>Alarm Kotwiczny</span><button type="button" class="sk-btn-sec" id="aw-map-btn" style="padding:2px 7px;font-size:10px;">Zwiń</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <button type="button" class="sk-btn-sec" id="aw-pos-btn">POZYCJA</button>
          <button type="button" class="sk-btn-pri" id="aw-main-btn">START KOTWICA</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <div><span class="sk-lbl">Azymut: <b id="aw-az-val">045°</b></span><input id="aw-az" type="range" min="0" max="359" value="45" style="width:100%;"></div>
          <div><span class="sk-lbl">Łuk: <b id="aw-sw-val">120°</b></span><input id="aw-sw" type="range" min="30" max="360" step="10" value="120" style="width:100%;"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;">
          <div><span class="sk-lbl">Łańcuch (m)</span><input id="aw-chain" type="number" class="sk-inp" value="30"></div>
          <div><span class="sk-lbl">Zapas (m)</span><input id="aw-margin" type="number" class="sk-inp" value="15"></div>
        </div>
        <div id="aw-status" style="font-size:10px;color:#b0b8c4;">Pobierz GPS lub kliknij mapę.</div>
      </div>
    `;
    const mapBtn = box.querySelector('#aw-map-btn'), posBtn = box.querySelector('#aw-pos-btn'), mainBtn = box.querySelector('#aw-main-btn');
    const azIn = box.querySelector('#aw-az'), swIn = box.querySelector('#aw-sw'), chainIn = box.querySelector('#aw-chain'), marginIn = box.querySelector('#aw-margin');
    const statusEl = box.querySelector('#aw-status');
    const getRadius = () => Math.max(5, (parseFloat(chainIn.value) || 30) + (parseFloat(marginIn.value) || 15));
    const getAzim = () => ((parseInt(azIn.value, 10) || 0) % 360 + 360) % 360;
    const getSwing = () => Math.max(30, Math.min(360, parseInt(swIn.value, 10) || 360));

    const drawZone = (lon, lat, fly = true) => {
      ancPos = [lon, lat]; savedAncPos = ancPos;
      box.querySelector('#aw-az-val').textContent = `${String(getAzim()).padStart(3, '0')}°`;
      box.querySelector('#aw-sw-val').textContent = `${getSwing()}°`;
      if (!mapa || !mapa.isStyleLoaded()) return;
      if (fly) mapa.flyTo({ center: ancPos, zoom: 17 });
      if (!anchorMarker) {
        const el = document.createElement('div');
        el.style.cssText = 'width:16px;height:16px;border-radius:50%;background:#16a34a;border:2px solid #fff;';
        anchorMarker = new maplibregl.Marker({ element: el }).setLngLat(ancPos).addTo(mapa);
      } else anchorMarker.setLngLat(ancPos);
      const poly = zoneGeoJSON(ancPos, getRadius(), getAzim(), getSwing());
      if (mapa.getSource('sk-anc-src')) mapa.getSource('sk-anc-src').setData(poly);
      else {
        mapa.addSource('sk-anc-src', { type: 'geojson', data: poly });
        mapa.addLayer({ id: 'sk-anc-fill', type: 'fill', source: 'sk-anc-src', paint: { 'fill-color': '#16a34a', 'fill-opacity': 0.18 } });
        mapa.addLayer({ id: 'sk-anc-line', type: 'line', source: 'sk-anc-src', paint: { 'line-color': '#16a34a', 'line-width': 2.2 } });
      }
    };

    mapBtn.onclick = () => { if (typeof window.toggleMinimizeDrawer === 'function') window.toggleMinimizeDrawer(); };
    [azIn, swIn, chainIn, marginIn].forEach(i => i.addEventListener('input', () => { if (ancPos) drawZone(ancPos[0], ancPos[1], false); }));

    if (mapa) {
      boundMap = mapa;
      clickHandler = (e) => { if (watchId !== null && !pickMode) return; drawZone(e.lngLat.lng, e.lngLat.lat, false); pickMode = false; };
      mapa.on('click', clickHandler);
    }

    posBtn.onclick = () => {
      pickMode = true;
      navigator.geolocation?.getCurrentPosition(p => {
        window.publishOrcaPos?.(p.coords.longitude, p.coords.latitude, p.coords.accuracy, p.coords.heading, p.coords.speed);
        drawZone(p.coords.longitude, p.coords.latitude, true);
        statusEl.textContent = `GPS ±${Math.round(p.coords.accuracy)} m`;
      }, () => { statusEl.textContent = 'Błąd GPS'; }, { enableHighAccuracy: true, timeout: 10000 });
    };

    const syncBtn = () => {
      mainBtn.textContent = isAlarm ? 'WYCISZ' : (watchId !== null ? 'STOP KOTWICA' : 'START KOTWICA');
    };

    mainBtn.onclick = async () => {
      if (isAlarm) { alarmMuted = true; stopAlarmEffects(); syncBtn(); return; }
      if (watchId !== null) { stopAll(mapa); ancPos = null; savedAncPos = null; window.__anchorWatchActive = false; syncBtn(); statusEl.textContent = 'Zatrzymano.'; return; }
      if (!ancPos) { statusEl.textContent = 'Najpierw ustaw pozycję.'; return; }
      alarmMuted = false; maxDistSeen = 0; window.__anchorWatchActive = true;
      window.getSkipperAudioCtx && window.getSkipperAudioCtx();
      try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
      watchId = navigator.geolocation.watchPosition(p => {
        const cur = [p.coords.longitude, p.coords.latitude];
        const r = getRadius(), d = Math.round(distMeters(ancPos, cur));
        if (d > maxDistSeen) maxDistSeen = d;
        const brg = bearingDeg(ancPos, cur), sw = getSwing(), az = getAzim();
        const breached = d > r || (sw < 360 && angleDiffDeg(brg, az) > sw / 2);
        if (mapa && mapa.isStyleLoaded()) {
          if (!boatMarker) {
            const bel = document.createElement('div');
            bel.style.cssText = 'width:12px;height:12px;border-radius:50%;background:#0066ff;border:2px solid #fff;';
            boatMarker = new maplibregl.Marker({ element: bel }).setLngLat(cur).addTo(mapa);
          } else boatMarker.setLngLat(cur);
          const lineGeo = { type: 'Feature', geometry: { type: 'LineString', coordinates: [ancPos, cur] } };
          if (mapa.getSource('sk-anc-tether-src')) mapa.getSource('sk-anc-tether-src').setData(lineGeo);
          else { mapa.addSource('sk-anc-tether-src', { type: 'geojson', data: lineGeo }); mapa.addLayer({ id: 'sk-anc-tether', type: 'line', source: 'sk-anc-tether-src', paint: { 'line-color': '#0f172a', 'line-width': 1.5, 'line-dasharray': [2, 2] } }); }
        }
        if (breached) {
          statusEl.innerHTML = `<b style="color:#f03e3e;">ALARM! ${d} m / ${r} m</b>`;
          if (!alarmMuted && !isAlarm) { isAlarm = true; flashEl.style.display = 'block'; playAlarmBeep(); alarmTimer = setInterval(playAlarmBeep, 900); }
        } else {
          alarmMuted = false; stopAlarmEffects();
          statusEl.textContent = `OK · ${d} m / ${r} m · max ${maxDistSeen} m`;
        }
        syncBtn();
      }, () => { statusEl.textContent = 'Utracono GPS'; }, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });
      syncBtn();
    };
    if (savedAncPos) drawZone(savedAncPos[0], savedAncPos[1], false);
    syncBtn();
  };
})();

// === MODUŁ 7: LOGBOOK ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'logbook');
  if (!mod) return;
  const STORAGE_KEY = 'nawiplex_logbook_v1';
  let onUpdHandler = null;
  const loadTrips = () => { try { const r = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(r) ? r : []; } catch (_) { return []; } };
  const saveTrips = (a) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(a)); } catch (_) {} };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const dl = (name, content, mime) => { const b = new Blob([content], { type: mime }); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 300); };

  function exportPDF(trip) {
    const w = window.open('', '_blank', 'width=820,height=900');
    if (!w) return;
    const rows = (trip.events || []).map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e.t || '')}</td><td>${esc(e.type || 'NOTATKA')}</td><td>${esc(e.text || '')}</td></tr>`).join('') || '<tr><td colspan="4">Brak zdarzeń</td></tr>';
    w.document.write(`<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${esc(trip.name || 'Logbook')}</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:6px}</style></head><body><h1>${esc(trip.name || 'Logbook')}</h1><p>Dystans: ${Number(trip.distanceNm || 0).toFixed(2)} Mm · Max: ${Number(trip.maxSog || 0).toFixed(1)} kt</p><table><thead><tr><th>#</th><th>Czas</th><th>Typ</th><th>Opis</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print();<\/script></body></html>`);
    w.document.close();
  }

  mod.onClose = () => { if (onUpdHandler) { window.removeEventListener('nawiplex:logbook-updated', onUpdHandler); onUpdHandler = null; } };
  mod.render = (box) => {
    const draw = () => {
      const saved = loadTrips();
      const live = (window.__recActive && typeof window.getLiveLogbookSnapshot === 'function') ? window.getLiveLogbookSnapshot() : null;
      const trips = live ? [live, ...saved] : saved;
      box.innerHTML = `<div class="sk-card"><div class="sk-card-hdr"><span>Rejsy (${trips.length})</span></div>` +
        (trips.length ? trips.map(t => `<div style="border-bottom:1px solid #2b3340;padding:5px 0;"><div><b>${esc(t.name || 'Rejs')}</b> · ${Number(t.distanceNm || 0).toFixed(2)} Mm</div><div style="display:flex;gap:4px;margin-top:4px;"><button class="sk-btn-sec lb-show" data-id="${esc(t.id)}" style="padding:2px 6px;font-size:10px;">Ślad</button><button class="sk-btn-sec lb-pdf" data-id="${esc(t.id)}" style="padding:2px 6px;font-size:10px;">PDF</button><button class="sk-btn-sec lb-gpx" data-id="${esc(t.id)}" style="padding:2px 6px;font-size:10px;">GPX</button>${!t.isLive ? `<button class="sk-btn-sec lb-del" data-id="${esc(t.id)}" style="padding:2px 6px;font-size:10px;color:#f03e3e;">✕</button>` : ''}</div></div>`).join('') : '<div style="color:#b0b8c4;">Brak rejsów.</div>') + `</div>`;
      const byId = id => trips.find(x => x.id === id);
      box.querySelectorAll('.lb-show').forEach(b => b.onclick = () => { const t = byId(b.dataset.id); if (t && window.drawLogbookTrack) window.drawLogbookTrack(t); });
      box.querySelectorAll('.lb-pdf').forEach(b => b.onclick = () => { const t = byId(b.dataset.id); if (t) exportPDF(t); });
      box.querySelectorAll('.lb-gpx').forEach(b => b.onclick = () => {
        const t = byId(b.dataset.id);
        if (!t) return;
        const trk = (t.points || []).map(p => `<trkpt lat="${Number(p.lat).toFixed(6)}" lon="${Number(p.lon).toFixed(6)}"><time>${esc(p.t || '')}</time></trkpt>`).join('');
        dl(`logbook_${(t.startIso || '').slice(0, 10) || 'trip'}.gpx`, `<?xml version="1.0"?><gpx version="1.1"><trk><trkseg>${trk}</trkseg></trk></gpx>`, 'application/gpx+xml');
      });
      box.querySelectorAll('.lb-del').forEach(b => b.onclick = () => { saveTrips(saved.filter(x => x.id !== b.dataset.id)); draw(); });
    };
    if (onUpdHandler) window.removeEventListener('nawiplex:logbook-updated', onUpdHandler);
    onUpdHandler = draw;
    window.addEventListener('nawiplex:logbook-updated', onUpdHandler);
    draw();
  };
})();

// === MODUŁ 8: MOB + MAYDAY ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'mob-mayday');
  if (!mod) return;
  let mobActive = false, mobCoords = null, mobStartedAt = null, holdTimer = null, mobMarker = null;
  mod.onClose = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };
  mod.render = (box, mapa) => {
    const boat = (localStorage.getItem('sk_fp_boat') || 'JEDNOSTKA').toUpperCase();
    box.innerHTML = `
      <button id="mob-btn" type="button" class="sk-btn-pri" style="width:100%;padding:10px;margin-bottom:6px;">ZAZNACZ MOB</button>
      <div class="sk-card"><div class="sk-card-hdr"><span>MAYDAY</span><button id="mob-cpy" class="sk-btn-sec" style="padding:2px 6px;font-size:10px;">Kopiuj</button></div><textarea id="mob-txt" rows="5" class="sk-inp" style="height:auto;padding:5px;font-size:10px;"></textarea></div>
      <div class="sk-card"><a href="tel:+48586205551" style="color:#51cf66;font-weight:700;">SAR Gdynia: +48 58 620 55 51</a> · <a href="tel:984" style="color:#51cf66;font-weight:700;">984</a></div>
    `;
    const btn = box.querySelector('#mob-btn'), txt = box.querySelector('#mob-txt');
    const updTxt = () => {
      const p = mobCoords ? `${Math.abs(mobCoords[1]).toFixed(4)}°N, ${Math.abs(mobCoords[0]).toFixed(4)}°E` : 'brak GPS';
      txt.value = `MAYDAY, MAYDAY, MAYDAY\nTu ${boat}, ${boat}, ${boat}\nPozycja: ${p}\nCzłowiek za burtą (MOB).`;
    };
    const sync = () => { btn.textContent = mobActive ? 'PRZYTRZYMAJ 2s: ZAKOŃCZ MOB' : 'ZAZNACZ MOB'; };
    btn.onclick = () => {
      if (mobActive) return;
      const setPos = (c) => {
        mobActive = true; mobCoords = c; mobStartedAt = Date.now();
        if (mapa) {
          if (mobMarker) mobMarker.remove();
          const el = document.createElement('div');
          el.style.cssText = 'width:16px;height:16px;border-radius:50%;background:#f03e3e;border:2px solid #fff;';
          mobMarker = new maplibregl.Marker({ element: el }).setLngLat(c).addTo(mapa);
          mapa.easeTo({ center: c, duration: 500 });
        }
        sync(); updTxt();
      };
      navigator.geolocation?.getCurrentPosition(p => setPos([p.coords.longitude, p.coords.latitude]), () => setPos(mapa ? [mapa.getCenter().lng, mapa.getCenter().lat] : [18.55, 54.55]), { timeout: 4000 });
    };
    btn.onpointerdown = () => {
      if (!mobActive) return;
      holdTimer = setTimeout(() => { mobActive = false; mobCoords = null; if (mobMarker) { mobMarker.remove(); mobMarker = null; } sync(); updTxt(); }, 2000);
    };
    btn.onpointerup = btn.onpointerleave = btn.onpointercancel = () => { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } };
    box.querySelector('#mob-cpy').onclick = () => navigator.clipboard?.writeText(txt.value).catch(() => {});
    sync(); updTxt();
  };
})();
