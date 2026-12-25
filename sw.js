// Giu trang trong may: co ban luu thi hien ngay, dong thoi lay ban moi cho lan sau.
const KHO = 'cu-dem-18';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cu-dem-') && k !== KHO).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  e.respondWith((async () => {
    const kho = await caches.open(KHO), khoa = u.origin + u.pathname, cu = await kho.match(khoa);
    const moi = fetch(khoa, { cache: 'no-cache' }).then(async r => { if (r.status === 200) await kho.put(khoa, r.clone()); return r; });
    if (!cu) return moi;
    e.waitUntil(moi.catch(() => {}));
    return cu;
  })());
});
