/* 내 옷장 — 오프라인 캐시 (같은 출처 정적 파일만, 외부 요청 없음) */
var CACHE = 'naeotjang-v1';
var ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/db.js',
  './js/image.js',
  './js/ui.js',
  './js/bgremove.js',
  './js/editor.js',
  './js/closet.js',
  './js/outfit.js',
  './js/backup.js',
  './js/settings.js',
  './js/app.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, clone); });
        }
        return res;
      });
    })
  );
});
