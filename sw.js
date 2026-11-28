/* 수달 비서실 서비스 워커 — 오프라인에서도 앱처럼 열리게
   - 셸 파일은 설치할 때 네트워크에서 새로 받아 둡니다(cache: 'reload').
   - 평소에는 네트워크 우선, 실패하면 캐시로 열어 줍니다.
     → 새 버전을 올리면 기존 설치 앱도 다음 실행에 바로 새 화면을 받습니다. */
const CACHE = 'sudar-office-v4';
const ASSET_V = '20261128b';
const SHELL = [
  './',
  './index.html',
  './styles.css?v=' + ASSET_V,
  './app.js?v=' + ASSET_V,
  './manifest.json',
  './assets/office-map.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 문서 요청: 네트워크 우선, 실패하면 캐시된 셸
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // 그 외 정적 자원: 네트워크 우선, 실패하면 캐시
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
