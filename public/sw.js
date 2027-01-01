// Network-first: you always get the newest files when online; the saved copy is used only when offline.
// Only the app's own files and the Firebase library are kept. Your data never goes into this cache.
const CACHE = "pennylog-v9";
const SDK = "https://www.gstatic.com/firebasejs/";
const JS = ["theme", "core", "data", "sync", "ledger", "charts", "pages", "loans", "sheets", "auth", "review", "csv-import", "statement-import", "insights", "device", "extras", "quick-add", "split-category", "balance-check", "updates", "entry-form", "a11y", "navigation", "actions", "main", "firebase-init"];
const ASSETS = ["./", "./index.html", "./manifest.json", "./css/style.css", "./icons/icon-192.png", "./icons/icon-512.png",
  ...JS.map((f) => "./js/" + f + ".js"),
  ...["app", "auth", "firestore"].map((f) => SDK + "10.13.0/firebase-" + f + ".js")];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  const own = url.origin === self.location.origin && !url.pathname.startsWith("/__/"); // /__/ = Firebase sign-in pages
  if (own && url.pathname.endsWith("/version.json")) return; // the update check must always ask the server
  if (req.method !== "GET" || !(own || req.url.startsWith(SDK))) return; // everything else goes straight to the network
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(req, { ignoreSearch: own });
    const fresh = fetch(req).then((res) => {
      if (res.status === 200) e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
      return res;
    });
    try {
      // On a very slow connection, open the saved copy after 4 seconds instead of a blank page
      const slow = new Promise((r) => setTimeout(r, 4000));
      const first = await Promise.race([fresh, slow]);
      if (first) return first;
      const old = await saved();
      if (old) { fresh.catch(() => {}); return old; }
      return await fresh;
    } catch (err) {
      const old = (await saved()) || (req.mode === "navigate" ? await cache.match("./index.html") : null);
      return old || Response.error();
    }
  })());
});
