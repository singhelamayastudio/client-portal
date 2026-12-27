/* Singhe-La Maya PWA service worker.
   index.html already contains all CSS, JS, html2canvas, jsPDF and the logo inline, so the app shell is just the files below.
   Bump CACHE_VERSION whenever you upload a new index.html so phones drop the old copy. */
var CACHE_VERSION = 'slm-shell-v3';
var SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE_VERSION).then(function(c){
    return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(){}); }));   // one missing file never blocks install
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE_VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // never intercept other origins (wa.me, etc.)
  if (req.mode === 'navigate'){                               // page loads: network first so updates arrive, cache when offline
    e.respondWith(fetch(req).then(function(res){
      var copy = res.clone(); caches.open(CACHE_VERSION).then(function(c){ c.put('./index.html', copy); });
      return res;
    }).catch(function(){ return caches.match('./index.html').then(function(r){ return r || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit || fetch(req).then(function(res){
      if (res && res.status === 200){ var copy = res.clone(); caches.open(CACHE_VERSION).then(function(c){ c.put(req, copy); }); }
      return res;
    });
  }));
});
