(function () {
  if (window.GPS_SERVICE) return;
  const listeners = new Set();
  let watchId = null, lastFix = null, headingDeg = null, compassBound = false;
  const toRad = d => (d * Math.PI) / 180;

  function distNm(a, b) {
    const R = 3440.065;
    const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function bearingDeg(a, b) {
    const dLon = toRad(b.lon - a.lon);
    const y = Math.sin(dLon) * Math.cos(toRad(b.lat));
    const x = Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) - Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(dLon);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  }
  function emit(fix) {
    lastFix = fix;
    window.__orcaLastPos = {
      coords: { longitude: fix.lon, latitude: fix.lat, accuracy: fix.accuracy, heading: fix.cog, speed: fix.sogKt != null ? fix.sogKt / 1.94384 : null },
      timestamp: fix.ts
    };
    window.dispatchEvent(new CustomEvent('orca:pos', { detail: window.__orcaLastPos }));
    listeners.forEach(fn => { try { fn(fix); } catch (_) {} });
  }
  function bindCompass() {
    if (compassBound) return;
    compassBound = true;
    const onOri = (ev) => {
      let h = null;
      if (typeof ev.webkitCompassHeading === 'number' && !Number.isNaN(ev.webkitCompassHeading)) h = ev.webkitCompassHeading;
      else if (typeof ev.alpha === 'number' && !Number.isNaN(ev.alpha)) {
        const scr = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (Number(window.orientation) || 0);
        h = (360 - ev.alpha + scr) % 360;
      }
      if (h !== null) { headingDeg = ((h % 360) + 360) % 360; if (lastFix) emit({ ...lastFix, hdg: headingDeg }); }
    };
    window.addEventListener('deviceorientationabsolute', onOri, true);
    window.addEventListener('deviceorientation', onOri, true);
  }
  function normalizeFix(lon, lat, accuracy, rawSpeedMs, rawHeadingDeg, ts = Date.now()) {
   const nLon = Number(lon), nLat = Number(lat);
    if (!Number.isFinite(nLon) || !Number.isFinite(nLat)) return lastFix;
    lon = nLon; lat = nLat;
    const prev = lastFix;
    let sogKt = (typeof rawSpeedMs === 'number' && Number.isFinite(rawSpeedMs) && rawSpeedMs >= 0) ? rawSpeedMs * 1.94384 : null;
    let cog = (typeof rawHeadingDeg === 'number' && Number.isFinite(rawHeadingDeg) && rawHeadingDeg >= 0) ? ((rawHeadingDeg % 360) + 360) % 360 : null;
    if (prev && ts > prev.ts) {
      const dtHours = (ts - prev.ts) / 3600000, dNm = distNm(prev, { lon, lat });
      if (dNm >= 0.0008 && dNm < 5 && dtHours > 0) {
        const calcSog = dNm / dtHours;
        if (sogKt == null || (sogKt < 0.2 && calcSog > 0.4)) sogKt = calcSog;
        if (cog == null && dNm > 0.002) cog = bearingDeg(prev, { lon, lat });
      } else if (sogKt == null) sogKt = 0;
    } else if (sogKt == null) sogKt = 0;
    const smoothSog = prev && typeof prev.sogKt === 'number' ? prev.sogKt * 0.35 + sogKt * 0.65 : sogKt;
    return { lon: +lon, lat: +lat, accuracy: Number.isFinite(accuracy) ? accuracy : 15, sogKt: +smoothSog.toFixed(1), cog: cog != null ? Math.round(cog) : (prev ? prev.cog : null), hdg: headingDeg != null ? Math.round(headingDeg) : null, ts };
  }
  window.GPS_SERVICE = {
    getLastFix: () => lastFix,
    subscribe(fn) { listeners.add(fn); if (lastFix) fn(lastFix); return () => listeners.delete(fn); },
ingest(lon, lat, accuracy, speedMs, headingDeg, ts) {
      const fix = normalizeFix(lon, lat, accuracy, speedMs, headingDeg, ts);
      if (!fix) return null;
      emit(fix);
      return fix;
    },
   startWatch() {
      bindCompass();
      if (!('geolocation' in navigator) || watchId !== null) return;
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const c = pos.coords;
          const fix = normalizeFix(c.longitude, c.latitude, c.accuracy, c.speed, c.heading, pos.timestamp || Date.now());
          if (fix) emit(fix);
        },
        () => {}, { enableHighAccuracy: true, maximumAge: 1500, timeout: 10000 }
      );
    },
    getOnce(timeoutMs = 8000) {
      bindCompass();
      return new Promise((resolve, reject) => {
        if (!('geolocation' in navigator)) return lastFix ? resolve(lastFix) : reject(new Error('Brak GPS'));
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const c = pos.coords;
            const fix = normalizeFix(c.longitude, c.latitude, c.accuracy, c.speed, c.heading, pos.timestamp || Date.now());
            if (fix) resolve(fix);
            else if (lastFix) resolve(lastFix);
            else reject(new Error('Nieprawidłowy fix GPS'));
          },
          (err) => (lastFix ? resolve(lastFix) : reject(err)), { enableHighAccuracy: true, maximumAge: 2000, timeout: timeoutMs }
        );
      });
    }
  };
})();
(function () {
  const ICONS = {
    hub: '<span style="font-size:17px;line-height:1;">⛴️</span>',
    sar: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" y1="4.93" x2="9.17" y2="9.17"/><line x1="14.83" y1="14.83" x2="19.07" y2="19.07"/><line x1="14.83" y1="9.17" x2="19.07" y2="4.93"/><line x1="4.93" y1="19.07" x2="9.17" y2="14.83"/></svg>',
    planer: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    paliwo: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M15 10h2a2 2 0 0 1 2 2v4a2 2 0 0 0 4 0V9l-3-3"/><path d="M6 9h6"/></svg>',
    pogoda: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>',
    porty: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22V10l3-6 3 6v12"/><path d="M7 22h10"/><path d="M9 10h6"/><path d="M4 7l3 1"/><path d="M20 7l-3 1"/><path d="M12 2v2"/></svg>',
    mayday: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>',
    colreg: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    dzwieki: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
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
    .sk-b { width:32px; height:32px; border:1px solid transparent; border-radius:6px; background:#1b202b; color:#ffffff; cursor:pointer; display:flex; align-items:center; justify-content:center; }
    .sk-b.active { background:#e03131; border-color:#f03e3e; color:#ffffff; }
    .sk-b { position:relative; width:auto; min-width:32px; padding:0 7px; gap:7px; justify-content:flex-start; }
    .sk-lbl-pop { font-size:11px; font-weight:600; color:#ffffff; white-space:nowrap; max-width:190px; overflow:hidden; opacity:1; transition:max-width 0.35s ease, opacity 0.25s ease, margin 0.35s ease; }
    #sk-sub.compact .sk-lbl-pop { max-width:0; opacity:0; margin:0; }
    #sk-sub.compact .sk-b { padding:0; justify-content:center; width:32px; }
    #sk-win { position:fixed; top:10px; bottom:44px; left:86px; z-index:1010; width:310px; max-width:calc(100vw - 94px); max-height:none; background:#14171f; border:1px solid #2b3340; border-radius:10px; box-shadow:0 12px 36px rgba(0,0,0,0.9); color:#ffffff; display:none; flex-direction:column; overflow:hidden; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }
    #sk-win .sk-wb { flex:1 1 auto; min-height:0; overflow-y:auto; }
    #sk-win.open { display:flex; }
    #sk-win.minimized #sk-wb { display:none; }
    .sk-wh { display:flex; align-items:center; justify-content:space-between; padding:7px 10px; border-bottom:1.5px solid #e03131; background:#14171f; font-size:13px; font-weight:700; color:#ffffff; gap:6px; }
    .sk-wbtns { display:flex; gap:4px; }
    .sk-wc { width:22px; height:22px; border:1px solid #303947; border-radius:5px; background:#1c222d; color:#ffffff; font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center; line-height:1; }
    .sk-wb { padding:8px 10px; overflow-y:auto; font-size:11px; color:#ffffff; }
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
      if (typeof map === 'undefined') return;

      const API_KEY = '58aebaa5-926d-4ce4-8f06-a39507448b70';
      const beforeLayer = map.getLayer('statki-postoj') ? 'statki-postoj' : undefined;

      // 1. Podkład Stadia Maps Alidade Smooth (czysty styl jak Orca)
      const baseUrl = 'https://' + ['tiles', 'stadiamaps', 'com'].join('.') +
        `/tiles/alidade_smooth/{z}/{x}/{y}.png?api_key=${API_KEY}`;

      // 2. Niebieska batymetria + linie głębokości (EMODnet)
      const bathyUrl = 'https://' + ['ows', 'emodnet-bathymetry', 'eu'].join('.') +
        '/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image%2Fpng&TRANSPARENT=true' +
        '&LAYERS=emodnet%3Amean_atlas_land,emodnet%3Acontours&STYLES=&CRS=EPSG%3A3857&WIDTH=256&HEIGHT=256&BBOX={bbox-epsg-3857}';

      // 3. Pławy, światła sektorowe i tory wodne (OpenSeaMap)
      const seamarkUrl = 'https://' + ['tiles', 'openseamap', 'org'].join('.') +
        '/seamark/{z}/{x}/{y}.png';

      const layers = [
        { id: 'sk-enc-base-api', url: baseUrl, maxzoom: 19, opacity: 1.0 },
        { id: 'sk-bathy-api', url: bathyUrl, maxzoom: 16, opacity: 0.45 },
        { id: 'sk-osm-api', url: seamarkUrl, maxzoom: 18, opacity: 1.0 }
      ];

      layers.forEach(l => {
        if (!map.getSource(l.id)) {
          map.addSource(l.id, { type: 'raster', tiles: [l.url], tileSize: 256, maxzoom: l.maxzoom });
          map.addLayer({
            id: l.id + '-layer', type: 'raster', source: l.id,
            paint: { 'raster-opacity': l.opacity }
          }, beforeLayer);
        }
map.setLayoutProperty(l.id + '-layer', 'visibility', on ? 'visible' : 'none');
      });
      if (on && window.__recActive && typeof map !== 'undefined') {
        const pts = (window.__recTrack || []).map(p => [Number(p.lon), Number(p.lat)]);
        if (pts.length >= 2 && map.getSource('rec-live-track-src') && !map.getLayer('rec-live-track-line')) {
          map.addLayer({
            id: 'rec-live-track-line',
            type: 'line',
            source: 'rec-live-track-src',
            paint: { 'line-color': '#dc2626', 'line-width': 4, 'line-dasharray': [1.5, 1] }
          });
        }
      }
    };

    btnBhmw.onclick = () => {
      const on = btnBhmw.classList.toggle('on');
      if (window.BALTYK_API) window.BALTYK_API.setStrefy(on);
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
      if (active && active.onClose && typeof map !== 'undefined') active.onClose(map);
      document.querySelectorAll('[id*="sar"]').forEach(el => {
        if (el.id !== 'sk-sub' && !el.closest('#sk-sub')) el.style.display = 'none';
      });
      active = null;
      win.classList.remove('open');
      syncDrawerMinBody();
      sub.querySelectorAll('.sk-b').forEach(x => x.classList.remove('active'));
      syncAnchorRunningUI();
    };

    let labelsTimer = null;
    let userGpsMarker = null;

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
        document.getElementById('sk-wmin').onclick = () => {
          const min = win.classList.toggle('minimized');
          syncDrawerMinBody();
          document.getElementById('sk-wmin').textContent = min ? '▸' : '▾';
        };
        const body = document.getElementById('sk-wb');
        body.innerHTML = '<div style="color:#8b949e;">Slot gotowy — czekam na kod modułu.</div>';
        win.classList.add('open');
        if (m.render) m.render(body, typeof map !== 'undefined' ? map : null);
      };
      sub.appendChild(b);
    });

    hub.onclick = () => {
      const r = refBtn.parentElement.getBoundingClientRect();
      sub.style.left = (r.right + 6) + 'px';
      sub.style.top = (r.top + r.height / 2) + 'px';
      sub.style.transform = 'translateY(-50%)';
      const open = sub.classList.toggle('open');
      hub.classList.toggle('active', open);

      if (!open) {
        close();
        if (labelsTimer) clearTimeout(labelsTimer);
        return;
      }

      syncAnchorRunningUI();

      // 1. Pokaż nazwy modułów przy ikonkach na 8 sekund
      sub.classList.remove('compact');
      if (labelsTimer) clearTimeout(labelsTimer);
      labelsTimer = setTimeout(() => {
        sub.classList.add('compact');
      }, 8000);

      // 2. Pobierz geolokalizację z telefonu i najedź mapą na pozycję użytkownika
      if (navigator.geolocation && typeof map !== 'undefined') {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords = [pos.coords.longitude, pos.coords.latitude];
            map.flyTo({ center: coords, zoom: Math.max(map.getZoom(), 13), duration: 1200 });
            if (!userGpsMarker) {
              const el = document.createElement('div');
              el.style.cssText = 'width:9px;height:9px;border-radius:50%;background:#38bdf8;border:1.5px solid #ffffff;box-shadow:0 0 8px #38bdf8;';
              userGpsMarker = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(map);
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

    document.getElementById('sk-wc').onclick = close;
  }
  setTimeout(boot, 450);
})();
// === MODUŁ 1: PLANER REJSU (UKŁAD Z REFERENCJI, BEZ KOSZTÓW PALIWA, JASNY MOTYW) ===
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

  function degToCompass(deg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
  }

  function waveColor(h) {
    if (h == null) return '#6c757d';
    if (h < 0.5) return '#2b8a3e';
    if (h < 1.0) return '#b08900';
    if (h < 1.5) return '#d9480f';
    if (h < 2.5) return '#c92a2a';
    return '#862e9c';
  }

  function windColor(kn) {
    if (kn == null || kn < 11) return '#2b8a3e';
    if (kn < 17) return '#b08900';
    if (kn < 22) return '#d9480f';
    return '#c92a2a';
  }

  let wps = [], historyStack = [], clickHandler = null, simTimer = null, boatMarker = null, waveMarker = null, wpMarkers = [], forecast = null;

  function drawFuelCircle(mapa, center, safeNm, maxNm) {
    if (!mapa || !center) return;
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
        { type: 'Feature', properties: { k: 's' }, geometry: { type: 'LineString', coordinates: ring(Math.max(0, safeNm)) } },
        { type: 'Feature', properties: { k: 'm' }, geometry: { type: 'LineString', coordinates: ring(Math.max(0, maxNm)) } }
      ]
    };
    if (mapa.getSource('sk-fuel-src')) mapa.getSource('sk-fuel-src').setData(fc);
    else {
      mapa.addSource('sk-fuel-src', { type: 'geojson', data: fc });
      mapa.addLayer({ id: 'sk-fuel-safe', type: 'line', source: 'sk-fuel-src', filter: ['==', 'k', 's'], paint: { 'line-color': '#2b8a3e', 'line-width': 1.8, 'line-dasharray': [3, 2] } });
      mapa.addLayer({ id: 'sk-fuel-max', type: 'line', source: 'sk-fuel-src', filter: ['==', 'k', 'm'], paint: { 'line-color': '#d9480f', 'line-width': 1.2, 'line-dasharray': [1, 2] } });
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
    if (!mapa) return;
    wpMarkers.forEach(m => m.remove());
    wpMarkers = wps.map((pt, i) => {
      const el = document.createElement('div');
      el.style.cssText = 'background:#e03131;color:#fff;border:1.5px solid #fff;border-radius:50%;width:18px;height:18px;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.35);';
      el.textContent = i + 1;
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
    const wptsXml = points.map((p, i) =>
      `  <wpt lat="${p[1].toFixed(6)}" lon="${p[0].toFixed(6)}"><name>WP${i + 1}</name></wpt>`
    ).join('\n');
    const rteptsXml = points.map((p, i) =>
      `    <rtept lat="${p[1].toFixed(6)}" lon="${p[0].toFixed(6)}"><name>WP${i + 1}</name></rtept>`
    ).join('\n');
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="NawiPlaner" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><time>${nowIso}</time></metadata>
${wptsXml}
  <rte>
    <name>Trasa_${nowIso.slice(0, 10)}</name>
${rteptsXml}
  </rte>
</gpx>`;
    const blob = new Blob([gpx], { type: 'application/gpx+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `trasa_${nowIso.slice(0, 10)}.gpx`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function parseGPXText(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const nodes = [...doc.querySelectorAll('rtept, trkpt, wpt')];
    return nodes
      .map(n => [parseFloat(n.getAttribute('lon')), parseFloat(n.getAttribute('lat'))])
      .filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  }

  mod.onClose = (mapa) => {
    if (mapa && clickHandler) { mapa.off('click', clickHandler); clickHandler = null; }
    if (!window.__orcaActiveRoute) clearMap(mapa);
  };

  mod.render = (box, mapa) => {
    const now = new Date();
    const defTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const savedBoat = localStorage.getItem('sk_fp_boat') || '';
    const savedCrew = localStorage.getItem('sk_fp_crew') || '2';
    const savedTel = localStorage.getItem('sk_fp_tel') || '';
    const prevRoute = window.__orcaActiveRoute || {};
    const prevFuel = prevRoute.fuelState || {};

    let reserveRatio = Number(prevFuel.reserveRatio) || (1 / 3);
    const reserveOpts = [
      { key: '0.333', label: '1/3', ratio: 1 / 3 },
      { key: '0.2', label: '20%', ratio: 0.2 },
      { key: '0.1', label: '10%', ratio: 0.1 }
    ];

    box.innerHTML = `
      <style>
        .rpb-card { background:#ffffff; border:1px solid #dee2e6; border-radius:8px; padding:8px; margin-bottom:7px; }
        .rpb-title { font-size:11px; font-weight:700; color:#212529; margin-bottom:6px; }
        .rpb-inputs { display:grid; grid-template-columns:repeat(4,1fr); gap:5px; }
        .rpb-lbl { font-size:9px; color:#6c757d; margin-bottom:2px; display:block; }
        .rpb-toolbar { display:grid; grid-template-columns:repeat(8,1fr); gap:4px; margin-bottom:7px; }
        .rpb-tool { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:5px 2px; border-radius:6px; border:1px solid #dee2e6; background:#f8f9fa; color:#212529; font-size:9px; cursor:pointer; }
        .rpb-tool.pri { background:#e03131; border-color:#e03131; color:#fff; font-weight:700; }
        .rpb-res-pills { display:flex; gap:6px; margin-bottom:6px; flex-wrap:wrap; }
        .rpb-pill { display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:999px; border:1px solid #dee2e6; background:#f8f9fa; font-size:10px; font-weight:600; color:#212529; cursor:pointer; }
        .rpb-pill.active { border-color:#e03131; background:#fff5f5; color:#c92a2a; }
        .rpb-dot { width:7px; height:7px; border-radius:50%; background:#adb5bd; }
        .rpb-pill.active .rpb-dot { background:#e03131; }
        .rpb-sun { display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:600; color:#212529; }
        .rpb-leg-card { background:#ffffff; border:1px solid #dee2e6; border-radius:8px; padding:7px 9px; margin-bottom:6px; }
        .rpb-leg-hdr { display:inline-block; background:#e03131; color:#fff; font-size:10px; font-weight:700; padding:2px 7px; border-radius:5px; margin-bottom:4px; }
        .rpb-leg-meta { font-size:10px; color:#495057; }
        .rpb-footer { display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:700; color:#212529; padding:5px 2px; }
      </style>

      <div class="rpb-card">
        <div class="rpb-title">Inputs</div>
        <div class="rpb-inputs">
          <div><span class="rpb-lbl">Start</span><input id="rp-time" type="time" value="${prevRoute.timeInput || defTime}" class="sk-inp" style="padding:0 4px;font-size:11px;"></div>
          <div><span class="rpb-lbl">Prędk.</span><input id="rp-spd" type="number" min="1" max="50" value="${prevRoute.spdInput || prevFuel.speedKt || 12}" class="sk-inp" style="padding:0 5px;"></div>
          <div><span class="rpb-lbl">Paliwo</span><input id="rp-fuel-lit" type="number" min="1" max="5000" value="${prevRoute.fuelLitInput || prevFuel.tankL || 60}" class="sk-inp" style="padding:0 5px;"></div>
          <div><span class="rpb-lbl">Spal.</span><input id="rp-fuel-burn" type="number" min="0.5" max="500" step="0.5" value="${prevRoute.fuelBurnInput || prevFuel.burnLh || 12}" class="sk-inp" style="padding:0 5px;"></div>
        </div>
      </div>

      <div class="rpb-toolbar">
        <button id="rp-calc" type="button" class="rpb-tool pri" title="Oblicz trasę"><span>🧮</span><span>Oblicz</span></button>
        <button id="rp-undo" type="button" class="rpb-tool" title="Cofnij punkt"><span>↩️</span><span>Cofnij</span></button>
        <button id="rp-rev" type="button" class="rpb-tool" title="Odwróć trasę"><span>⇄</span><span>Odwróć</span></button>
       <button id="rp-gpx" type="button" class="rpb-tool" title="Eksport GPX"><span>📥</span><span>GPX</span></button>
        <button id="rp-imp" type="button" class="rpb-tool" title="Import GPX"><span>📤</span><span>Import</span></button>
        <button id="rp-fp-tgl" type="button" class="rpb-tool" title="Float Plan"><span>📋</span><span>Float</span></button>
        <button id="rp-nav" type="button" class="rpb-tool" title="Nawiguj"><span>🧭</span><span>Nawiguj</span></button>
        <button id="rp-clear" type="button" class="rpb-tool" title="Kasuj trasę" aria-label="Kasuj trasę"><span>✕</span><span>Kasuj</span></button>
      </div>
      <input id="rp-gpx-file" type="file" accept=".gpx,application/gpx+xml,text/xml" style="display:none;">

      <div id="rp-fp-box" style="display:none;" class="sk-card">
        <div class="sk-card-hdr"><span>📋 Karta Bezpieczeństwa (Float Plan)</span></div>
        <div style="display:grid;grid-template-columns:1.5fr 0.7fr;gap:4px;margin-bottom:4px;">
          <div><span class="rpb-lbl">Jednostka</span><input id="fp-boat" class="sk-inp" value="${savedBoat}"></div>
          <div><span class="rpb-lbl">Osób</span><input id="fp-crew" type="number" min="1" max="30" class="sk-inp" value="${savedCrew}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:6px;">
          <div><span class="rpb-lbl">Cel / Akwen</span><input id="fp-dest" class="sk-inp"></div>
          <div><span class="rpb-lbl">Tel. ląd</span><input id="fp-tel" type="tel" class="sk-inp" value="${savedTel}"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          <button id="fp-sms" type="button" class="sk-btn-sec">💬 SMS</button>
          <button id="fp-cpy" type="button" class="sk-btn-sec">📄 Kopiuj</button>
        </div>
        <div id="fp-msg-info" style="font-size:9px;color:#2b8a3e;margin-top:4px;display:none;"></div>
      </div>

      <div class="rpb-card">
        <div class="rpb-title">Paliwo (zapas i rezerwa)</div>
        <div class="rpb-res-pills" id="rp-res-pills">
          ${reserveOpts.map(o => {
            const active = Math.abs(reserveRatio - o.ratio) < 0.03;
            return `<button type="button" class="rpb-pill ${active ? 'active' : ''}" data-ratio="${o.ratio}"><span class="rpb-dot"></span>${o.label}</button>`;
          }).join('')}
        </div>
        <div id="rp-fuel-status" style="font-size:11px;font-weight:600;color:#495057;">Kliknij punkty na mapie, aby ocenić zapas paliwa.</div>
      </div>

      <div id="rp-sun-card" class="rpb-card rpb-sun" style="display:none;">
        <span id="rp-sun-text">☀️ Powrót przed zachodem słońca</span>
        <span style="color:#2b8a3e;">✔</span>
      </div>

      <div id="rp-alerts"></div>

<div id="rp-sim-box" style="display:none;" class="rpb-card">
        <div class="sk-card-hdr">
          <span id="rp-sim-clock">Symulacja 00:00</span>
          <button id="rp-play" type="button" class="sk-btn-pri" style="padding:2px 8px;font-size:10px;">▶ Odtwórz</button>
        </div>
        <div id="rp-sim-meta" style="font-size:10px;color:#495057;margin-bottom:5px;">–</div>
        <input id="rp-slider" type="range" min="0" max="100" value="0" style="width:100%;accent-color:#e03131;margin:0;">
      </div>

      <div class="rpb-title" style="margin-top:4px;">Weather Along the Route</div>
      <div id="rp-legs"></div>
      <div id="rp-footer" class="rpb-footer" style="display:none;"></div>
    `;

    const fuelStatusEl = box.querySelector('#rp-fuel-status');
    const sunCard = box.querySelector('#rp-sun-card');
    const sunText = box.querySelector('#rp-sun-text');
    const alertsEl = box.querySelector('#rp-alerts');
    const simBox = box.querySelector('#rp-sim-box');
    const slider = box.querySelector('#rp-slider');
    const playBtn = box.querySelector('#rp-play');
    const legsEl = box.querySelector('#rp-legs');
    const footerEl = box.querySelector('#rp-footer');
    const fpBox = box.querySelector('#rp-fp-box');

    function getParams() {
      const tankL = Math.max(0, parseFloat(box.querySelector('#rp-fuel-lit').value) || 0);
      const burnLh = Math.max(0.1, parseFloat(box.querySelector('#rp-fuel-burn').value) || 12);
      const spd = Math.max(1, parseFloat(box.querySelector('#rp-spd').value) || 12);
      return { tankL, burnLh, spd };
    }

    function getRouteStats() {
      const { spd, burnLh } = getParams();
      const [hh, mm] = (box.querySelector('#rp-time').value || '12:00').split(':').map(Number);
      const start = new Date(); start.setHours(hh, mm, 0, 0);
      let totalDist = 0, legs = [];
      for (let i = 0; i < wps.length - 1; i++) {
        const { dist, brg } = calcLeg(wps[i], wps[i + 1]);
        totalDist += dist;
        const eta = new Date(start.getTime() + (totalDist / spd) * 3600000);
const diffHours = Math.max(0, Math.floor((eta.getTime() - start.getTime()) / 3600000));
        const hrIdx = Math.min(47, start.getHours() + diffHours);
        const ws = forecast?.w?.hourly?.wind_speed_10m?.[hrIdx];
        const wh = forecast?.m?.hourly?.wave_height?.[hrIdx];
        legs.push({ id: i + 1, from: i + 1, to: i + 2, dist, brg, eta, ws, wh, fuelL: (dist / spd) * burnLh });
      }
      return { spd, burnLh, start, end: new Date(start.getTime() + (totalDist / spd) * 3600000), totalDist, legs };
    }

    function syncActiveRoute(stats) {
      const p = getParams();
      window.__orcaActiveRoute = {
        ...(window.__orcaActiveRoute || {}),
        wps: wps.map(pt => [pt[0], pt[1]]),
        legs: stats.legs,
        totalDist: stats.totalDist,
        spd: stats.spd,
        spdInput: box.querySelector('#rp-spd').value,
        timeInput: box.querySelector('#rp-time').value,
        fuelLitInput: box.querySelector('#rp-fuel-lit').value,
        fuelBurnInput: box.querySelector('#rp-fuel-burn').value,
        fuelState: { reserveRatio, tankL: p.tankL, burnLh: p.burnLh, speedKt: p.spd }
      };
    }

    function updateFuelAndSun(stats) {
      const { tankL, burnLh, spd } = getParams();
      const reserveL = tankL * reserveRatio;
      const usableL = Math.max(0, tankL - reserveL);
      const safeNm = (usableL / burnLh) * spd;
      const maxNm = (tankL / burnLh) * spd;

      if (wps.length > 0) drawFuelCircle(mapa, wps[0], safeNm, maxNm);

      if (wps.length < 2) {
        fuelStatusEl.style.color = '#495057';
        fuelStatusEl.textContent = `Zasięg bezpieczny: ${safeNm.toFixed(1)} NM (maks. ${maxNm.toFixed(1)} NM)`;
        sunCard.style.display = 'none';
        return;
      }

      const neededL = (stats.totalDist / spd) * burnLh;
      const leftL = tankL - neededL;

      if (leftL < 0) {
        fuelStatusEl.style.color = '#c92a2a';
        fuelStatusEl.textContent = `BRAK PALIWA — brakuje ${Math.abs(leftL).toFixed(1)} L (zużycie ${neededL.toFixed(1)} / ${tankL.toFixed(0)} L)`;
      } else if (leftL < reserveL) {
        fuelStatusEl.style.color = '#d9480f';
        fuelStatusEl.textContent = `STARczy NA STYK — naruszasz rezerwę (zostaje ${leftL.toFixed(1)} L, zasięg ${safeNm.toFixed(1)} NM)`;
      } else {
        fuelStatusEl.style.color = '#2b8a3e';
        fuelStatusEl.textContent = `Rezerwa ${Math.round(reserveRatio * 100)}% zachowana (zasięg ${safeNm.toFixed(1)} NM · zostaje ${leftL.toFixed(1)} L)`;
      }

      const sunsetIso = forecast?.w?.daily?.sunset?.[0];
      if (sunsetIso) {
        const sunset = new Date(sunsetIso);
        const ok = stats.end <= sunset;
        sunCard.style.display = 'flex';
        sunText.textContent = ok
          ? `☀️ Powrót przed zachodem słońca (${sunset.toTimeString().slice(0, 5)})`
          : `🌇 ETA po zachodzie słońca (${sunset.toTimeString().slice(0, 5)})`;
        sunCard.querySelector('span:last-child').textContent = ok ? '✔' : '!';
        sunCard.querySelector('span:last-child').style.color = ok ? '#2b8a3e' : '#d9480f';
      }
      syncActiveRoute(stats);
    }

    function renderLegs() {
      const stats = getRouteStats();
      updateFuelAndSun(stats);
      if (wps.length < 2) {
        legsEl.innerHTML = `<div class="rpb-leg-card" style="color:#6c757d;">Klikaj punkty trasy na mapie (wybrano: ${wps.length}).</div>`;
        footerEl.style.display = 'none';
        return;
      }
      const fmtT = d => d.toTimeString().slice(0, 5);
      legsEl.innerHTML = stats.legs.map(l => {
        const wTxt = l.ws != null ? `${Math.round(l.ws)} kt` : '–';
        const fTxt = l.wh != null ? `${l.wh.toFixed(1)} m` : '–';
        const stTxt = l.wh != null && l.wh >= 1.0 ? 'Uwaga: fala' : 'Bezpiecznie';
        const stCol = l.wh != null && l.wh >= 1.0 ? '#d9480f' : '#2b8a3e';
        return `<div class="rpb-leg-card">
          <div class="rpb-leg-hdr">WP${l.from} → WP${l.to}</div>
          <div class="rpb-leg-meta">Namiar: <b>${String(Math.round(l.brg)).padStart(3, '0')}°</b> · Dystans: <b>${l.dist.toFixed(1)} NM</b> · ETA: <b>${fmtT(l.eta)}</b></div>
          <div class="rpb-leg-meta" style="margin-top:2px;">Pogoda: <span style="color:${windColor(l.ws)};font-weight:700;">${wTxt} / ${fTxt}</span> · <span style="color:${stCol};font-weight:700;">${stTxt}</span></div>
        </div>`;
      }).join('');
      footerEl.style.display = 'flex';
      footerEl.innerHTML = `<span>Trasa: ${stats.totalDist.toFixed(1)} NM</span><span>ETA końcowa: ${fmtT(stats.end)}</span>`;
    }

    box.querySelectorAll('#rp-res-pills .rpb-pill').forEach(btn => {
      btn.onclick = () => {
        reserveRatio = parseFloat(btn.dataset.ratio) || (1 / 3);
        box.querySelectorAll('#rp-res-pills .rpb-pill').forEach(b => b.classList.toggle('active', b === btn));
        renderLegs();
      };
    });

    if (mapa) {
      clickHandler = (e) => {
        historyStack.push(wps.map(p => [p[0], p[1]]));
        wps.push([e.lngLat.lng, e.lngLat.lat]);
        drawRoute(mapa);
        renderLegs();
      };
      mapa.on('click', clickHandler);
      if (wps.length) drawRoute(mapa);
    }

box.querySelector('#rp-undo').onclick = () => {
      if (historyStack.length) {
        wps = historyStack.pop();
      } else if (wps.length) {
        wps.pop();
      } else {
        return;
      }
      drawRoute(mapa);
      renderLegs();
    };
    box.querySelector('#rp-rev').onclick = () => {
      if (wps.length < 2) return;
      wps.reverse();
      drawRoute(mapa);
      renderLegs();
    };
box.querySelector('#rp-clear').onclick = () => {
      if (simTimer) { clearInterval(simTimer); simTimer = null; }
      playBtn.textContent = '▶ Odtwórz';
      forecast = null;
      historyStack = [];
      wps = [];
      simBox.style.display = 'none';
      alertsEl.innerHTML = '';
      window.__orcaActiveRoute = null;
      clearMap(mapa);
      renderLegs();
    };
    box.querySelector('#rp-gpx').onclick = () => { if (wps.length >= 2) exportRouteGPX(wps); };

    const fileInp = box.querySelector('#rp-gpx-file');
    box.querySelector('#rp-imp').onclick = () => fileInp.click();
    fileInp.onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const pts = parseGPXText(await f.text());
      if (pts.length >= 2) {
        wps = pts;
        drawRoute(mapa);
        renderLegs();
      }
      fileInp.value = '';
    };

    function buildFloatPlanText() {
      const boat = box.querySelector('#fp-boat').value.trim() || 'Jednostka rekreacyjna';
      const crew = box.querySelector('#fp-crew').value || '1';
      const dest = box.querySelector('#fp-dest').value.trim() || 'Zatoka Gdańska';
      const tel = box.querySelector('#fp-tel').value.trim();
      localStorage.setItem('sk_fp_boat', boat);
      localStorage.setItem('sk_fp_crew', crew);
      localStorage.setItem('sk_fp_tel', tel);
      const { start, end, totalDist } = getRouteStats();
      const fmtT = d => d.toTimeString().slice(0, 5);
      return `⚓ FLOAT PLAN: ${boat} (${crew} os.), start ${fmtT(start)}, cel ${dest}, ${totalDist.toFixed(1)} NM, ETA ${fmtT(end)}. SAR: 984 / +48 58 620 55 51.`;
    }
    box.querySelector('#rp-fp-tgl').onclick = () => { fpBox.style.display = fpBox.style.display === 'none' ? 'block' : 'none'; };
    box.querySelector('#fp-sms').onclick = () => {
      const tel = box.querySelector('#fp-tel').value.trim().replace(/\s+/g, '');
      window.location.href = `sms:${tel}?body=${encodeURIComponent(buildFloatPlanText())}`;
    };
    box.querySelector('#fp-cpy').onclick = () => {
      navigator.clipboard?.writeText(buildFloatPlanText());
      const info = box.querySelector('#fp-msg-info');
      info.style.display = 'block'; info.textContent = '✅ Skopiowano!';
      setTimeout(() => { info.style.display = 'none'; }, 2500);
    };
    box.querySelector('#rp-nav').onclick = () => {
      if (wps.length < 2) return;
      syncActiveRoute(getRouteStats());
      if (typeof window.startNavigationWithRec === 'function') window.startNavigationWithRec(window.__orcaActiveRoute);
      else if (typeof window.openInstruments === 'function') window.openInstruments({ navMode: true });
    };

    function posAndCourseAt(ratio, totalDist, legs) {
      const target = ratio * totalDist;
      let acc = 0;
      for (let i = 0; i < legs.length; i++) {
        const d = legs[i].dist;
        if (acc + d >= target || i === legs.length - 1) {
          const f = d > 0 ? Math.min(1, (target - acc) / d) : 0;
          return {
            pos: [wps[i][0] + (wps[i + 1][0] - wps[i][0]) * f, wps[i][1] + (wps[i + 1][1] - wps[i][1]) * f],
            course: legs[i].brg
          };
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

      box.querySelector('#rp-sim-clock').textContent = `Symulacja ${curTime.toTimeString().slice(0, 5)} · ${((pct / 100) * totalDist).toFixed(1)} NM`;
      box.querySelector('#rp-sim-meta').textContent =
        `Wiatr: ${Math.round(ws)}/${Math.round(wg)} kt ${degToCompass(wdir)} · Fala: ${wh != null ? wh.toFixed(1) + ' m · ' + (wp ? wp.toFixed(1) + 's' : '') : '–'} · ${pct}%`;

      if (!boatMarker) {
        const el = document.createElement('div');
        boatMarker = new maplibregl.Marker({ element: el }).setLngLat(pos).addTo(mapa);
      } else boatMarker.setLngLat(pos);
      boatMarker.getElement().innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" style="transform:rotate(${course}deg);display:block;"><path d="M12 2L20 21L12 16.5L4 21Z" fill="#e03131" stroke="#ffffff" stroke-width="1.3"/></svg>`;

      if (!waveMarker) {
        const wel = document.createElement('div');
        waveMarker = new maplibregl.Marker({ element: wel, offset: [28, -18] }).setLngLat(pos).addTo(mapa);
      } else waveMarker.setLngLat(pos);
      waveMarker.getElement().innerHTML = `<div style="background:#ffffff;border:1px solid #ced4da;border-radius:6px;padding:2px 5px;font-size:10px;font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,.18);"><div style="color:${windColor(ws)};">${Math.round(ws)}kt</div>${wh != null ? `<div style="color:${waveColor(wh)};">${wh.toFixed(1)}m</div>` : ''}</div>`;
    }

    ['#rp-spd', '#rp-fuel-lit', '#rp-fuel-burn', '#rp-time'].forEach(sel => {
      box.querySelector(sel).addEventListener('input', renderLegs);
      box.querySelector(sel).addEventListener('change', renderLegs);
    });

    box.querySelector('#rp-calc').onclick = async () => {
      if (wps.length < 2) return;
      renderLegs();
      const mid = wps[Math.floor(wps.length / 2)];
      alertsEl.innerHTML = `<div class="rpb-card" style="color:#6c757d;">Pobieranie prognozy...</div>`;
      try {
        const u1 = 'https://api.open-meteo.com/v1/forecast';
        const u2 = 'https://marine-api.open-meteo.com/v1/marine';
        const q = `?latitude=${mid[1].toFixed(4)}&longitude=${mid[0].toFixed(4)}&timezone=auto&forecast_days=2`;
        const [wRes, mRes] = await Promise.all([
          fetch(u1 + q + '&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m&daily=sunset&wind_speed_unit=kn').then(r => r.json()),
          fetch(u2 + q + '&hourly=wave_height,wave_direction,wave_period').then(r => r.json())
        ]);
        forecast = { w: wRes, m: mRes };
        alertsEl.innerHTML = '';
      } catch (err) {
        alertsEl.innerHTML = `<div class="rpb-card" style="color:#c92a2a;">Błąd: ${err.message}</div>`;
        return;
      }
      const stats = getRouteStats();
      syncActiveRoute(stats);
      window.__orcaActiveRoute.forecast = forecast;
      window.__orcaActiveRoute.sunsetIso = forecast?.w?.daily?.sunset?.[0] || null;
      renderLegs();
if (simTimer) { clearInterval(simTimer); simTimer = null; }
      playBtn.textContent = '▶ Odtwórz';
      simBox.style.display = 'block'; slider.value = 0; updateSim(0);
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

    const activeRoute = window.__orcaActiveRoute;
    if (activeRoute && Array.isArray(activeRoute.wps) && activeRoute.wps.length >= 2) {
      if (!wps.length) wps = activeRoute.wps.map(p => [p[0], p[1]]);
      if (!forecast && activeRoute.forecast) forecast = activeRoute.forecast;
      if (mapa) drawRoute(mapa);
      renderLegs();
if (forecast) {
        playBtn.textContent = simTimer ? '⏸ Pauza' : '▶ Odtwórz';
        simBox.style.display = 'block';
        updateSim(parseInt(slider.value, 10) || 0);
      }
    } else {
      renderLegs();
    }
  };
})();
// === MODUŁ 2: OKNO POGODOWE 48H + HIPOTERMIA + SŁOŃCE ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'okno-pogodowe');
  if (!mod) return;

  mod.title = 'Pogoda 48h + Hipotermia';

  function ensureWxStyles() {
    if (document.getElementById('sk-wx-compact-css')) return;
    const st = document.createElement('style');
    st.id = 'sk-wx-compact-css';
    st.textContent = `
#ow-body {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(148,163,184,.75) transparent;
  padding-right: 4px;
}
      #ow-body::-webkit-scrollbar { width: 5px; }
      #ow-body::-webkit-scrollbar-track { background: transparent; }
      #ow-body::-webkit-scrollbar-thumb {
        background: rgba(148,163,184,.75);
        border-radius: 999px;
      }
      #ow-body .sk-card {
        padding: 7px 9px !important;
        margin-bottom: 5px !important;
      }
      #ow-body .sk-card:last-child { margin-bottom: 0 !important; }
      #ow-body .sk-card-hdr { margin-bottom: 3px !important; }
    `;
    document.head.appendChild(st);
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

  function hypothermiaInfo(tempC) {
    if (tempC == null) return { col: '#868e96', unc: '–', surv: '–', desc: 'Brak danych temp. wody' };
    if (tempC <= 2) return { col: '#f03e3e', unc: '< 15 min', surv: '15–45 min', desc: 'Ekstremalne wychłodzenie — szok termiczny' };
    if (tempC <= 5) return { col: '#f03e3e', unc: '15–30 min', surv: '30–90 min', desc: 'Bardzo zimna woda — wymagany suchy skafander' };
    if (tempC <= 10) return { col: '#ff922b', unc: '30–60 min', surv: '1–3 godz.', desc: 'Szybkie wychłodzenie organizmu' };
    if (tempC <= 15) return { col: '#fcc419', unc: '1–2 godz.', surv: '1–6 godz.', desc: 'Umiarkowane ryzyko hipotermii' };
    if (tempC <= 20) return { col: '#51cf66', unc: '2–7 godz.', surv: '3–40 godz.', desc: 'Komfortowo, ale długi pobyt wychładza' };
    return { col: '#51cf66', unc: '> 7 godz.', surv: 'Bezpośrednio bezpiecznie', desc: 'Ciepła woda' };
  }

  let ptMarker = null, clickHandler = null;


mod.onClose = (mapa) => {
  if (mapa && clickHandler) { mapa.off('click', clickHandler); clickHandler = null; }
  if (ptMarker) { ptMarker.remove(); ptMarker = null; }
};
  mod.render = (box, mapa) => {
    ensureWxStyles();
    const c = mapa ? mapa.getCenter() : { lat: 54.55, lng: 18.65 };
    let target = [c.lng, c.lat];
    let data = null;

    box.innerHTML = `
      <div id="ow-top-row" style="display:none;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span id="ow-coords" style="font-size:10px;color:#b0b8c4;font-family:monospace;">Punkt: ${target[1].toFixed(3)}°N, ${target[0].toFixed(3)}°E</span>
        <button id="ow-ref" class="sk-btn-pri" style="padding:3px 8px;font-size:10px;">Odśwież 48h</button>
      </div>
      <div id="ow-body"><div class="sk-card" style="color:#b0b8c4;">Pobieranie prognozy morskiej 48h...</div></div>
    `;

    const bodyEl = box.querySelector('#ow-body');
    const coordsEl = box.querySelector('#ow-coords');
    const refBtn = box.querySelector('#ow-ref');

    function setPoint(lngLat) {
      target = [lngLat.lng, lngLat.lat];
      if (coordsEl) coordsEl.textContent = `Punkt: ${target[1].toFixed(3)}°N, ${target[0].toFixed(3)}°E`;
      if (mapa) {
        if (!ptMarker) {
          const el = document.createElement('div');
          el.style.cssText = 'width:14px;height:14px;border-radius:50%;background:#e03131;border:2px solid #fff;box-shadow:0 0 8px rgba(0,0,0,.8);';
          ptMarker = new maplibregl.Marker({ element: el }).setLngLat(target).addTo(mapa);
        } else ptMarker.setLngLat(target);
      }
      loadData();
    }

    if (mapa) {
      clickHandler = (e) => setPoint(e.lngLat);
      mapa.on('click', clickHandler);
      setPoint({ lng: target[0], lat: target[1] });
    } else loadData();

    async function loadData() {
      bodyEl.innerHTML = `<div class="sk-card" style="color:#b0b8c4;">Pobieranie Open-Meteo 48h...</div>`;
      try {
        const u1 = 'https://' + ['api', 'open-meteo', 'com'].join('.') + '/v1/forecast';
        const u2 = 'https://' + ['marine-api', 'open-meteo', 'com'].join('.') + '/v1/marine';
        const q = `?latitude=${target[1].toFixed(4)}&longitude=${target[0].toFixed(4)}&timezone=auto&forecast_days=2`;
        const [wRes, mRes] = await Promise.all([
          fetch(u1 + q + '&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m&daily=sunrise,sunset&wind_speed_unit=kn').then(r => r.json()),
          fetch(u2 + q + '&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature').then(r => r.json())
        ]);
        data = { w: wRes, m: mRes };
        renderForecast();
        if (typeof window.renderWx48Strip === 'function') {
          window.renderWx48Strip(box.parentElement || box);
        }
      } catch (err) {
        bodyEl.innerHTML = `<div class="sk-card" style="color:#f03e3e;">Błąd: ${err.message}</div>`;
      }
    }

    function renderForecast() {
      const nowH = new Date().getHours();

      bodyEl.innerHTML = `
        <div class="sk-card">
          <div class="sk-card-hdr">
            <span id="ow-h-lbl">Teraz</span>
          </div>
          <div id="ow-bar" style="display:flex;gap:1px;height:6px;border-radius:4px;overflow:hidden;margin-bottom:5px;"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;text-align:center;">
            <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;">
              <div style="font-size:9px;color:#b0b8c4;">Wiatr / porywy</div>
              <div id="ow-w" style="font-weight:700;font-size:11px;">–</div>
            </div>
            <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;">
              <div style="font-size:9px;color:#b0b8c4;">Fala / okres</div>
              <div id="ow-f" style="font-weight:700;font-size:11px;">–</div>
            </div>
            <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:3px 4px;">
              <div style="font-size:9px;color:#b0b8c4;">Pow. / Woda</div>
              <div id="ow-t" style="font-weight:700;font-size:11px;color:#ffffff;">–</div>
            </div>
          </div>
          <input id="ow-sl" type="range" min="${nowH}" max="47" value="${nowH}" style="width:100%;accent-color:#e03131;margin:6px 0 0 0;">
        </div>
        <div class="sk-card" id="ow-hypo"></div>
      `;

      const bar = bodyEl.querySelector('#ow-bar');
      for (let h = nowH; h <= 47; h++) {
        const seg = document.createElement('div');
        const wh = data.m?.hourly?.wave_height?.[h];
        const ws = data.w?.hourly?.wind_speed_10m?.[h];
        seg.style.cssText = `flex:1;background:${wh != null ? waveColor(wh) : windColor(ws)};`;
        bar.appendChild(seg);
      }

      const sl = bodyEl.querySelector('#ow-sl');
      function updateHour(idx) {
        const tStr = data.w?.hourly?.time?.[idx] || '';
        const dayTag = idx >= 24 ? 'Jutro' : 'Dziś';
        bodyEl.querySelector('#ow-h-lbl').textContent = `${dayTag} ${tStr.slice(11, 16)}`;

        const ws = data.w?.hourly?.wind_speed_10m?.[idx] ?? 0;
        const wg = data.w?.hourly?.wind_gusts_10m?.[idx] ?? 0;
        const wd = data.w?.hourly?.wind_direction_10m?.[idx] ?? 0;
        const wh = data.m?.hourly?.wave_height?.[idx];
        const wp = data.m?.hourly?.wave_period?.[idx];
        const ta = data.w?.hourly?.temperature_2m?.[idx];
        const tw = data.m?.hourly?.sea_surface_temperature?.[idx];

        const wEl = bodyEl.querySelector('#ow-w');
        wEl.style.color = windColor(ws);
        wEl.textContent = `${Math.round(ws)}/${Math.round(wg)}kt (${Math.round(wd)}°)`;

        const fEl = bodyEl.querySelector('#ow-f');
        fEl.style.color = waveColor(wh);
        fEl.textContent = wh != null ? `${wh.toFixed(1)}m · ${wp ? wp.toFixed(1) + 's' : ''}` : '–';

        bodyEl.querySelector('#ow-t').textContent = `${ta != null ? ta.toFixed(0) + '°' : '–'} / ${tw != null ? tw.toFixed(1) + '°' : '–'}`;

const hp = hypothermiaInfo(tw);
        const hypoEl = bodyEl.querySelector('#ow-hypo');
        hypoEl.style.padding = '5px 8px';
        hypoEl.innerHTML = `
          <div class="sk-card-hdr" style="margin-bottom:2px;font-size:11px;"><span>Hipotermia (woda ${tw != null ? tw.toFixed(1) + '°C' : '–'})</span><span style="color:${hp.col};font-size:10px;">${hp.unc}</span></div>
          <div style="font-size:10px;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Przytomność: <b style="color:${hp.col};">${hp.unc}</b> · Przeżycie: <b>${hp.surv}</b></div>
        `;
      }

      sl.oninput = () => updateHour(parseInt(sl.value, 10));
      updateHour(nowH);
    }

    if (refBtn) refBtn.onclick = loadData;
  };
})();
// === MODUŁ 3: PORTY WYBRZEŻA PL (OD WSCHODU DO ZACHODU + POGODA +12H) ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'porty-pl');
  if (!mod) return;

  // Ułożone ściśle geograficznie od wschodu (19.52°E) do zachodu (14.26°E)
  const PORTS = [
    { n: 'Tolkmicko / Frombork (Zalew Wiślany)', lat: 54.3245, lon: 19.5245, d: '1,8 – 2,4 m', vhf: 'Kanał 71 (Bosmanat)', tel: '+48 55 231 61 52', fuel: false, slip: true, warn: 'Małe głębokości w podejściu (uwaga na stan wody przy cofce/odpływie wiatrowym).' },
    { n: 'Krynica Morska (Port Jachtowy)', lat: 54.3745, lon: 19.4465, d: '2,0 – 2,5 m', vhf: 'Kanał 71 (Bosmanat)', tel: '+48 55 247 60 88', fuel: false, slip: true, warn: 'Zalew Wiślany: płycizny i sieci rybackie poza torami! Przy silnym SW krótka, wysoka fala.' },
    { n: 'Hel (Port Rybacki i Marina)', lat: 54.6025, lon: 18.7985, d: '3,5 – 5,0 m', vhf: 'Kanał 10 (Bosmanat)', tel: '+48 58 675 06 16', fuel: true, slip: true, warn: 'Silne prądy wzdłuż cypla przy wiatrach W/E. Wejście od SW — uważać na płyciznę przy falochronie.' },
    { n: 'Gdańsk (Marina Szafarnia / Górki Zach.)', lat: 54.3685, lon: 18.7765, d: '3,0 – 4,5 m', vhf: 'Kanał 14 (Kapitanat)', tel: '+48 58 343 05 10', fuel: true, slip: true, warn: 'Górki Zachodnie: świetne schronienie sztormowe. W Martwej Wiśle uwaga na ruch statków i mosty.' },
    { n: 'Jastarnia (Port / Marina)', lat: 54.6952, lon: 18.6788, d: '2,5 – 3,5 m', vhf: 'Kanał 10 (Bosmanat)', tel: '+48 58 675 20 97', fuel: false, slip: true, warn: 'Wąski tor podejściowy przez mielizny Zatoki Puckiej (trzymać się pław!). Przy S > 6 Bft fala w wejściu.' },
    { n: 'Sopot (Marina przy Molo)', lat: 54.4442, lon: 18.5748, d: '2,5 – 3,5 m', vhf: 'Kanał 71 (Bosmanat)', tel: '+48 58 551 00 41', fuel: false, slip: false, warn: 'Uwaga przy silnym wietrze E–NE > 6 Bft — odbita fala przy ostrodze mola.' },
    { n: 'Gdynia (Marina / Basen Prezydenta)', lat: 54.5178, lon: 18.5495, d: '3,5 – 4,5 m', vhf: 'Kanał 12 (VTS Zatoka)', tel: '+48 58 620 50 01', fuel: true, slip: true, warn: 'Bezpieczne wejście przy każdej pogodzie. Zgłoszenie do VTS przy przecinaniu toru do Portu Gdynia.' },
    { n: 'Władysławowo (Port)', lat: 54.7965, lon: 18.4215, d: '4,0 – 5,5 m', vhf: 'Kanał 10 (Kapitanat)', tel: '+48 58 674 05 26', fuel: true, slip: true, warn: 'KRYTYCZNE: Przy wiatrach N–NE > 6 Bft silne zapiaszczenie i łamiąca się fala w główkach!' },
    { n: 'Puck (Marina / Port Rybacki)', lat: 54.7218, lon: 18.4142, d: '2,0 – 2,8 m', vhf: 'Kanał 10 (Bosmanat)', tel: '+48 58 673 20 82', fuel: false, slip: true, warn: 'Płytki tor podejściowy (Rybitwia Mielizna!). Wchodzić wyłącznie w dzień lub przy dobrej widoczności.' },
    { n: 'Łeba (Marina / Port Jachtowy)', lat: 54.7668, lon: 17.5528, d: '2,5 – 3,5 m', vhf: 'Kanał 12 (Bosmanat)', tel: '+48 59 866 15 24', fuel: true, slip: true, warn: 'KRYTYCZNE: Przy wiatrach W–NW–N > 5–6 Bft niebezpieczny przybój na rewie oraz silny prąd rzeki Łeby.' },
    { n: 'Ustka (Port / Marina)', lat: 54.5882, lon: 16.8545, d: '3,5 – 4,5 m', vhf: 'Kanał 12 (Kapitanat)', tel: '+48 59 814 44 30', fuel: true, slip: true, warn: 'Przy NW–N > 6 Bft wysoka fala w awanporcie i silny prąd wyjściowy Słupi. Obok poligon wojskowy!' },
    { n: 'Darłowo (Darłówko)', lat: 54.4415, lon: 16.3775, d: '3,5 – 4,5 m', vhf: 'Kanał 12 (Kapitanat)', tel: '+48 94 314 26 83', fuel: true, slip: true, warn: 'Przy silnym NW–N > 6 Bft przybój na podejściu. Most rozsuwany otwierany o pełnych godzinach.' },
    { n: 'Kołobrzeg (Marina Solna)', lat: 54.1865, lon: 15.5515, d: '3,5 – 4,5 m', vhf: 'Kanał 12 (Kapitanat)', tel: '+48 94 352 27 03', fuel: true, slip: true, warn: 'Najlepszy port schronienia na wybrzeżu środkowym, ale przy N–NW > 7 Bft silny przybój przed główkami.' },
    { n: 'Dziwnów (Marina)', lat: 54.0275, lon: 14.7315, d: '3,0 – 4,0 m', vhf: 'Kanał 10 (Kapitanat)', tel: '+48 91 381 32 30', fuel: true, slip: true, warn: 'UWAGA: Bardzo silny prąd w cieśninie Dziwny (do 3–4 kt!). Przy N > 5 Bft łamiąca się fala przed główkami.' },
    { n: 'Szczecin (North East Marina / Gocław)', lat: 53.4255, lon: 14.5685, d: '3,0 – 4,5 m', vhf: 'Kanał 69 (VTS Szczecin)', tel: '+48 91 440 35 23', fuel: true, slip: true, warn: 'Obowiązkowe zasady ruchu na torze wodnym Szczecin–Świnoujście (nie utrudniać drogi statkom).' },
    { n: 'Trzebież (Marina / Port)', lat: 53.6605, lon: 14.5135, d: '2,5 – 3,5 m', vhf: 'Kanał 10 (Kapitanat)', tel: '+48 91 312 81 84', fuel: true, slip: true, warn: 'Zalew Szczeciński: krótka, stroma fala przy silnym wietrze. Trzymać się pław toru podejściowego.' },
    { n: 'Świnoujście (Basen Północny)', lat: 53.9185, lon: 14.2655, d: '3,5 – 4,5 m', vhf: 'Kanał 12 (VTS Świnoujście)', tel: '+48 91 321 49 17', fuel: true, slip: true, warn: 'Duży ruch promów i statków morskich — obowiązkowy nasłuch VTS na kanale 12! Silne prądy w Świnie.' }
  ];

  function waveColor(h) {
    if (h == null) return '#868e96';
    if (h < 0.5) return '#51cf66';
    if (h < 1.0) return '#fcc419';
    if (h < 1.5) return '#ff922b';
    if (h < 2.5) return '#f03e3e';
    return '#862e9c';
  }

  function wmoDesc(c) {
    if (c == null) return '–';
    if (c === 0) return '☀️ Bezchmurnie';
    if (c <= 3) return '⛅ Zachmurzenie';
    if (c === 45 || c === 48) return '🌫️ Mgła';
    if (c >= 51 && c <= 67) return '🌧️ Deszcz';
    if (c >= 71 && c <= 77) return '❄️ Śnieg';
    if (c >= 80 && c <= 82) return '🌦️ Przelotny deszcz';
    if (c >= 95) return '⛈️ Burza';
    return '☁️ Pochmurno';
  }

  let portMarker = null;
  mod.onClose = () => { if (portMarker) { portMarker.remove(); portMarker = null; } };
  mod.render = (box, mapa) => {
    const defIdx = PORTS.findIndex(p => p.n.startsWith('Gdynia'));
    box.innerHTML = `
      <div style="margin-bottom:6px;">
        <span class="sk-lbl">Wybierz port (od wschodu E → do zachodu W)</span>
        <select id="pt-sel" class="sk-sel">
          ${PORTS.map((p, i) => `<option value="${i}" ${i === defIdx ? 'selected' : ''}>${p.n}</option>`).join('')}
        </select>
      </div>
      <div id="pt-card"></div>
    `;

    const sel = box.querySelector('#pt-sel');
    const cardEl = box.querySelector('#pt-card');

    async function showPort(idx, fly = true) {
      const p = PORTS[idx];
      if (!p) return;

      if (mapa && fly) {
        mapa.flyTo({ center: [p.lon, p.lat], zoom: 13 });
        if (portMarker) portMarker.remove();
        const el = document.createElement('div');
        el.style.cssText = 'background:#14171f;border:2px solid #e03131;color:#fff;border-radius:8px;padding:3px 7px;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.85);';
        el.textContent = '⚓ ' + p.n.split(' (')[0];
        portMarker = new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(mapa);
      }

      cardEl.innerHTML = `
        <div class="sk-card">
          <div class="sk-card-hdr">
            <span>${p.n}</span>
            <span style="font-size:10px;color:#51cf66;white-space:nowrap;">Głęb. ${p.d}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#ffffff;margin-bottom:4px;">
            <span>📻 <b>${p.vhf}</b></span>
            <span>📞 <a href="tel:${p.tel.replace(/\s+/g, '')}" style="color:#ffffff;text-decoration:underline;">${p.tel}</a></span>
          </div>
          <div style="font-size:10px;color:#fca5a5;line-height:1.35;margin-bottom:5px;">⚠️ ${p.warn}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:#b0b8c4;">${p.fuel ? '⛽ Paliwo' : '🚫 Brak paliwa'} · ${p.slip ? '🚤 Slip' : 'Brak slipu'}</span>
            <button id="pt-center" class="sk-btn-pri" style="padding:3px 8px;font-size:10px;">Centruj mapę</button>
          </div>
        </div>
        <div class="sk-card" id="pt-wx"><div style="color:#b0b8c4;font-size:10px;">Pobieranie pogody dla portu...</div></div>
      `;

      cardEl.querySelector('#pt-center').onclick = () => showPort(idx, true);

      try {
        const u1 = 'https://' + ['api', 'open-meteo', 'com'].join('.') + '/v1/forecast';
        const u2 = 'https://' + ['marine-api', 'open-meteo', 'com'].join('.') + '/v1/marine';
        const q = `?latitude=${p.lat}&longitude=${p.lon}&timezone=auto&forecast_days=2`;
        const [wRes, mRes] = await Promise.all([
          fetch(u1 + q + '&hourly=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m&wind_speed_unit=kn').then(r => r.json()),
          fetch(u2 + q + '&hourly=wave_height,wave_period').then(r => r.json())
        ]);

        const h0 = new Date().getHours();
        const h12 = Math.min(47, h0 + 12);
        const t12 = (wRes.hourly?.time?.[h12] || '').slice(11, 16);

        const slot = (h, label) => {
          const temp = wRes.hourly?.temperature_2m?.[h];
          const prec = wRes.hourly?.precipitation?.[h] ?? 0;
          const code = wRes.hourly?.weather_code?.[h];
          const ws = wRes.hourly?.wind_speed_10m?.[h] ?? 0;
          const wg = wRes.hourly?.wind_gusts_10m?.[h] ?? 0;
          const wd = wRes.hourly?.wind_direction_10m?.[h] ?? 0;
          const wh = mRes.hourly?.wave_height?.[h];
          const wp = mRes.hourly?.wave_period?.[h];
          const fCol = waveColor(wh);
          return `
            <div style="background:#14171f;border:1px solid #2b3340;border-radius:6px;padding:5px 6px;">
              <div style="font-size:10px;font-weight:700;color:#ffffff;margin-bottom:3px;border-bottom:1px solid #2b3340;padding-bottom:2px;">${label}</div>
              <div style="font-size:10px;color:#ffffff;">${wmoDesc(code)}</div>
              <div style="font-size:10px;color:#b0b8c4;margin:2px 0;">Temp: <b style="color:#fff;">${temp != null ? temp.toFixed(0) + '°C' : '–'}</b> · Opad: <b style="color:#fff;">${prec.toFixed(1)}mm</b></div>
              <div style="font-size:10px;color:#b0b8c4;">Wiatr: <b style="color:#fff;">${Math.round(ws)}/${Math.round(wg)}kt</b> (${Math.round(wd)}°)</div>
              <div style="font-size:10px;color:#b0b8c4;">Fala: <b style="color:${fCol};">${wh != null ? wh.toFixed(1) + 'm' : 'brak'}</b> ${wp ? '(' + wp.toFixed(1) + 's)' : ''}</div>
            </div>
          `;
        };

        cardEl.querySelector('#pt-wx').innerHTML = `
          <div class="sk-card-hdr"><span>Pogoda w porcie</span><span style="font-size:9px;color:#b0b8c4;">Teraz vs +12h</span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            ${slot(h0, 'Teraz')}
            ${slot(h12, `Za 12h (${t12})`)}
          </div>
        `;
      } catch (err) {
        cardEl.querySelector('#pt-wx').innerHTML = `<div style="color:#f03e3e;font-size:10px;">Brak danych pogodowych: ${err.message}</div>`;
      }
    }

    sel.onchange = () => showPort(parseInt(sel.value, 10), true);
    showPort(defIdx >= 0 ? defIdx : 0, false);
  };
})();
// === MODUŁ 4: SZYBKIE ŚCIĄGI (ŚWIATŁA COLREG + DŹWIĘKI + IALA + BEAUFORT) ===
// === MODUŁ 4: SZYBKIE ŚCIĄGI WIZUALNE (COLREG + IALA SVG + DŹWIĘKI + BEAUFORT) ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'colreg-lights');
  if (!mod) return;

  const C = { w: '#ffffff', r: '#ef4444', g: '#22c55e', y: '#eab308', b: '#3b82f6' };

  const LIGHTS = [
    { cols: ['w', 'r', 'g'], n: 'Statek mechaniczny < 50 m (dziób)', badge: 'Manewr obustronny', bcol: '#ff922b', d: 'Jedno białe masztowe + czerwone i zielone burtowe. Idzie wprost — obie jednostki w prawo.', pts: [[50, 24, 'w'], [28, 70, 'r'], [72, 70, 'g']] },
    { cols: ['w', 'r', 'g'], n: 'Statek mechaniczny ≥ 50 m (dziób)', badge: 'Manewr obustronny', bcol: '#ff922b', d: 'Dwa białe masztowe (przednie niżej, tylne wyżej) + czerwone i zielone burtowe.', pts: [[50, 18, 'w'], [50, 38, 'w'], [26, 74, 'r'], [74, 74, 'g']] },
    { cols: ['r', 'g'], n: 'Jacht żaglowy (dziób / burta)', badge: 'Ma pierwszeństwo', bcol: '#51cf66', d: 'Tylko światła burtowe (bez masztowego). Statek mechaniczny ustępuje żaglowcowi!', pts: [[30, 55, 'r'], [70, 55, 'g']] },
    { cols: ['r', 'g'], n: 'Żaglowiec (światła na topie masztu)', badge: 'Ma pierwszeństwo', bcol: '#51cf66', d: 'Czerwone nad zielonym na szczycie masztu (dodatkowe światła żaglowca).', pts: [[50, 30, 'r'], [50, 70, 'g']] },
    { cols: ['g', 'g', 'g'], n: 'Trałowiec (oczyszczanie z min!)', badge: 'NIE ZBLIŻAĆ SIĘ < 1000 m', bcol: '#f03e3e', d: 'Trzy zielone światła w układzie trójkąta (lub 3 czarne kule w dzień). Niebezpieczeństwo wybuchu!', pts: [[50, 22, 'g'], [26, 68, 'g'], [74, 68, 'g']] },
    { cols: ['g', 'w'], n: 'Statek rybacki trałujący (włok)', badge: 'Ma pierwszeństwo', bcol: '#51cf66', d: 'Zielone nad białym dookoła widnokręgu (+ burtowe gdy idzie przez wodę). Ustąp z drogi!', pts: [[50, 30, 'g'], [50, 70, 'w']] },
    { cols: ['r', 'w'], n: 'Statek rybacki (sieci / wędy)', badge: 'Ma pierwszeństwo', bcol: '#51cf66', d: 'Czerwone nad białym. Dodatkowe białe wskazuje kierunek wystawionych sieci > 150 m.', pts: [[42, 30, 'r'], [42, 70, 'w'], [74, 50, 'w']] },
    { cols: ['r', 'r'], n: 'Bez możliwości manewrowania (NUC)', badge: 'Absolutne pierwszeństwo', bcol: '#f03e3e', d: 'Dwa czerwone w pionie (awaria steru/silnika). Omijać szerokim łukiem!', pts: [[50, 30, 'r'], [50, 70, 'r']] },
    { cols: ['r', 'w', 'r'], n: 'Ograniczony zdolnością manewrową (RAM)', badge: 'Ma pierwszeństwo', bcol: '#f03e3e', d: 'Czerwone–Białe–Czerwone w pionie (prace podwodne, stawiacz pław, kablowiec).', pts: [[50, 20, 'r'], [50, 50, 'w'], [50, 80, 'r']] },
    { cols: ['r', 'w', 'r', 'g'], n: 'Pogłębiarka / prace podwodne z przejściem', badge: 'Przechodź po ZIELONEJ', bcol: '#51cf66', d: 'Czerwone-Białe-Czerwone + 2 czerwone (strona zablokowana) i 2 zielone (strona bezpieczna).', pts: [[50, 20, 'r'], [50, 50, 'w'], [50, 80, 'r'], [22, 35, 'r'], [22, 65, 'r'], [78, 35, 'g'], [78, 65, 'g']] },
    { cols: ['r', 'r', 'r'], n: 'Ograniczony zanurzeniem (CBD)', badge: 'Nie utrudniać przejścia', bcol: '#f03e3e', d: 'Trzy czerwone w pionie (duży zbiornikowiec/kontenerowiec w torze wodnym).', pts: [[50, 20, 'r'], [50, 50, 'r'], [50, 80, 'r']] },
    { cols: ['w', 'r'], n: 'Statek pilotowy w służbie', badge: 'Uwaga: pilot', bcol: '#fcc419', d: 'Białe nad czerwonym na szczycie masztu („Biała czapka, czerwony nos”).', pts: [[50, 30, 'w'], [50, 70, 'r']] },
    { cols: ['y', 'w'], n: 'Holownik (zestaw holowniczy)', badge: 'Uważaj na linę holu!', bcol: '#ff922b', d: 'Żółte nad białym na rufie + 2 białe masztowe (lub 3 białe gdy długość holu > 200 m).', pts: [[34, 24, 'w'], [34, 48, 'w'], [66, 36, 'y'], [66, 72, 'w']] },
    { cols: ['y', 'r', 'g'], n: 'Poduszkowiec w stanie bezwypornościowym', badge: 'Duża prędkość!', bcol: '#fcc419', d: 'Żółte światło błyskowe dookoła widnokręgu + światła burtowe i masztowe.', pts: [[50, 18, 'y'], [50, 40, 'w'], [28, 72, 'r'], [72, 72, 'g']] },
    { cols: ['b'], n: 'Jednostka służb (Policja / SAR / SG)', badge: 'Ustąp z drogi', bcol: '#3b82f6', d: 'Niebieskie światło błyskowe dookoła widnokręgu.', pts: [[50, 50, 'b']] },
    { cols: ['w'], n: 'Statek na kotwicy / mała łódź (< 7 m)', badge: 'Obserwuj', bcol: '#8b949e', d: 'Pojedyncze białe światło dookoła widnokręgu (statki ≥ 50 m mają dwa białe: dziób wyżej).', pts: [[50, 50, 'w']] }
  ];

  // Rysunek SVG pławy IALA z pasami kolorów, znakiem szczytowym i migającym światłem
  function ialaSvg(type) {
    const map = {
      N: { top: '▲', bot: '▲', bands: ['#111111', '#eab308'], lcol: '#ffffff', anim: '0.35s' },
      E: { top: '▲', bot: '▼', bands: ['#111111', '#eab308', '#111111'], lcol: '#ffffff', anim: '1.1s' },
      S: { top: '▼', bot: '▼', bands: ['#eab308', '#111111'], lcol: '#ffffff', anim: '1.8s' },
      W: { top: '▼', bot: '▲', bands: ['#eab308', '#111111', '#eab308'], lcol: '#ffffff', anim: '0.7s' },
      DANGER: { top: '●', bot: '●', bands: ['#111111', '#ef4444', '#111111'], lcol: '#ffffff', anim: '0.9s' },
      PORT: { top: '■', bot: '', bands: ['#ef4444'], lcol: '#ef4444', anim: '1.3s' },
      STBD: { top: '▲', bot: '', bands: ['#22c55e'], lcol: '#22c55e', anim: '1.3s' },
      SPEC: { top: '✖', bot: '', bands: ['#eab308'], lcol: '#eab308', anim: '1.5s' }
    }[type];
    const h = 28 / map.bands.length;
    const rects = map.bands.map((col, i) => `<rect x="15" y="${24 + i * h}" width="14" height="${h}" fill="${col}"/>`).join('');
    return `<svg viewBox="0 0 44 56" width="44" height="56" style="background:#0d1017;border:1px solid #2b3340;border-radius:7px;flex-shrink:0;">
      <circle cx="22" cy="7" r="4" fill="${map.lcol}">
        <animate attributeName="opacity" values="1;0.1;1" dur="${map.anim}" repeatCount="indefinite"/>
      </circle>
      <text x="22" y="16" text-anchor="middle" fill="#e6edf3" font-size="8" font-weight="bold">${map.top}</text>
      <text x="22" y="23" text-anchor="middle" fill="#e6edf3" font-size="8" font-weight="bold">${map.bot}</text>
      ${rects}
      <rect x="14" y="24" width="16" height="28" fill="none" stroke="#94a3b8" stroke-width="0.8"/>
      <path d="M8 52 Q22 49 36 52" stroke="#38bdf8" stroke-width="1.5" fill="none"/>
    </svg>`;
  }

  let actx = null;
  function playTone(pat) {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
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
    let mode = 'lights';
    let selCols = [];

    box.innerHTML = `
      <div class="sk-card-hdr" style="margin-bottom:6px;">
        <span>Wybierz rodzaj ściągi:</span>
        <span style="font-size:10px;color:#e03131;">COLREG / IALA-A</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:8px;">
        <button class="sk-tab active" data-m="lights">💡 Światła COLREG</button>
        <button class="sk-tab" data-m="iala">🛟 Znaki IALA A</button>
        <button class="sk-tab" data-m="sound">🔊 Dźwięki (Mgła)</button>
        <button class="sk-tab" data-m="bft">🌬️ Skala Beauforta</button>
        <button class="sk-tab" data-m="vts" style="grid-column:span 2;">🚢 Zasady VTS i TSS (Zatoka / Świnoujście)</button>
      </div>
      <div id="cg-view"></div>
    `;

    const viewEl = box.querySelector('#cg-view');

    function drawLights() {
      const btns = [
        ['w', 'Białe', '#ffffff'],
        ['r', 'Czerwone', '#ef4444'],
        ['g', 'Zielone', '#22c55e'],
        ['y', 'Żółte', '#eab308'],
        ['b', 'Niebieskie', '#3b82f6']
      ];

      const list = selCols.length === 0
        ? []
        : LIGHTS.filter(item => selCols.every(c => item.cols.includes(c)));

      viewEl.innerHTML = `
        <div style="font-size:10px;color:#b0b8c4;margin-bottom:5px;">Kliknij kolory świateł, które widzisz na horyzoncie:</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;">
          ${btns.map(([k, lbl, hex]) => {
            const on = selCols.includes(k);
            return `<button class="cg-cbtn" data-c="${k}" style="display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:14px;border:1px solid ${on ? '#e03131' : '#364152'};background:${on ? 'rgba(224,49,49,0.25)' : '#1b202b'};color:#ffffff;font-size:11px;cursor:pointer;">
              <span style="width:8px;height:8px;border-radius:50%;background:${hex};box-shadow:0 0 5px ${hex};"></span>${lbl}
            </button>`;
          }).join('')}
          ${selCols.length ? `<button id="cg-rst" style="padding:4px 8px;border-radius:14px;border:1px solid #364152;background:#232936;color:#ffffff;font-size:10px;cursor:pointer;">Wyczyść</button>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${selCols.length === 0
            ? `<div class="sk-card" style="color:#8b949e;text-align:center;padding:12px;">Wybierz powyżej kolor lub kombinację kolorów świateł, aby zobaczyć pasujące jednostki.</div>`
            : list.length
              ? list.map(it => `
                <div class="sk-card" style="display:flex;gap:9px;align-items:center;margin-bottom:0;padding:6px 8px;">
                  <div style="position:relative;width:44px;height:44px;border-radius:7px;background:#0d1017;border:1px solid #2b3340;flex-shrink:0;">
                    ${it.pts.map(([x, y, col]) => `<span style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);width:7px;height:7px;border-radius:50%;background:${C[col]};box-shadow:0 0 6px ${C[col]};"></span>`).join('')}
                  </div>
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:11px;color:#ffffff;margin-bottom:2px;">${it.n}</div>
                    <span style="display:inline-block;font-size:9px;font-weight:700;padding:1px 6px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid ${it.bcol};color:${it.bcol};margin-bottom:2px;">${it.badge}</span>
                    <div style="font-size:10px;color:#b0b8c4;line-height:1.3;">${it.d}</div>
                  </div>
                </div>
              `).join('')
              : `<div class="sk-card" style="color:#ff922b;">Brak układu świateł łączącego wybrane kolory w COLREG.</div>`}
        </div>
      `;

      viewEl.querySelectorAll('.cg-cbtn').forEach(b => {
        b.onclick = () => {
          const k = b.dataset.c;
          selCols = selCols.includes(k) ? selCols.filter(x => x !== k) : [...selCols, k];
          drawLights();
        };
      });
      const rst = viewEl.querySelector('#cg-rst');
      if (rst) rst.onclick = () => { selCols = []; drawLights(); };
    }

    function drawIala() {
      const marks = [
        { t: 'N', n: 'NORTH (N) — Północny', p: 'Przechodź po PÓŁNOCNEJ stronie', d: 'Pasy: Czarny u góry, Żółty na dole (▲▲) · Światło: Białe ciągłe szybkie (VQ / Q).' },
        { t: 'E', n: 'EAST (E) — Wschodni', p: 'Przechodź po WSCHODNIEJ stronie', d: 'Pasy: Czarny–Żółty–Czarny (▲▼) · Światło: Białe 3 błyski co 5s/10s (jak godz. 3).' },
        { t: 'S', n: 'SOUTH (S) — Południowy', p: 'Przechodź po POŁUDNIOWEJ stronie', d: 'Pasy: Żółty u góry, Czarny na dole (▼▼) · Światło: Białe 6 błysków + 1 długi (godz. 6).' },
        { t: 'W', n: 'WEST (W) — Zachodni', p: 'Przechodź po ZACHODNIEJ stronie', d: 'Pasy: Żółty–Czarny–Żółty (▼▲) · Światło: Białe 9 błysków co 10s/15s (jak godz. 9).' },
        { t: 'DANGER', n: 'Odosobnione niebezpieczeństwo', p: 'Omijaj szerokim łukiem!', d: 'Pasy: Czarny w czerwone pasy (●● dwie kule) · Światło: Białe 2 błyski Fl(2)W.' },
        { t: 'PORT', n: 'Lewa strona toru (IALA A)', p: 'Zostaw po LEWEJ (wchodząc z morza)', d: 'Kolor: Czerwony (walec) · Światło: Czerwone błyskowe/izofazowe.' },
        { t: 'STBD', n: 'Prawa strona toru (IALA A)', p: 'Zostaw po PRAWEJ (wchodząc z morza)', d: 'Kolor: Zielony (stożek) · Światło: Zielone błyskowe/izofazowe.' },
        { t: 'SPEC', n: 'Znak specjalny (strefa / rurociąg)', p: 'Sprawdź mapę / zakaz kotwiczenia', d: 'Kolor: Żółty (znak szczytowy ✖) · Światło: Żółte błyskowe Fl.Y.' }
      ];
      viewEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:5px;">
        ${marks.map(m => `
          <div class="sk-card" style="display:flex;gap:9px;align-items:center;margin-bottom:0;padding:6px 8px;">
            ${ialaSvg(m.t)}
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;font-size:11px;color:#ffffff;">${m.n}</div>
              <div style="font-size:10px;font-weight:700;color:#51cf66;margin:2px 0;">➡ ${m.p}</div>
              <div style="font-size:10px;color:#b0b8c4;line-height:1.3;">${m.d}</div>
            </div>
          </div>
        `).join('')}
      </div>`;
    }

    function drawSound() {
      const snds = [
        { c: '—', p: ['L'], t: '1 długi (co 2 min)', d: 'Mgła: statek mechaniczny posuwający się po wodzie.' },
        { c: '— —', p: ['L', 'L'], t: '2 długie (co 2 min)', d: 'Mgła: statek mechaniczny zatrzymany.' },
        { c: '— • •', p: ['L', 'S', 'S'], t: '1 długi + 2 krótkie', d: 'Mgła: żaglowiec, rybacki, NUC, RAM, CBD, holownik.' },
        { c: '•', p: ['S'], t: '1 krótki (manewr)', d: 'Zmieniam kurs w PRAWO.' },
        { c: '• •', p: ['S', 'S'], t: '2 krótkie (manewr)', d: 'Zmieniam kurs w LEWO.' },
        { c: '• • •', p: ['S', 'S', 'S'], t: '3 krótkie (manewr)', d: 'Maszyny pracują WSTECZ.' },
        { c: '• • • • •', p: ['S', 'S', 'S', 'S', 'S'], t: '5 krótkich (uwaga!)', d: 'Wątpliwość co do zamiarów / zagrożenie kolizją!' }
      ];
      viewEl.innerHTML = snds.map((s, i) => `
        <div class="sk-card" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;">
          <div><b style="color:#ffffff;">${s.c} · ${s.t}</b><div style="font-size:10px;color:#b0b8c4;">${s.d}</div></div>
          <button class="sk-btn-pri cg-play" data-i="${i}" style="padding:4px 8px;font-size:10px;">🔊</button>
        </div>
      `).join('');
      viewEl.querySelectorAll('.cg-play').forEach(b => b.onclick = () => playTone(snds[b.dataset.i].p));
    }

    function drawBft() {
      const bft = [
        { b: '0–3 Bft (0–10 kt)', w: 'Fala 0–0,6 m', k: '#51cf66', d: 'Komfortowe warunki na otwarte morze.' },
        { b: '4 Bft (11–16 kt)', w: 'Fala ~1,0 m', k: '#fcc419', d: 'Umiarkowany wiatr, białe grzywacze. Dobre warunki.' },
        { b: '5 Bft (17–21 kt)', w: 'Fala ~2,0 m', k: '#ff922b', d: 'Stroma bałtycka fala — małe łodzie mokre.' },
        { b: '6 Bft (22–27 kt)', w: 'Fala ~3,0 m', k: '#f03e3e', d: 'Ostrzeżenie dla małych jednostek! Trudne wejścia do portów.' },
        { b: '7+ Bft (≥ 28 kt)', w: 'Fala ≥ 4,0 m', k: '#862e9c', d: 'Sztorm — zakaz wychodzenia z portu!' }
      ];
      viewEl.innerHTML = bft.map(x => `<div class="sk-card" style="border-left:3px solid ${x.k};padding:6px 8px;"><div style="display:flex;justify-content:space-between;"><b style="color:${x.k};">${x.b}</b><span style="color:#fff;">${x.w}</span></div><div style="font-size:10px;color:#b0b8c4;">${x.d}</div></div>`).join('');
    }
    function drawVts() {
      const rules = [
        { t: 'Przecinanie toru TSS (Prawidło 10 COLREG)', c: '#f03e3e', d: 'Tor wodny statków morskich przecinaj ZAWSZE pod kątem prostym (90°) względem kierunku ruchu statków — nigdy na skos ani wzdłuż toru!' },
        { t: 'VTS Zatoka Gdańska — Kanał 12 UKF', c: '#339af0', d: 'Obowiązkowe zgłoszenie przed wejściem na tor podejściowy do Portu Gdynia i Gdańska dla jednostek > 20 m oraz przy ograniczonej widzialności.' },
        { t: 'VTS Świnoujście / Szczecin — Kanał 12 / 69 UKF', c: '#339af0', d: 'Tor wodny Świnoujście–Szczecin: całkowity zakaz kotwiczenia w torze, obowiązek ustępowania dużym statkom (CBD) i stały nasłuch UKF.' },
        { t: 'Strefy zakazu wokół infrastruktury (Oksywie / Naftoport)', c: '#ff922b', d: 'Bezwzględny zakaz wpływania i kotwiczenia w strefach ochronnych portów wojennych (Oksywie, Hel) oraz terminalu Naftoport (promień 500 m).' },
        { t: 'Ważne kanały UKF (Wybrzeże PL)', c: '#51cf66', d: 'Ch 16: Wywołanie i bezpieczeństwo (DSC) · Ch 12: VTS Zatoka / Świnoujście · Ch 14: Kapitanat Gdynia / Gdańsk · Ch 10: Bosmanat Hel / Jastarnia / Puck / Władysławowo.' }
      ];
      viewEl.innerHTML = rules.map(r => `
        <div class="sk-card" style="border-left:3px solid ${r.c};padding:6px 8px;">
          <div style="font-weight:700;font-size:11px;color:#ffffff;margin-bottom:2px;">${r.t}</div>
          <div style="font-size:10px;color:#b0b8c4;line-height:1.35;">${r.d}</div>
        </div>
      `).join('');
    }

        box.querySelectorAll('.sk-tab').forEach(b => {
      b.onclick = () => {
        box.querySelectorAll('.sk-tab').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        mode = b.dataset.m;
        if (mode === 'lights') drawLights();
        else if (mode === 'iala') drawIala();
        else if (mode === 'sound') drawSound();
        else if (mode === 'bft') drawBft();
        else if (mode === 'vts') drawVts();
      };
    });

    drawLights();
  };
})();

// === MODUŁ 5: KALKULATOR NAWIGACYJNY + KONWERTER MGRS (GRID) ↔ φ/λ ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'nav-calc');
  if (!mod) return;

  // --- Matematyka WGS84 <-> UTM <-> MGRS ---
  const A = 6378137.0, F = 1 / 298.257223563, E2 = F * (2 - F), EP2 = E2 / (1 - E2), K0 = 0.9996;
  const BANDS = 'CDEFGHJKLMNPQRSTUVWX';
  const E100K = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'];
  const N100K = ['ABCDEFGHJKLMNPQRSTUV', 'FGHJKLMNPQRSTUVABCDE'];

  function latLonToMgrs(lat, lon) {
    if (lat < -80 || lat > 84) return 'Poza zakresem MGRS';
    const zone = Math.floor((lon + 180) / 6) + 1;
    const lon0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180;
    const N = A / Math.sqrt(1 - E2 * Math.sin(phi) ** 2);
    const T = Math.tan(phi) ** 2, C = EP2 * Math.cos(phi) ** 2, Al = Math.cos(phi) * (lam - lon0);
    const M = A * ((1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256) * phi
      - (3 * E2 / 8 + 3 * E2 ** 2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * phi)
      + (15 * E2 ** 2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * phi)
      - (35 * E2 ** 3 / 3072) * Math.sin(6 * phi));
    let east = K0 * N * (Al + (1 - T + C) * Al ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C - 58 * EP2) * Al ** 5 / 120) + 500000;
    let north = K0 * (M + N * Math.tan(phi) * (Al ** 2 / 2 + (5 - T + 9 * C + 4 * C ** 2) * Al ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C - 330 * EP2) * Al ** 6 / 720));
    if (lat < 0) north += 10000000;

    const band = BANDS[Math.min(19, Math.floor((lat + 80) / 8))];
    const eIdx = Math.floor(east / 100000) - 1;
    const nIdx = Math.floor(north / 100000) % 20;
    const colL = E100K[(zone - 1) % 3][eIdx];
    const rowL = N100K[(zone - 1) % 2][nIdx];
    const eStr = String(Math.floor(east % 100000)).padStart(5, '0');
    const nStr = String(Math.floor(north % 100000)).padStart(5, '0');
    return `${zone}${band} ${colL}${rowL} ${eStr} ${nStr}`;
  }

  function mgrsToLatLon(raw) {
    const s = raw.toUpperCase().replace(/\s+/g, '');
    const m = s.match(/^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z]{2})(\d+)$/);
    if (!m || m[4].length % 2 !== 0 || m[4].length > 10) return null;
    const zone = parseInt(m[1], 10), band = m[2], sq = m[3], nums = m[4];
    const half = nums.length / 2, scale = Math.pow(10, 5 - half);
    const ePart = (parseInt(nums.slice(0, half) || '0', 10) + 0.5) * scale;
    const nPart = (parseInt(nums.slice(half) || '0', 10) + 0.5) * scale;

    const colIdx = E100K[(zone - 1) % 3].indexOf(sq[0]);
    const rowIdx = N100K[(zone - 1) % 2].indexOf(sq[1]);
    if (colIdx < 0 || rowIdx < 0) return null;

    const east = (colIdx + 1) * 100000 + ePart;
    const bandIdx = BANDS.indexOf(band);
    const approxN = (bandIdx - 10) * 8 * 111320 + (bandIdx < 10 ? 10000000 : 0);
    let north = rowIdx * 100000 + nPart;
    while (north + 1000000 < approxN) north += 2000000;

    const x = east - 500000, y = bandIdx < 10 ? north - 10000000 : north;
    const lon0 = ((zone - 1) * 6 - 180 + 3) * Math.PI / 180;
    const M = y / K0;
    const mu = M / (A * (1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256));
    const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
    const phi1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu);
    const C1 = EP2 * Math.cos(phi1) ** 2, T1 = Math.tan(phi1) ** 2;
    const N1 = A / Math.sqrt(1 - E2 * Math.sin(phi1) ** 2);
    const R1 = A * (1 - E2) / Math.pow(1 - E2 * Math.sin(phi1) ** 2, 1.5);
    const D = x / (N1 * K0);

    const lat = (phi1 - (N1 * Math.tan(phi1) / R1) * (D ** 2 / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * EP2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * EP2 - 3 * C1 ** 2) * D ** 6 / 720)) * 180 / Math.PI;
    const lon = (lon0 + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * EP2 + 24 * T1 ** 2) * D ** 5 / 120) / Math.cos(phi1)) * 180 / Math.PI;
    return { lat, lon };
  }
  function fmtDDMM(lat, lon) {
    const f = (v, p, n) => {
      const a = Math.abs(v), d = Math.floor(a), m = ((a - d) * 60).toFixed(3).padStart(6, '0');
      return `${String(d).padStart(p === 'E' ? 3 : 2, '0')}° ${m}' ${v >= 0 ? p : n}`;
    };
    return `${f(lat, 'N', 'S')} · ${f(lon, 'E', 'W')}`;
  }

  let clickHandler = null, gridMarker = null;
  mod.onClose = (mapa) => {
    if (mapa && clickHandler) { mapa.off('click', clickHandler); clickHandler = null; }
    if (gridMarker) { gridMarker.remove(); gridMarker = null; }
  };

  mod.render = (box, mapa) => {
    const c = mapa ? mapa.getCenter() : { lat: 54.5189, lng: 18.5305 };
    box.innerHTML = `
      <div class="sk-card">
        <div class="sk-card-hdr"><span>Konwerter MGRS (Grid) ↔ φ / λ</span><span style="font-size:9px;color:#e03131;">WGS84</span></div>
        <div style="display:flex;gap:5px;margin-bottom:5px;">
          <input id="nc-mgrs-in" class="sk-inp" type="text" placeholder="np. 34U CF 40450 42650" style="font-family:monospace;text-transform:uppercase;">
          <button id="nc-mgrs-go" class="sk-btn-pri" style="white-space:nowrap;">Na mapę</button>
        </div>
        <div id="nc-pos" style="font-family:monospace;font-size:10px;line-height:1.5;color:#ffffff;"></div>
      </div>

      <div class="sk-card">
        <div class="sk-card-hdr"><span>Przelicznik prędkości</span><span id="nc-bft" style="color:#51cf66;">4 Bft</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
          <div><span class="sk-lbl">Węzły (kt)</span><input id="nc-kt" class="sk-inp" type="number" step="0.5" value="12"></div>
          <div><span class="sk-lbl">km/h</span><input id="nc-km" class="sk-inp" type="number" step="0.5" value="22.2"></div>
          <div><span class="sk-lbl">m/s</span><input id="nc-ms" class="sk-inp" type="number" step="0.1" value="6.2"></div>
        </div>
      </div>

      <div class="sk-card" style="margin-bottom:0;">
        <div class="sk-card-hdr"><span>Poprawka kompasowa</span><span id="nc-kk" style="color:#51cf66;">KK: 038.5°</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
          <div><span class="sk-lbl">KDd (°)</span><input id="nc-kr" class="sk-inp" type="number" value="45"></div>
          <div><span class="sk-lbl">Dekl. (°E)</span><input id="nc-dk" class="sk-inp" type="number" step="0.5" value="6.5"></div>
          <div><span class="sk-lbl">Dew. (°)</span><input id="nc-dw" class="sk-inp" type="number" step="0.5" value="0"></div>
        </div>
      </div>
    `;

    const posEl = box.querySelector('#nc-pos');
    const mgrsIn = box.querySelector('#nc-mgrs-in');

    function showPos(lat, lon, fly = false) {
      const mgrs = latLonToMgrs(lat, lon);
      mgrsIn.value = mgrs;
      posEl.innerHTML = `
        <div><span style="color:#b0b8c4;">MGRS (Grid):</span> <b style="color:#51cf66;">${mgrs}</b></div>
        <div><span style="color:#b0b8c4;">φ / λ (DD°):</span> ${lat.toFixed(5)}° N, ${lon.toFixed(5)}° E</div>
        <div><span style="color:#b0b8c4;">φ / λ (DM'):</span> ${fmtDDMM(lat, lon)}</div>
      `;
      if (mapa) {
        if (fly) mapa.flyTo({ center: [lon, lat], zoom: 13 });
        if (!gridMarker) {
          const el = document.createElement('div');
          el.style.cssText = 'background:#14171f;border:1.5px solid #e03131;color:#fff;border-radius:6px;padding:2px 6px;font-size:10px;font-family:monospace;font-weight:700;white-space:nowrap;';
          gridMarker = new maplibregl.Marker({ element: el }).setLngLat([lon, lat]).addTo(mapa);
        } else gridMarker.setLngLat([lon, lat]);
        gridMarker.getElement().textContent = mgrs;
      }
    }

    box.querySelector('#nc-mgrs-go').onclick = () => {
      const res = mgrsToLatLon(mgrsIn.value);
      if (!res) {
        posEl.innerHTML = `<span style="color:#f03e3e;">Nieprawidłowy format MGRS (np. 34U CF 40450 42650).</span>`;
        return;
      }
      showPos(res.lat, res.lon, true);
    };

    showPos(c.lat, c.lng, false);
    if (mapa) {
      clickHandler = (e) => showPos(e.lngLat.lat, e.lngLat.lng, false);
      mapa.on('click', clickHandler);
    }

    const kt = box.querySelector('#nc-kt'), km = box.querySelector('#nc-km'), ms = box.querySelector('#nc-ms'), bf = box.querySelector('#nc-bft');
    const lim = [0.9, 3.4, 6.4, 10.4, 16.4, 21.4, 27.4, 33.4, 40.4, 47.4, 55.4, 63.4];
    function updBft(v) {
      const i = lim.findIndex(l => v <= l);
      const b = i === -1 ? 12 : i;
      bf.textContent = `${b} Bft`;
      bf.style.color = b <= 3 ? '#51cf66' : b === 4 ? '#fcc419' : b === 5 ? '#ff922b' : '#f03e3e';
    }
    kt.oninput = () => { const v = +kt.value || 0; km.value = (v * 1.852).toFixed(1); ms.value = (v * 0.5144).toFixed(1); updBft(v); };
    km.oninput = () => { const v = (+km.value || 0) / 1.852; kt.value = v.toFixed(1); ms.value = (v * 0.5144).toFixed(1); updBft(v); };
    ms.oninput = () => { const v = (+ms.value || 0) / 0.5144; kt.value = v.toFixed(1); km.value = (v * 1.852).toFixed(1); updBft(v); };

    const kr = box.querySelector('#nc-kr'), dk = box.querySelector('#nc-dk'), dw = box.querySelector('#nc-dw'), kk = box.querySelector('#nc-kk');
    const updK = () => {
      const res = ((+kr.value || 0) - ((+dk.value || 0) + (+dw.value || 0)) + 360) % 360;
      kk.textContent = `KK: ${res.toFixed(1).padStart(5, '0')}°`;
    };
    [kr, dk, dw].forEach(e => e.oninput = updK);
  };
})();
// === MODUŁ 6: ALARM KOTWICZNY (ANCHOR WATCH + GPS + ALARM DŹWIĘKOWY/WIZUALNY) ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'anchor-watch');
  if (!mod) return;

  const toRad = d => (d * Math.PI) / 180;
  const toDeg = r => (r * 180) / Math.PI;

  function distMeters(p1, p2) {
    const R = 6371000;
    const dLat = toRad(p2[1] - p1[1]), dLon = toRad(p2[0] - p1[0]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function bearingDeg(p1, p2) {
    const dLon = toRad(p2[0] - p1[0]);
    const y = Math.sin(dLon) * Math.cos(toRad(p2[1]));
    const x = Math.cos(toRad(p1[1])) * Math.sin(toRad(p2[1])) -
              Math.sin(toRad(p1[1])) * Math.cos(toRad(p2[1])) * Math.cos(dLon);
    return (Math.round(toDeg(Math.atan2(y, x))) + 360) % 360;
  }

  function angleDiffDeg(a, b) {
    return Math.abs(((a - b + 540) % 360) - 180);
  }

  function offsetLngLat(center, distM, brgDeg) {
    const a = toRad(brgDeg);
    const dLat = (distM * Math.cos(a)) / 111320;
    const dLon = (distM * Math.sin(a)) / (111320 * Math.cos(toRad(center[1])));
    return [center[0] + dLon, center[1] + dLat];
  }

  function zoneGeoJSON(center, radiusM, azimDeg, swingDeg) {
    const swing = Math.max(30, Math.min(360, Number(swingDeg) || 360));
    const pts = [];
    if (swing >= 360) {
      for (let i = 0; i <= 64; i++) {
        pts.push(offsetLngLat(center, radiusM, (i / 64) * 360));
      }
      return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
    }
    const start = (azimDeg - swing / 2 + 360) % 360;
    const steps = 48;
    pts.push(center);
    for (let i = 0; i <= steps; i++) {
      const brg = (start + (i / steps) * swing) % 360;
      pts.push(offsetLngLat(center, radiusM, brg));
    }
    pts.push(center);
    return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [pts] } };
  }

  function fmtCoordDM(val, isLat) {
    if (typeof val !== 'number' || Number.isNaN(val)) return isLat ? '--°--.--\'N' : '---°--.--\'E';
    const hemi = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
    const abs = Math.abs(val);
    const deg = Math.floor(abs);
    const min = ((abs - deg) * 60).toFixed(3).padStart(6, '0');
    return `${String(deg).padStart(isLat ? 2 : 3, '0')}°${min}'${hemi}`;
  }

  let anchorMarker = null, boatMarker = null, clickHandler = null, pickMode = false;
  let watchId = null, wakeLock = null, audioCtx = null, alarmTimer = null;
  let isAlarm = false, alarmMuted = false, maxDistSeen = 0;
  let savedAncPos = null;

  function setAnchorNavActive(on) {
    const active = Boolean(on);
    window.__anchorWatchActive = active;
    document.querySelectorAll('[data-mod-id="anchor-watch"], [data-module="anchor-watch"], [data-anchor-btn]').forEach(el => {
      el.classList.toggle('anchor-running', active);
      el.style.setProperty('background', active ? '#dc2626' : '', 'important');
      el.style.setProperty('border-color', active ? '#f87171' : '', 'important');
      el.style.setProperty('color', active ? '#ffffff' : '', 'important');
    });
  }

  const flashStyle = document.createElement('style');
  flashStyle.textContent = `@keyframes skAncFlash{0%,100%{background-color:rgba(220,38,38,0.08);box-shadow:inset 0 0 0 0 rgba(220,38,38,0)}50%{background-color:rgba(220,38,38,0.68);box-shadow:inset 0 0 70px 25px rgba(239,68,68,0.95)}}.sk-anc-flash{position:fixed;inset:0;pointer-events:none;z-index:9999;animation:skAncFlash .75s infinite;display:none;}`;
  document.head.appendChild(flashStyle);
  const flashEl = document.createElement('div');
  flashEl.className = 'sk-anc-flash';
  document.body.appendChild(flashEl);

  function playAlarmBeep() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(880, audioCtx.currentTime);
      o.frequency.setValueAtTime(640, audioCtx.currentTime + 0.22);
      g.gain.setValueAtTime(0.35, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.46);
    } catch (e) {}
  }

  function stopAlarmEffects() {
    isAlarm = false;
    flashEl.style.display = 'none';
    if (alarmTimer) { clearInterval(alarmTimer); alarmTimer = null; }
  }

  function clearMap(mapa) {
    if (anchorMarker) { anchorMarker.remove(); anchorMarker = null; }
    if (boatMarker) { boatMarker.remove(); boatMarker = null; }
    if (!mapa) return;
    ['sk-anc-fill', 'sk-anc-line', 'sk-anc-tether'].forEach(l => { if (mapa.getLayer(l)) mapa.removeLayer(l); });
['sk-anc-src', 'sk-anc-tether-src'].forEach(s => { if (mapa.getSource(s)) mapa.removeSource(s); });
    setAnchorNavActive(false);
  }

  function stopAll(mapa) {
    pickMode = false;
    if (watchId !== null) { navigator.geolocation.clearWatch(watchId); watchId = null; }
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    stopAlarmEffects();
    alarmMuted = false;
    maxDistSeen = 0;
    clearMap(mapa);
  }

  mod.onClose = (mapa) => {
    if (mapa && clickHandler) { mapa.off('click', clickHandler); clickHandler = null; }
    // Nie zatrzymuj watchPosition ani alarmu — tylko odśwież czerwone podświetlenie ikony
    setAnchorNavActive(watchId !== null);
  };

  mod.render = (box, mapa) => {
    let ancPos = savedAncPos;

    box.innerHTML = `
      <style>
        .orca-aw-card{background:#ffffff;border:1px solid rgba(15,23,42,.12);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;color:#0f172a;font-variant-numeric:tabular-nums}
        .orca-aw-hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid rgba(15,23,42,.08)}
        .orca-aw-title{font-size:15px;font-weight:800;color:#0f172a}
        .orca-aw-hdr-btns{display:flex;align-items:center;gap:6px}
        .orca-aw-mapbtn{height:28px;padding:0 10px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-size:12px;font-weight:700;cursor:pointer}
        .orca-aw-x{width:28px;height:28px;border-radius:999px;border:1px solid #fecaca;background:#fee2e2;color:#dc2626;font-size:13px;font-weight:800;cursor:pointer}
        .orca-aw-row1{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .orca-aw-btn{height:36px;border-radius:10px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;font-size:12px;font-weight:800;letter-spacing:.02em;cursor:pointer;white-space:nowrap}
        .orca-aw-start{background:#16a34a;border-color:#15803d;color:#ffffff}
        .orca-aw-start.armed{background:#0f172a;border-color:#0f172a;color:#ffffff}
        .orca-aw-start.alert{background:#dc2626;border-color:#b91c1c;color:#ffffff}
        .orca-aw-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:2px}
        .orca-aw-sl-lbl{display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#475569;margin-bottom:2px}
        .orca-aw-sl-lbl b{color:#0f172a}
        .orca-aw-row2 input[type="range"]{width:100%;margin:0 !important;accent-color:#0066ff}
        .orca-aw-card input[type="range"]{
  display:block !important;
  visibility:visible !important;
  opacity:1 !important;
  width:100% !important;
  height:22px !important;
  min-height:22px !important;
  margin:2px 0 0 0 !important;
  padding:0 !important;
  accent-color:#0066ff !important;
  -webkit-appearance:auto !important;
  appearance:auto !important;
}
        .orca-aw-row3{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .orca-aw-field{display:flex;align-items:center;justify-content:space-between;gap:6px;border:1px solid #cbd5e1;border-radius:10px;padding:4px 8px;background:#f8fafc}
        .orca-aw-field span{font-size:11px;font-weight:700;color:#475569;white-space:nowrap}
        .orca-aw-field input{width:64px;border:none;background:transparent;text-align:right;font-size:12px;font-weight:800;color:#0f172a;outline:none}
        .orca-aw-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding-top:6px;border-top:1px solid rgba(15,23,42,.08);font-size:11px;font-weight:700;color:#334155}
        .orca-aw-status{font-size:11px;color:#475569;line-height:1.3}
      </style>

      <div class="orca-aw-card">
        <div class="orca-aw-hdr">
          <span class="orca-aw-title">Alarm Kotwiczny</span>
          <div class="orca-aw-hdr-btns">
            <button type="button" class="orca-aw-mapbtn" id="aw-map-btn">Mapa</button>
            <button type="button" class="orca-aw-x" id="aw-close-btn" aria-label="Zamknij">✕</button>
          </div>
        </div>

        <div class="orca-aw-row1">
          <button type="button" class="orca-aw-btn" id="aw-pos-btn">POZYCJA</button>
          <button type="button" class="orca-aw-btn orca-aw-start" id="aw-main-btn">START KOTWICA</button>
        </div>

        <div class="orca-aw-row2">
          <div>
            <div class="orca-aw-sl-lbl"><span>Azymut</span><b id="aw-az-val">045°</b></div>
            <input id="aw-az" type="range" min="0" max="359" value="45">
          </div>
          <div>
            <div class="orca-aw-sl-lbl"><span>Kąt łukowania</span><b id="aw-sw-val">120°</b></div>
            <input id="aw-sw" type="range" min="30" max="360" step="10" value="120">
          </div>
        </div>

        <div class="orca-aw-row3">
          <label class="orca-aw-field"><span>Łańcuch</span><input id="aw-chain" type="number" value="30" min="5" max="300"><span>m</span></label>
          <label class="orca-aw-field"><span>Zapas</span><input id="aw-margin" type="number" value="15" min="0" max="100"><span>m</span></label>
        </div>

        <div class="orca-aw-foot">
          <span id="aw-coords">φ --°--.--'N · λ ---°--.--'E</span>
          <span id="aw-rad">Promień: 45 m</span>
        </div>

        <div class="orca-aw-status" id="aw-status">Pobierz GPS (POZYCJA), kliknij mapę aby wskazać punkt i uruchom strażnika.</div>
      </div>
    `;

    const mapBtn = box.querySelector('#aw-map-btn');
    const closeBtn = box.querySelector('#aw-close-btn');
    const posBtn = box.querySelector('#aw-pos-btn');
    const mainBtn = box.querySelector('#aw-main-btn');
    const azIn = box.querySelector('#aw-az');
    const swIn = box.querySelector('#aw-sw');
    const azVal = box.querySelector('#aw-az-val');
    const swVal = box.querySelector('#aw-sw-val');
    const chainIn = box.querySelector('#aw-chain');
    const marginIn = box.querySelector('#aw-margin');
    const coordsEl = box.querySelector('#aw-coords');
    const radEl = box.querySelector('#aw-rad');
    const statusEl = box.querySelector('#aw-status');

    const getRadius = () => Math.max(5, (parseFloat(chainIn.value) || 30) + (parseFloat(marginIn.value) || 15));
    const getAzim = () => ((parseInt(azIn.value, 10) || 0) % 360 + 360) % 360;
    const getSwing = () => Math.max(30, Math.min(360, parseInt(swIn.value, 10) || 360));

    function syncMainBtn() {
      mainBtn.classList.remove('armed', 'alert');
      if (isAlarm) {
        mainBtn.classList.add('alert');
        mainBtn.textContent = 'WYCISZ';
      } else if (watchId !== null) {
        mainBtn.classList.add('armed');
        mainBtn.textContent = 'STOP KOTWICA';
      } else {
        mainBtn.textContent = 'START KOTWICA';
      }
    }

    function syncMeta() {
      const r = getRadius();
      const az = getAzim();
      const sw = getSwing();
      azVal.textContent = `${String(az).padStart(3, '0')}°`;
      swVal.textContent = `${sw}°`;
      radEl.textContent = `Promień: ${r} m`;
      coordsEl.textContent = ancPos
        ? `φ ${fmtCoordDM(ancPos[1], true)} · λ ${fmtCoordDM(ancPos[0], false)}`
        : `φ --°--.--'N · λ ---°--.--'E`;
      return { r, az, sw };
    }

    function setZoneColor(alertMode) {
      if (!mapa || !mapa.getLayer('sk-anc-line')) return;
      const col = alertMode ? '#dc2626' : '#16a34a';
      mapa.setPaintProperty('sk-anc-line', 'line-color', col);
      mapa.setPaintProperty('sk-anc-fill', 'fill-color', col);
    }

    function drawZone(lon, lat, fly = true) {
      ancPos = [lon, lat];
      savedAncPos = ancPos;
      const { r, az, sw } = syncMeta();
      if (!mapa) return;
      if (fly) mapa.flyTo({ center: ancPos, zoom: 17 });

      if (!anchorMarker) {
        const el = document.createElement('div');
        el.style.cssText = 'background:transparent;border:none;box-shadow:none;padding:0;width:28px;height:28px;display:flex;align-items:center;justify-content:center;';
        el.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>`;
        anchorMarker = new maplibregl.Marker({ element: el }).setLngLat(ancPos).addTo(mapa);
      } else anchorMarker.setLngLat(ancPos);

      const poly = zoneGeoJSON(ancPos, r, az, sw);
      if (mapa.getSource('sk-anc-src')) mapa.getSource('sk-anc-src').setData(poly);
      else {
        mapa.addSource('sk-anc-src', { type: 'geojson', data: poly });
        mapa.addLayer({ id: 'sk-anc-fill', type: 'fill', source: 'sk-anc-src', paint: { 'fill-color': '#16a34a', 'fill-opacity': 0.18 } });
        mapa.addLayer({ id: 'sk-anc-line', type: 'line', source: 'sk-anc-src', paint: { 'line-color': '#16a34a', 'line-width': 2.2, 'line-dasharray': [3, 2] } });
      }
    }

    [azIn, swIn, chainIn, marginIn].forEach(inp => inp.addEventListener('input', () => {
      syncMeta();
      if (ancPos) drawZone(ancPos[0], ancPos[1], false);
    }));

    mapBtn.onclick = () => {
      if (typeof window.toggleMinimizeDrawer === 'function') {
        window.toggleMinimizeDrawer();
        const drawer = document.getElementById('orca-drawer');
        mapBtn.textContent = drawer && drawer.classList.contains('minimized') ? 'Panel' : 'Mapa';
      }
    };

closeBtn.onclick = () => {
   if (typeof window.closeDrawer === 'function') window.closeDrawer();
   else mod.onClose?.(mapa);
 };

    if (mapa) {
      clickHandler = (e) => {
        if (watchId !== null && !pickMode) return;
        drawZone(e.lngLat.lng, e.lngLat.lat, false);
        pickMode = false;
        statusEl.innerHTML = `<span style="color:#15803d;font-weight:700;">Ustawiono kotwicę z mapy.</span>`;
      };
      mapa.on('click', clickHandler);
    }

    const readCachedPos = () => {
      const candidates = [window.__orcaLastPos, window.orcaLastPos, window.__orcaPos];
      for (const c of candidates) {
        if (!c) continue;
        const coords = c.coords || c;
        const lon = coords.longitude ?? coords.lng ?? coords.lon;
        const lat = coords.latitude ?? coords.lat;
        const ts = c.timestamp || Date.now();
        if (typeof lon === 'number' && typeof lat === 'number' && (Date.now() - ts) < 120000) {
          return { lon, lat, acc: coords.accuracy ?? 15 };
        }
      }
      return null;
    };

    const centerOnCurrentPosition = (reasonLabel = 'GPS') => {
      pickMode = true;
      const cached = readCachedPos();
      if (cached) {
        drawZone(cached.lon, cached.lat, true);
        statusEl.innerHTML = `<span style="color:#15803d;font-weight:700;">${reasonLabel} (±${Math.round(cached.acc)} m).</span>`;
      }
      if (!navigator.geolocation) {
        if (!cached) statusEl.innerHTML = `<span style="color:#dc2626;">Brak GPS w przeglądarce.</span>`;
        return;
      }
      if (!cached) statusEl.textContent = 'Pobieranie pozycji GPS...';
      navigator.geolocation.getCurrentPosition(
        p => {
          window.publishOrcaPos?.(p.coords.longitude, p.coords.latitude, p.coords.accuracy, p.coords.heading, p.coords.speed);
          drawZone(p.coords.longitude, p.coords.latitude, true);
          statusEl.innerHTML = `<span style="color:#15803d;font-weight:700;">Pozycja GPS (±${Math.round(p.coords.accuracy)} m).</span>`;
        },
        () => {
          if (!cached) statusEl.innerHTML = `<span style="color:#dc2626;">Błąd odczytu GPS.</span>`;
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );
    };

    posBtn.onclick = () => centerOnCurrentPosition('Pozycja GPS');

    mainBtn.onclick = async () => {
      if (isAlarm) {
        alarmMuted = true;
        stopAlarmEffects();
        syncMainBtn();
        statusEl.innerHTML = `<span style="color:#b45309;font-weight:700;">Alarm wyciszony — kliknij STOP KOTWICA, aby zakończyć.</span>`;
        return;
      }

      if (watchId !== null) {
        stopAll(mapa);
        ancPos = null;
        savedAncPos = null;
        setAnchorNavActive(false);
        syncMeta();
        syncMainBtn();
        statusEl.textContent = 'Strażnik zatrzymany.';
        return;
      }

      if (!ancPos) {
        statusEl.innerHTML = `<span style="color:#dc2626;font-weight:700;">Najpierw pobierz GPS (POZYCJA) lub kliknij mapę.</span>`;
        return;
      }

pickMode = false;
      alarmMuted = false;
      maxDistSeen = 0;
      let anchorBreachLogged = false;
      drawZone(ancPos[0], ancPos[1], true);
      const { r: startR, az: startAz, sw: startSw } = syncMeta();
      window.addLogAnchorEvent?.(
        ancPos,
        `Rzucono kotwicę (promień ${startR} m, azymut ${startAz}°, łuk ${startSw}°)`
      );

      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {}

      statusEl.innerHTML = `<span style="color:#15803d;font-weight:700;">Strażnik aktywny — czekam na GPS...</span>`;

      watchId = navigator.geolocation.watchPosition(
        p => {
          const cur = [p.coords.longitude, p.coords.latitude];
          const acc = Math.round(p.coords.accuracy);
          const { r, az, sw } = syncMeta();
          const d = Math.round(distMeters(ancPos, cur));
          if (d > maxDistSeen) maxDistSeen = d;
          const brg = bearingDeg(ancPos, cur);
          const outOfArc = sw < 360 && angleDiffDeg(brg, az) > sw / 2;
          const breached = d > r || outOfArc;

          window.publishOrcaPos?.(p.coords.longitude, p.coords.latitude, p.coords.accuracy, p.coords.heading, p.coords.speed);

          if (mapa) {
            if (!boatMarker) {
              const bel = document.createElement('div');
              bel.style.cssText = 'width:14px;height:14px;border-radius:50%;background:#0066ff;border:2px solid #fff;box-shadow:0 0 10px rgba(0,102,255,.8);';
              boatMarker = new maplibregl.Marker({ element: bel }).setLngLat(cur).addTo(mapa);
            } else boatMarker.setLngLat(cur);

            const lineGeo = { type: 'Feature', geometry: { type: 'LineString', coordinates: [ancPos, cur] } };
            if (mapa.getSource('sk-anc-tether-src')) mapa.getSource('sk-anc-tether-src').setData(lineGeo);
            else {
              mapa.addSource('sk-anc-tether-src', { type: 'geojson', data: lineGeo });
              mapa.addLayer({ id: 'sk-anc-tether', type: 'line', source: 'sk-anc-tether-src', paint: { 'line-color': '#0f172a', 'line-width': 1.5, 'line-dasharray': [2, 2] } });
            }
          }

          if (breached) {
            setZoneColor(true);
            const reason = d > r ? `LIMIT ${r} m` : `POZA ŁUKIEM ${sw}°`;
            statusEl.innerHTML = `<span style="color:#dc2626;font-weight:800;">ALARM! ${reason} · ${d} m (namiar ${String(brg).padStart(3,'0')}°, max ${maxDistSeen} m)</span>`;
           if (!anchorBreachLogged) {
              anchorBreachLogged = true;
              window.addLogAnchorEvent?.(cur, `ALARM kotwicy: ${reason} · ${d} m`);
            }
            if (!alarmMuted && !isAlarm) {
              isAlarm = true;
              flashEl.style.display = 'block';
              playAlarmBeep();
              alarmTimer = setInterval(playAlarmBeep, 900);
              if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
            }
            syncMainBtn();
          } else {
            alarmMuted = false;
            anchorBreachLogged = false;
            stopAlarmEffects();
            setZoneColor(false);
            syncMainBtn();
            statusEl.innerHTML = `<span style="color:#15803d;font-weight:700;">OK · ${d} m / ${r} m</span> · namiar ${String(brg).padStart(3,'0')}° · max ${maxDistSeen} m · GPS ±${acc} m`;
          }
        },
        () => { statusEl.innerHTML = `<span style="color:#b45309;font-weight:700;">Utracono sygnał GPS podczas monitorowania.</span>`; },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );
      setAnchorNavActive(true);
      syncMainBtn();
    };

    syncMeta();
    syncMainBtn();
    setAnchorNavActive(watchId !== null);
    if (savedAncPos) drawZone(savedAncPos[0], savedAncPos[1], false);
  };
})();
// === MODUŁ 7: LOGBOOK (BEZ PRZYCISKU REC + NOTATKI + PDF Z TRASĄ SVG I POGODĄ) ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'logbook');
  if (!mod) return;

  const STORAGE_KEY = 'nawiplex_logbook_v1';
  let onUpdHandler = null;
  let activeNoteTripId = null;

  function loadTrips() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveTrips(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function fmtDur(ms) {
    const s = Math.max(0, Math.floor((ms || 0) / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('pl-PL', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return iso;
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 300);
  }

  function exportGPX(trip) {
    const pts = trip.points || [];
    const trkpts = pts.map(p =>
      `<trkpt lat="${Number(p.lat).toFixed(6)}" lon="${Number(p.lon).toFixed(6)}">` +
      `<time>${esc(p.t || trip.startIso)}</time>` +
      `<desc>SOG: ${p.sog ?? 0} kt, COG: ${p.cog ?? '---'}°</desc>` +
      `</trkpt>`
    ).join('\n      ');
    const wpts = (trip.events || []).map(ev =>
      `<wpt lat="${Number(ev.lat).toFixed(6)}" lon="${Number(ev.lon).toFixed(6)}">` +
      `<time>${esc(ev.t || '')}</time>` +
      `<name>${esc(ev.type || 'NOTE')}</name>` +
      `<desc>${esc(ev.text || '')}</desc>` +
      `</wpt>`
    ).join('\n  ');
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="NawiPlaner" xmlns="http://www.topografix.com/GPX/1/1">
  ${wpts}
  <trk>
    <name>${esc(trip.name || 'Rejs')}</name>
    <trkseg>
      ${trkpts}
    </trkseg>
  </trk>
</gpx>`;
    const d = (trip.startIso || new Date().toISOString()).slice(0, 10);
    downloadFile(`logbook_${d}.gpx`, gpx, 'application/gpx+xml');
  }

  function exportCSV(trip) {
    const header = 'czas_iso;lat;lon;sog_kt;cog_deg;zdarzenie\n';
    const rows = (trip.points || []).map(p =>
      `${p.t || ''};${Number(p.lat).toFixed(6)};${Number(p.lon).toFixed(6)};${p.sog ?? 0};${p.cog ?? ''};`
    );
    (trip.events || []).forEach(ev => {
      rows.push(`${ev.t || ''};${Number(ev.lat).toFixed(6)};${Number(ev.lon).toFixed(6)};;;"${String(ev.text || ev.type || '').replace(/"/g, '""')}"`);
    });
    const d = (trip.startIso || new Date().toISOString()).slice(0, 10);
    downloadFile(`logbook_${d}.csv`, header + rows.join('\n'), 'text/csv;charset=utf-8');
  }

  function buildTrackSvg(trip) {
    const pts = (Array.isArray(trip.points) ? trip.points : [])
      .filter(p => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lon)));
    const events = (Array.isArray(trip.events) ? trip.events : [])
      .filter(ev => Number.isFinite(Number(ev.lat)) && Number.isFinite(Number(ev.lon)));
    const W = 740, H = 260, PAD = 28;

    if (pts.length < 2) {
      return `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:18px;text-align:center;color:#64748b;font-size:12px;">
        Za mało punktów GPS (${pts.length}), aby narysować wycinek trasy.
      </div>`;
    }

    const lons = pts.map(p => Number(p.lon));
    const lats = pts.map(p => Number(p.lat));
    let minLon = Math.min(...lons), maxLon = Math.max(...lons);
    let minLat = Math.min(...lats), maxLat = Math.max(...lats);

    const spanLon = Math.max(maxLon - minLon, 0.004);
    const spanLat = Math.max(maxLat - minLat, 0.004);
    minLon -= spanLon * 0.08; maxLon += spanLon * 0.08;
    minLat -= spanLat * 0.08; maxLat += spanLat * 0.08;

    const toX = lon => PAD + ((Number(lon) - minLon) / (maxLon - minLon)) * (W - PAD * 2);
    const toY = lat => H - PAD - ((Number(lat) - minLat) / (maxLat - minLat)) * (H - PAD * 2);

    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const sog = Number(b.sog ?? a.sog ?? 0);
      const stroke = sog < 1 ? '#94a3b8' : (sog < 8 ? '#0066ff' : '#0ea5e9');
      segs.push(
        `<line x1="${toX(a.lon).toFixed(1)}" y1="${toY(a.lat).toFixed(1)}" ` +
        `x2="${toX(b.lon).toFixed(1)}" y2="${toY(b.lat).toFixed(1)}" ` +
        `stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" />`
      );
    }

    const start = pts[0];
    const end = pts[pts.length - 1];
    const sx = toX(start.lon).toFixed(1), sy = toY(start.lat).toFixed(1);
    const ex = toX(end.lon).toFixed(1), ey = toY(end.lat).toFixed(1);

    const evMarkers = events.map((ev, i) => {
      const x = toX(ev.lon).toFixed(1);
      const y = toY(ev.lat).toFixed(1);
      return `<g>
        <circle cx="${x}" cy="${y}" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2" />
        <text x="${x}" y="${(Number(y) - 10).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#991b1b">${i + 1}</text>
      </g>`;
    }).join('');

    let grid = '';
    for (let gx = 0; gx <= 4; gx++) {
      const x = PAD + (gx / 4) * (W - PAD * 2);
      grid += `<line x1="${x.toFixed(1)}" y1="${PAD}" x2="${x.toFixed(1)}" y2="${H - PAD}" stroke="#e2e8f0" stroke-dasharray="3 3" />`;
    }
    for (let gy = 0; gy <= 3; gy++) {
      const y = PAD + (gy / 3) * (H - PAD * 2);
      grid += `<line x1="${PAD}" y1="${y.toFixed(1)}" x2="${W - PAD}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3 3" />`;
    }

    return `
      <div style="border:1px solid #cbd5e1;border-radius:12px;padding:10px;background:#f8fafc;">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#475569;margin-bottom:6px;">
          <span><b>Wycinek trasy GPS</b> (${pts.length} pkt)</span>
          <span>🟢 Start · 🔵 Trasa · 🔴 Zdarzenia (${events.length}) · 🏁 Koniec</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;background:#eff6ff;border-radius:8px;border:1px solid #dbeafe;">
          ${grid}
          ${segs.join('')}
          ${evMarkers}
          <circle cx="${sx}" cy="${sy}" r="6.5" fill="#16a34a" stroke="#ffffff" stroke-width="2" />
          <text x="${Number(sx) + 9}" y="${Number(sy) + 4}" font-size="11" font-weight="700" fill="#14532d">START</text>
          <circle cx="${ex}" cy="${ey}" r="6.5" fill="#0f172a" stroke="#ffffff" stroke-width="2" />
          <text x="${Number(ex) + 9}" y="${Number(ey) + 4}" font-size="11" font-weight="700" fill="#0f172a">KONIEC</text>
        </svg>
        <div style="display:flex;justify-content:space-between;font-size:10px;color:#64748b;margin-top:5px;">
          <span>SW: ${minLat.toFixed(4)}°N, ${minLon.toFixed(4)}°E</span>
          <span>NE: ${maxLat.toFixed(4)}°N, ${maxLon.toFixed(4)}°E</span>
        </div>
      </div>`;
  }

  function fmtWx(wx) {
    if (!wx) return 'brak danych';
    const w = wx.wind != null ? `${wx.wind} kt` : '—';
    const m = wx.wave != null ? `${wx.wave} m` : '—';
    const t = wx.temp != null ? `${wx.temp}°C` : '—';
    return `wiatr ${w}, fala ${m}, temp. ${t}`;
  }

  function buildWeatherTimelineRows(trip) {
    const rows = [];
    if (trip.weatherStart) {
      rows.push({ label: 'Start rejsu', time: fmtDate(trip.startIso), wx: trip.weatherStart });
    }
    (trip.points || []).filter(p => p && p.wx).forEach((p, i) => {
      rows.push({ label: `Punkt pośredni #${i + 1}`, time: fmtDate(p.t), wx: p.wx });
    });
    if (trip.weatherEnd) {
      rows.push({ label: 'Koniec rejsu', time: fmtDate(trip.endIso), wx: trip.weatherEnd });
    }
    if (!rows.length) {
      return `<tr><td colspan="3">Brak zapisanych warunków pogodowych dla tego rejsu.</td></tr>`;
    }
    return rows.map(r =>
      `<tr><td><b>${esc(r.label)}</b></td><td>${esc(r.time)}</td><td>${esc(fmtWx(r.wx))}</td></tr>`
    ).join('');
  }

  function exportPDF(trip) {
    const w = window.open('', '_blank', 'width=860,height=980');
    if (!w) { alert('Odblokuj wyskakujące okna, aby zapisać PDF.'); return; }

    const evRows = (trip.events || []).map((ev, i) =>
      `<tr><td>#${i + 1}</td><td>${esc(fmtDate(ev.t))}</td><td>${esc(ev.type || 'NOTATKA')}</td><td>${esc(ev.text || '')}</td><td>${Number(ev.lat).toFixed(4)}°N ${Number(ev.lon).toFixed(4)}°E</td></tr>`
    ).join('') || '<tr><td colspan="5">Brak zdarzeń / notatek</td></tr>';

    const trackSvg = buildTrackSvg(trip);
    const wxRows = buildWeatherTimelineRows(trip);

    w.document.write(`<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${esc(trip.name || 'Logbook')}</title>
      <style>
        body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#0f172a;max-width:820px;margin:0 auto}
        h1{margin:0 0 4px;font-size:22px}
        h3{margin:18px 0 8px;font-size:14px;border-bottom:1px solid #e2e8f0;padding-bottom:4px}
        table{width:100%;border-collapse:collapse;margin-top:6px}
        th,td{border:1px solid #cbd5e1;padding:6px 8px;font-size:11.5px;text-align:left;vertical-align:top}
        th{background:#f1f5f9}
        .meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin:12px 0 14px;font-size:12.5px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px}
        @media print{body{padding:0}}
      </style>
      </head><body>
      <h1>${esc(trip.name || 'Dziennik Jachtowy (Logbook)')}</h1>
      <div style="font-size:12px;color:#475569;">${esc(fmtDate(trip.startIso))} → ${trip.isLive ? 'W TRAKCIE' : esc(fmtDate(trip.endIso))}</div>
      <div class="meta">
        <div><b>Dystans:</b> ${(trip.distanceNm ?? 0).toFixed(2)} Mm</div>
        <div><b>Czas w drodze / kotwica:</b> ${fmtDur(trip.underwayMs)} / ${fmtDur(trip.holdMs)}</div>
        <div><b>SOG śr. / max:</b> ${(trip.avgSog ?? 0).toFixed(1)} kt / ${(trip.maxSog ?? 0).toFixed(1)} kt</div>
        <div><b>Liczba punktów GPS:</b> ${(trip.points || []).length}</div>
        <div><b>Pogoda start:</b> ${esc(fmtWx(trip.weatherStart))}</div>
        <div><b>Pogoda koniec:</b> ${esc(fmtWx(trip.weatherEnd))}</div>
      </div>
      ${trackSvg}
      <h3>Warunki pogodowe w czasie rejsu</h3>
      <table><thead><tr><th>Etap</th><th>Czas</th><th>Warunki</th></tr></thead><tbody>${wxRows}</tbody></table>
      <h3>Zdarzenia i notatki</h3>
      <table><thead><tr><th>Nr</th><th>Czas</th><th>Typ</th><th>Opis</th><th>Pozycja</th></tr></thead><tbody>${evRows}</tbody></table>
      <script>window.onload=()=>window.print();<\/script></body></html>`);
    w.document.close();
  }

  function addNoteToTrip(tripId, text, trips) {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (tripId === '__LIVE__' && window.__recActive) {
      if (typeof window.addLogNote === 'function') window.addLogNote(clean);
      return;
    }
    const idx = trips.findIndex(t => t.id === tripId);
    if (idx === -1) return;
    const t = trips[idx];
    const lastPt = (t.points && t.points[t.points.length - 1]) || {};
    t.events = Array.isArray(t.events) ? t.events : [];
    t.events.push({
      type: 'NOTATKA',
      text: clean,
      lon: lastPt.lon ?? 18.55,
      lat: lastPt.lat ?? 54.55,
      t: new Date().toISOString()
    });
    saveTrips(trips);
  }

  mod.onClose = () => {
    if (onUpdHandler) {
      window.removeEventListener('nawiplex:logbook-updated', onUpdHandler);
      onUpdHandler = null;
    }
  };

  mod.render = (box) => {
    const draw = () => {
      const saved = loadTrips();
      const liveSnapshot = (window.__recActive && typeof window.getLiveLogbookSnapshot === 'function')
        ? window.getLiveLogbookSnapshot()
        : null;
      const trips = liveSnapshot ? [liveSnapshot, ...saved] : saved;
      const byId = id => trips.find(t => t.id === id);

      box.innerHTML = `
        <div class="sk-card" style="margin-bottom:0;">
          <div class="sk-card-hdr">
            <span>Zapisane rejsy (${trips.length})</span>
            ${saved.length ? '<button id="lb-clear-map" class="sk-btn-sec" style="padding:2px 6px;font-size:10px;">Ukryj ślad</button>' : ''}
          </div>
          <div id="lb-list" style="display:flex;flex-direction:column;gap:6px;">
            ${trips.length === 0 ? '<div style="font-size:11px;color:#64748b;">Brak rejsów. Uruchom nagrywanie ikoną REC na dolnym pasku.</div>' :
              trips.map(t => {
                const evs = t.events || [];
                const isOpenNote = activeNoteTripId === t.id;
                return `
                  <div style="border:1px solid ${t.isLive ? '#fca5a5' : '#e2e8f0'};border-radius:10px;padding:7px 8px;background:${t.isLive ? '#fef2f2' : '#fff'};">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;">
                      <span>${t.isLive ? '🔴 ' : ''}${esc(t.name || 'Rejs')}${t.isLive ? ' · W TRAKCIE' : ''}</span>
                      <span style="color:${t.isLive ? '#dc2626' : '#0066ff'};">${Number(t.distanceNm || 0).toFixed(2)} Mm</span>
                    </div>
<div style="font-size:10px;color:#64748b;margin:2px 0;">
                      ${esc(fmtDate(t.startIso))} · Pkt: ${(t.points || []).length} · W drodze: ${fmtDur(t.underwayMs)} · Max: ${Number(t.maxSog || 0).toFixed(1)} kt · Notatki: ${evs.length}
                    </div>
                    ${evs.length ? `
                      <div style="margin-top:4px;padding-top:4px;border-top:1px dashed #e2e8f0;display:flex;flex-direction:column;gap:2px;">
                        ${evs.map(ev => `<div style="font-size:10px;color:#334155;">• <b>${esc(fmtDate(ev.t).slice(-5))}</b> ${esc(ev.text || ev.type || '')}</div>`).join('')}
                      </div>` : ''}
                    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;">
                      <button class="sk-btn-sec lb-note-toggle" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;">✏️ Notatka</button>
                      ${!t.isLive ? `
                        <button class="sk-btn-sec lb-show" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;">🗺️ Ślad</button>
                        <button class="sk-btn-sec lb-pdf" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;">PDF</button>
                        <button class="sk-btn-sec lb-gpx" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;">GPX</button>
                        <button class="sk-btn-sec lb-csv" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;">CSV</button>
                        <button class="sk-btn-sec lb-del" data-id="${esc(t.id)}" style="padding:3px 7px;font-size:10px;color:#dc2626 !important;">✕</button>
                      ` : ''}
                    </div>
                    ${isOpenNote ? `
                      <div style="display:flex;gap:4px;margin-top:6px;">
                        <input class="sk-inp lb-note-inp" data-id="${esc(t.id)}" placeholder="Wpisz notatkę / zdarzenie..." style="flex:1;height:30px;font-size:12px;">
                        <button class="sk-btn-pri lb-note-save" data-id="${esc(t.id)}" style="padding:4px 9px;font-size:11px;">Zapisz</button>
                      </div>` : ''}
                  </div>
                `;
              }).join('')}
          </div>
        </div>
      `;

      const clrBtn = box.querySelector('#lb-clear-map');
      if (clrBtn) {
        clrBtn.onclick = () => {
          if (typeof window.clearLogbookMapTrack === 'function') window.clearLogbookMapTrack();
        };
      }

      box.querySelectorAll('.lb-note-toggle').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          activeNoteTripId = (activeNoteTripId === id) ? null : id;
          draw();
          const inp = box.querySelector(`.lb-note-inp[data-id="${CSS.escape(id)}"]`);
          if (inp) inp.focus();
        };
      });

      box.querySelectorAll('.lb-note-save').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          const inp = box.querySelector(`.lb-note-inp[data-id="${CSS.escape(id)}"]`);
          if (!inp) return;
          addNoteToTrip(id, inp.value, saved);
          activeNoteTripId = null;
          draw();
        };
      });

      box.querySelectorAll('.lb-show').forEach(b => {
        b.onclick = () => {
          const t = byId(b.dataset.id);
          if (t && typeof window.drawLogbookTrack === 'function') window.drawLogbookTrack(t);
        };
      });
      box.querySelectorAll('.lb-pdf').forEach(b => {
        b.onclick = () => { const t = byId(b.dataset.id); if (t) exportPDF(t); };
      });
      box.querySelectorAll('.lb-gpx').forEach(b => {
        b.onclick = () => { const t = byId(b.dataset.id); if (t) exportGPX(t); };
      });
      box.querySelectorAll('.lb-csv').forEach(b => {
        b.onclick = () => { const t = byId(b.dataset.id); if (t) exportCSV(t); };
      });
      box.querySelectorAll('.lb-del').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.id;
          const next = saved.filter(t => t.id !== id);
          saveTrips(next);
          if (activeNoteTripId === id) activeNoteTripId = null;
          draw();
        };
      });
    };

    if (onUpdHandler) window.removeEventListener('nawiplex:logbook-updated', onUpdHandler);
    onUpdHandler = draw;
    window.addEventListener('nawiplex:logbook-updated', onUpdHandler);
    draw();
  };
})();
// === MODUŁ 8: MOB + ZNOS (CZAS + WIATR) + MAYDAY + ŚCIĄGA UKF ===
(function () {
  const mod = window.SKIPPER_MODULES && window.SKIPPER_MODULES.find(m => m.id === 'mob-mayday');
  if (!mod) return;

  const SAR_PHONES = [
    { label: 'SAR Morski (Gdynia)', tel: '+48586205551', disp: '+48 58 620 55 51' },
    { label: 'Numer alarmowy SAR', tel: '984', disp: '984' },
    { label: 'Ratownictwo ogólne', tel: '112', disp: '112' }
  ];

  const VHF_CHEAT = [
    { ch: 'CH 16', role: 'Wzywanie i niebezpieczeństwo (MAYDAY / PAN-PAN)' },
    { ch: 'CH 70', role: 'DSC — cyfrowe wywołanie selektywne (nie do głosu)' },
    { ch: 'CH 06', role: 'Łączność między statkami / akcja SAR' },
    { ch: 'CH 12 / 14', role: 'Łączność portowa / VTS (wg lokalnego akwenu)' }
  ];

  let mobActive = false;
  let mobCoords = null;
  let mobStartedAt = null;
  let windKn = 12;
  let windDirDeg = 0; // kierunek SKĄD wieje wiatr
  let mobMarker = null;
  let driftMarker = null;
  let watchId = null;
  let tickTimer = null;
  let holdTimer = null;

  function toRad(d) { return (d * Math.PI) / 180; }
  function toDeg(r) { return (r * 180) / Math.PI; }

  function calcBearingNm(from, to) {
    const R = 3440.065;
    const dLat = toRad(to[1] - from[1]);
    const dLon = toRad(to[0] - from[0]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from[1])) * Math.cos(toRad(to[1])) * Math.sin(dLon / 2) ** 2;
    const dist = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const y = Math.sin(dLon) * Math.cos(toRad(to[1]));
    const x = Math.cos(toRad(from[1])) * Math.sin(toRad(to[1])) - Math.sin(toRad(from[1])) * Math.cos(toRad(to[1])) * Math.cos(dLon);
    const brg = (toDeg(Math.atan2(y, x)) + 360) % 360;
    return { dist, brg };
  }

  function movePointNm(coords, bearingDeg, distNm) {
    const brg = toRad(bearingDeg);
    const dLat = (distNm * Math.cos(brg)) / 60;
    const dLon = (distNm * Math.sin(brg)) / (60 * Math.cos(toRad(coords[1])));
    return [coords[0] + dLon, coords[1] + dLat];
  }

  function fmtCoord(c) {
    if (!c) return 'brak GPS';
    const latD = c[1] >= 0 ? 'N' : 'S';
    const lonD = c[0] >= 0 ? 'E' : 'W';
    return `${Math.abs(c[1]).toFixed(4)}°${latD}, ${Math.abs(c[0]).toFixed(4)}°${lonD}`;
  }

  function clearMapOverlays(mapa) {
    if (mobMarker) { mobMarker.remove(); mobMarker = null; }
    if (driftMarker) { driftMarker.remove(); driftMarker = null; }
    if (!mapa) return;
    if (mapa.getLayer('sk-mob-drift-line')) mapa.removeLayer('sk-mob-drift-line');
    if (mapa.getSource('sk-mob-drift-src')) mapa.removeSource('sk-mob-drift-src');
  }

  function drawDriftLine(mapa, origin, target) {
    if (!mapa || !origin || !target) return;
    const fc = {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: [origin, target] }
      }]
    };
    if (mapa.getSource('sk-mob-drift-src')) {
      mapa.getSource('sk-mob-drift-src').setData(fc);
    } else {
      mapa.addSource('sk-mob-drift-src', { type: 'geojson', data: fc });
      mapa.addLayer({
        id: 'sk-mob-drift-line',
        type: 'line',
        source: 'sk-mob-drift-src',
        paint: { 'line-color': '#ff922b', 'line-width': 2.5, 'line-dasharray': [3, 2] }
      });
    }
  }

  function stopWatch() {
    if (watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  async function fetchWindForPoint(coords) {
    const fc = window.__orcaActiveRoute && window.__orcaActiveRoute.forecast;
    if (fc && fc.w && fc.w.hourly && Array.isArray(fc.w.hourly.wind_speed_10m)) {
      const h = new Date().getHours();
      const ws = fc.w.hourly.wind_speed_10m[h];
      const wd = fc.w.hourly.wind_direction_10m && fc.w.hourly.wind_direction_10m[h];
      if (typeof ws === 'number') windKn = Math.max(0, Math.round(ws));
      if (typeof wd === 'number') windDirDeg = Math.round(wd);
      return;
    }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords[1].toFixed(4)}&longitude=${coords[0].toFixed(4)}&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kn`;
      const res = await fetch(url).then(r => r.json());
      if (res && res.current) {
        if (typeof res.current.wind_speed_10m === 'number') windKn = Math.max(0, Math.round(res.current.wind_speed_10m));
        if (typeof res.current.wind_direction_10m === 'number') windDirDeg = Math.round(res.current.wind_direction_10m);
      }
    } catch (_) {}
  }

  mod.onClose = () => {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
  };

  mod.render = (box, mapa) => {
    const boatName = (localStorage.getItem('sk_fp_boat') || 'JEDNOSTKA').toUpperCase();
    const crewCount = localStorage.getItem('sk_fp_crew') || '2';

    box.innerHTML = `
      <button id="mob-main-btn" type="button" style="width:100%;padding:12px 10px;border-radius:8px;border:2px solid #ff6b6b;background:#c92a2a;color:#fff;font-size:13px;font-weight:800;letter-spacing:0.6px;cursor:pointer;margin-bottom:8px;user-select:none;">
        ZAZNACZ MOB
      </button>

      <div style="display:grid;grid-template-columns:108px 1fr;gap:6px;margin-bottom:8px;">
        <div class="sk-card" style="margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;">
          <svg id="mob-compass" viewBox="0 0 100 100" width="84" height="84">
            <circle cx="50" cy="50" r="45" fill="#14171f" stroke="#384354" stroke-width="2"/>
            <text x="50" y="16" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="700">N</text>
            <text x="50" y="92" text-anchor="middle" fill="#b0b8c4" font-size="9">S</text>
            <text x="90" y="53" text-anchor="middle" fill="#b0b8c4" font-size="9">E</text>
            <text x="11" y="53" text-anchor="middle" fill="#b0b8c4" font-size="9">W</text>
            <g id="mob-needle" transform="rotate(0 50 50)">
              <polygon points="50,14 57,50 43,50" fill="#f03e3e"/>
              <polygon points="50,86 57,50 43,50" fill="#495057"/>
              <circle cx="50" cy="50" r="4" fill="#ffffff"/>
            </g>
          </svg>
          <div id="mob-dist" style="font-size:11px;font-weight:700;color:#fca5a5;margin-top:3px;">– NM · –°</div>
        </div>

        <div class="sk-card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;">
          <div class="sk-card-hdr"><span>MELDUNEK MAYDAY</span><button id="mob-copy" type="button" class="sk-btn-sec" style="padding:2px 6px;font-size:10px;">Kopiuj</button></div>
          <textarea id="mob-mayday-txt" rows="5" style="width:100%;box-sizing:border-box;background:#14171f;border:1px solid #2b3340;color:#fff;border-radius:5px;padding:5px;font-size:10px;line-height:1.35;resize:none;"></textarea>
        </div>
      </div>

      <div class="sk-card">
        <div class="sk-card-hdr"><span>ZNOS (CZAS + WIATR)</span><span id="mob-elapsed" style="font-size:10px;color:#fca5a5;">00:00</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px;">
          <div><span class="sk-lbl">Wiatr (kt)</span><input id="mob-wind-kn" type="number" min="0" max="100" value="${windKn}" class="sk-inp"></div>
          <div><span class="sk-lbl">Wiatr z (°)</span><input id="mob-wind-dir" type="number" min="0" max="359" value="${windDirDeg}" class="sk-inp"></div>
        </div>
        <div id="mob-drift-info" style="font-size:10px;color:#ffd43b;">Brak aktywnego MOB</div>
      </div>

      <div class="sk-card">
        <div class="sk-card-hdr"><span>ŚCIĄGA UKF (VHF)</span></div>
        ${VHF_CHEAT.map(v => `<div style="display:flex;justify-content:space-between;gap:6px;padding:2px 0;border-bottom:1px solid #242b38;font-size:10px;"><b style="color:#fca5a5;white-space:nowrap;">${v.ch}</b><span style="text-align:right;">${v.role}</span></div>`).join('')}
      </div>

      <div class="sk-card">
        <div class="sk-card-hdr"><span>TELEFONY RATUNKOWE</span></div>
        <div style="display:grid;grid-template-columns:1fr;gap:4px;">
          ${SAR_PHONES.map(p => `<a href="tel:${p.tel}" style="display:flex;justify-content:space-between;align-items:center;background:#14171f;border:1px solid #303947;border-radius:6px;padding:6px 8px;color:#fff;text-decoration:none;font-size:11px;font-weight:600;"><span>${p.label}</span><span style="color:#51cf66;">${p.disp}</span></a>`).join('')}
        </div>
      </div>
    `;

    const mainBtn = box.querySelector('#mob-main-btn');
    const txtArea = box.querySelector('#mob-mayday-txt');
    const needle = box.querySelector('#mob-needle');
    const distEl = box.querySelector('#mob-dist');
    const elapsedEl = box.querySelector('#mob-elapsed');
    const windKnInp = box.querySelector('#mob-wind-kn');
    const windDirInp = box.querySelector('#mob-wind-dir');
    const driftInfoEl = box.querySelector('#mob-drift-info');

    let lastBoatCoords = null;

    function getDriftState() {
      if (!mobActive || !mobCoords || !mobStartedAt) {
        return { driftNm: 0, driftToDeg: 0, driftCoords: null, elapsedMin: 0 };
      }
      const wKn = Math.max(0, parseFloat(windKnInp.value) || 0);
      const wFrom = ((parseFloat(windDirInp.value) || 0) % 360 + 360) % 360;
      const driftToDeg = (wFrom + 180) % 360;
      const elapsedHr = Math.max(0, (Date.now() - mobStartedAt) / 3600000);
      // Uproszczony dryf wiatrowy człowieka za burtą: ~3% prędkości wiatru
      const driftSpeedKt = wKn * 0.03;
      const driftNm = driftSpeedKt * elapsedHr;
      const driftCoords = movePointNm(mobCoords, driftToDeg, driftNm);
      return { driftNm, driftToDeg, driftCoords, elapsedMin: Math.floor((Date.now() - mobStartedAt) / 60000) };
    }

    function updateMaydayText() {
      const posStr = fmtCoord(mobCoords);
      const tStr = mobStartedAt ? new Date(mobStartedAt).toTimeString().slice(0, 5) : new Date().toTimeString().slice(0, 5);
      const { driftNm, driftToDeg, driftCoords } = getDriftState();
      const driftLine = mobActive && driftCoords
        ? `Dryf: ${driftNm.toFixed(2)} NM w ${Math.round(driftToDeg)}° -> ${fmtCoord(driftCoords)}\n`
        : '';
      txtArea.value =
        `MAYDAY, MAYDAY, MAYDAY\n` +
        `Tu ${boatName}, ${boatName}, ${boatName}\n` +
        `Pozycja: ${posStr} (czas ${tStr})\n` +
        driftLine +
        `Człowiek za burtą (MOB), załoga: ${crewCount}\n` +
        `Wymagana natychmiastowa pomoc. Odbiór.`;
    }

    function updateTracking(currentCoords) {
      if (!mobActive || !mobCoords) return;
      if (currentCoords) lastBoatCoords = currentCoords;

      const { driftNm, driftToDeg, driftCoords, elapsedMin } = getDriftState();
      const mm = String(elapsedMin % 60).padStart(2, '0');
      const hh = String(Math.floor(elapsedMin / 60)).padStart(2, '0');
      elapsedEl.textContent = `${hh}:${mm}`;

      driftInfoEl.textContent =
        `Znos: ${driftNm.toFixed(2)} NM (${Math.round(driftNm * 1852)} m) · kier. ${Math.round(driftToDeg)}°`;

      if (mapa && driftCoords) {
        if (!driftMarker) {
          const del = document.createElement('div');
          del.style.cssText = 'width:12px;height:12px;border-radius:50%;background:#ff922b;border:2px solid #fff;box-shadow:0 0 8px #ff922b;';
          driftMarker = new maplibregl.Marker({ element: del }).setLngLat(driftCoords).addTo(mapa);
        } else {
          driftMarker.setLngLat(driftCoords);
        }
        drawDriftLine(mapa, mobCoords, driftCoords);
      }

      if (lastBoatCoords && driftCoords) {
        const { dist, brg } = calcBearingNm(lastBoatCoords, driftCoords);
        needle.setAttribute('transform', `rotate(${Math.round(brg)} 50 50)`);
        distEl.textContent = `${dist.toFixed(2)} NM · ${Math.round(brg)}°`;
      }
      updateMaydayText();
    }

    function syncMainBtn() {
      if (!mobActive) {
        mainBtn.textContent = 'ZAZNACZ MOB';
        mainBtn.style.background = '#c92a2a';
        mainBtn.style.borderColor = '#ff6b6b';
      } else {
        mainBtn.textContent = 'PRZYTRZYMAJ 2s: ZAKOŃCZ MOB';
        mainBtn.style.background = '#7f1d1d';
        mainBtn.style.borderColor = '#fca5a5';
      }
    }

    function activateMob() {
      const fallback = mapa ? [mapa.getCenter().lng, mapa.getCenter().lat] : [18.65, 54.55];
      const applyCoords = async (coords) => {
        mobActive = true;
        mobCoords = coords;
        mobStartedAt = Date.now();
        if (typeof window.addLogMobEvent === 'function') {
          window.addLogMobEvent(coords, 'Zaznaczono MOB');
        }
        clearMapOverlays(mapa);
        await fetchWindForPoint(coords);
        windKnInp.value = String(windKn);
        windDirInp.value = String(windDirDeg);

        if (mapa) {
          const el = document.createElement('div');
          el.style.cssText = 'width:18px;height:18px;border-radius:50%;background:#f03e3e;border:3px solid #fff;box-shadow:0 0 12px #f03e3e;';
          mobMarker = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(mapa);
          mapa.easeTo({ center: coords, duration: 500 });
        }

        syncMainBtn();
        updateTracking(lastBoatCoords || coords);

        stopWatch();
        tickTimer = setInterval(() => updateTracking(lastBoatCoords), 5000);
        if (navigator.geolocation) {
          watchId = navigator.geolocation.watchPosition(
            (p) => updateTracking([p.coords.longitude, p.coords.latitude]),
            () => {},
            { enableHighAccuracy: true, maximumAge: 2000 }
          );
        }
      };

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (p) => applyCoords([p.coords.longitude, p.coords.latitude]),
          () => applyCoords(fallback),
          { enableHighAccuracy: true, timeout: 4000 }
        );
      } else {
        applyCoords(fallback);
      }
    }

function deactivateMob() {
      if (mobActive && mobCoords && typeof window.addLogMobEvent === 'function') {
        window.addLogMobEvent(mobCoords, 'Zakończono MOB');
      }
      mobActive = false;
      mobCoords = null;
      mobStartedAt = null;
      lastBoatCoords = null;
      stopWatch();
      clearMapOverlays(mapa);
      needle.setAttribute('transform', 'rotate(0 50 50)');
      distEl.textContent = '– NM · –°';
      elapsedEl.textContent = '00:00';
      driftInfoEl.textContent = 'Brak aktywnego MOB';
      syncMainBtn();
      updateMaydayText();
    }

    const startHold = () => {
      if (!mobActive) return;
      mainBtn.textContent = 'TRZYMAJ... ZAKOŃCZ MOB';
      holdTimer = setTimeout(() => {
        holdTimer = null;
        deactivateMob();
      }, 2000);
    };

    const cancelHold = () => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      syncMainBtn();
    };

    mainBtn.addEventListener('click', () => {
      if (!mobActive) activateMob();
    });
    mainBtn.addEventListener('pointerdown', startHold);
    mainBtn.addEventListener('pointerup', cancelHold);
    mainBtn.addEventListener('pointerleave', cancelHold);
    mainBtn.addEventListener('pointercancel', cancelHold);

    windKnInp.addEventListener('input', () => updateTracking(lastBoatCoords));
    windDirInp.addEventListener('input', () => updateTracking(lastBoatCoords));

    box.querySelector('#mob-copy').onclick = () => {
      navigator.clipboard?.writeText(txtArea.value);
    };

    syncMainBtn();
    updateTracking(lastBoatCoords);
  };
})();
