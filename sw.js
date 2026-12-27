const CACHE_NAME = "nawiplaner-v3";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./skipper_suite.js",
  "./sar_dryf.js",
  "./baltyk.js",
  "./flota_cieni.js",
  "./wybrzeze_baltyk.geojson",
  "./granice_morskie.geojson",
  "./poligony_pl.geojson",
  "./farmy_wiatrowe.geojson",
  "./zamkniecia.geojson"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;

  // Dane AIS i pogoda na żywo: najpierw sieć, w razie braku zasięgu pamięć podręczna
  if (url.includes("statki.geojson") || url.includes("open-meteo.com")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Kafelki mapy i pliki aplikacji: zapisuj w pamięci telefonu przy każdym przeglądaniu
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
