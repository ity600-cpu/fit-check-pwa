const CACHE_PREFIX = "fitcheck-";
const CACHE_NAME = `${CACHE_PREFIX}v5`;
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/ui.js",
  "./js/calc-vo2max.js",
  "./js/calc-1rm.js",
  "./js/calc-hr.js",
  "./js/calc-member.js",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-192.png",
  "./icons/icon-256.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      // HTTP 캐시에 남은 옛 파일이 새 버전에 섞이지 않도록 서버에서 다시 받는다.
      .then((cache) => cache.addAll(CORE_ASSETS.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // 같은 도메인(github.io)의 다른 앱 캐시는 건드리지 않는다.
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Cache-First: 정적 자원만 다루는 계산기이므로 캐시를 우선 서빙하고,
// 캐시에 없을 때만 네트워크로 가져와 캐시에 채워둔다.
// 파일을 수정하면 CACHE_NAME의 버전을 올려야 기존 사용자에게 반영된다.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          // 404 같은 오류 응답은 캐시에 남기지 않는다.
          if (response.ok) {
            const clone = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)));
          }
          return response;
        })
        .catch(() => {
          if (event.request.mode === "navigate") return caches.match("./index.html");
          return Response.error();
        });
    })
  );
});
