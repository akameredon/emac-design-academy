// Offline play: network first, cache as the fallback.
const CACHE = 'emac-v7';
const FILES = ['./', 'index.html', 'gamified.html', 'css/app.css', 'css/animations.css', 'icon.svg', 'manifest.webmanifest', ...['lessons', 'story', 'share', 'judge', 'season', 'bosses', 'fx', 'app', 'match', 'studio', 'arena', 'world'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
