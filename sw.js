// Giữ một bản của app trong máy để mở được khi mất mạng. BAN đổi theo nội dung, có bản mới thì lần mở sau tự dùng.
const BAN = 'vitien-a85438f40aee', TEP = ["./", "icon-180.png", "icon-192.png", "icon-512.png", "icon.svg", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('vitien-') && k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const tim = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.match(tim, {ignoreSearch: true, cacheName: BAN}).then(r => r || fetch(e.request)));
});
