/* AI Tutor Bharat — offline cache. Bump CACHE when shell files change. */
var CACHE = "atb-v12";
var FILES = ["./", "index.html", "style.css", "app.js", "content.js", "packs-tier2.js", "packs-maths1.js", "packs-maths2.js", "packs-depth1.js", "packs-depth2.js", "packs-tier3.js", "packs-maths3.js", "packs-depth3.js", "packs-tier4a.js", "packs-tier4b.js", "packs-maths4a.js", "packs-maths4b.js", "packs-depth4a.js", "packs-depth4b.js", "manifest.json", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match("index.html"); });
    })
  );
});
