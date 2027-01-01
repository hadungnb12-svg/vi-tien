// Giữ một bản của app trong máy để mở được khi mất mạng. BAN đổi theo nội dung.
const BAN = 'thuctinh-5fe285368925', TEP = ["./", "icon-180.png"], GOC = new URL('./', location.href).pathname;
self.addEventListener('install', e => e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
// Báo cho trang đang mở. Máy nào đã có app Ví tiền thì lần đầu vào đây hiện trang Ví tiền, vì app đó trả lời thay cho cả thư mục của nó; nghe 'ban-moi' là nó tải lại và ra đúng trang này.
const bao = c => new Promise(k => {
  const m = new MessageChannel(), t = setTimeout(() => k(c.navigate(c.url)), 800);
  m.port1.onmessage = () => { clearTimeout(t); k(); }; c.postMessage('ban-moi', [m.port2]);
}).catch(() => {});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('thuctinh-') && k !== BAN) await caches.delete(k);
  await self.clients.claim();
  self.clients.matchAll({type: 'window'}).then(l => l.forEach(bao));
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const t = u.pathname === GOC || u.pathname === GOC + 'index.html' ? './' : u.pathname.slice(GOC.length);
  if (u.pathname.startsWith(GOC) && TEP.includes(t)) e.respondWith(caches.match(t, {ignoreSearch: true, cacheName: BAN}).then(r => r || fetch(e.request))); // app Android và ảnh bìa thì để tải từ mạng
});
