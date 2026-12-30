// Works offline: serve from the cache at once and refresh it in the background,
// so an update shows the next time the app opens.
const CACHE = 'daily-quest-v5';
const FILES = ['./', 'css/app.css', 'js/app.js', 'js/rules.js', 'js/tale.js', 'js/hoard.js', 'js/store.js', 'js/hero.js', 'js/dice.js', 'js/cards.js', 'js/hand.js',
  'fonts/rakkas-latin.woff2', 'fonts/rakkas-latin-ext.woff2', 'manifest.webmanifest',
  ...['str', 'dex', 'con', 'int', 'wis', 'cha'].map((k) => `art/${k}.webp`),
  ...['fighter-1', 'fighter-2', 'barbarian-1', 'barbarian-2', 'rogue-1', 'rogue-2', 'wizard-1', 'wizard-2', 'cleric-1', 'cleric-2', 'bard-1', 'bard-2']
    .flatMap((k) => [`art/heroes/${k}.webp`, `art/heroes/${k}-face.webp`]),
  ...Array.from({ length: 12 }, (_, i) => `art/dragons/${i + 1}.webp`),
  ...['egg', 'hatchling', 'drake', 'dragon'].map((k) => `art/pet/${k}.webp`),
  ...['saucepan', 'colander', 'showercap', 'mop', 'plunger', 'duster', 'binlid', 'mitt', 'clipboard', 'teatowel', 'duvet', 'bathrobe', 'crown', 'spatula', 'mug', 'laundry'].map((k) => `art/gear/${k}.webp`),
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('daily-quest-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = caches.open(CACHE).then(async (cache) => {
    const res = await fetch(e.request, { cache: 'no-cache' });
    if (res.ok) await cache.put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fresh));
});
