// 오프라인 실행용: 앱 파일을 휴대폰에 보관해 두고, 인터넷이 없어도 열리게 함
const CACHE = 'bw-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// 인터넷이 되면 새 버전을 받아 보관하고, 안 되면 보관본을 사용
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // GitHub 저장소 주고받기 등 다른 사이트 요청은 건드리지 않음
  const u = new URL(e.request.url);
  if (u.origin !== location.origin && !u.hostname.startsWith('fonts.g')) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
