// Money Diary 離線快取（同網域資源；第一次連網開啟後即可離線使用）
const V = 'money-diary-v1'
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png'])).then(() => self.skipWaiting())) })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)) } return res })
      .catch(() => hit || (r.mode === 'navigate' ? caches.match('./index.html') : undefined))
    return r.mode === 'navigate' ? net.catch(() => hit) : (hit || net)
  }))
})
