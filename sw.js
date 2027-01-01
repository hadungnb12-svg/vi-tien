// Giữ một bản của app trong máy để mở được khi mất mạng. BAN đổi theo nội dung, có bản mới thì trang tự tải lại.
const BAN = 'vitien-38b651e48d40', TEP = ["./", "icon-180.png", "icon-192.png", "icon-512.png", "icon.svg", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
// Trang đang mở là bản cũ: báo để nó tự tải lại; bản cũ quá không biết trả lời thì tải lại giúp.
const bao = c => new Promise(k => {
  const m = new MessageChannel(), t = setTimeout(() => k(c.navigate(c.url)), 800);
  m.port1.onmessage = () => { clearTimeout(t); k() }; c.postMessage('ban-moi', [m.port2]);
}).catch(() => {});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const cu = (await caches.keys()).filter(k => k.startsWith('vitien-') && k !== BAN);
  await Promise.all(cu.map(k => caches.delete(k))); await self.clients.claim();
  if (cu.length) self.clients.matchAll({type: 'window'}).then(l => l.forEach(bao));
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const tim = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.match(tim, {ignoreSearch: true, cacheName: BAN}).then(r => r || fetch(e.request)));
});
