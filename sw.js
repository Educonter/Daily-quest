// Works offline. Every release has its own cache, filled completely before it takes over, so versions never mix.
// The list below is written by tools/release.mjs. Run `npm run release` after changing any file in it.
const RELEASE = '239ee3c0465adaf4';
const FILES = {
  './': '94967f86067f2ac7',
  'manifest.webmanifest': '00a2272baab248ad',
  'art/cha.webp': '57a49f643415bd03',
  'art/con.webp': 'd7be710c2ecad65f',
  'art/dex.webp': '2fb350de6a16165d',
  'art/dragons/1.webp': '5ff2d93d87fd7348',
  'art/dragons/10.webp': 'ff5c990a144c8e73',
  'art/dragons/11.webp': '1208b8ca80712fdc',
  'art/dragons/12.webp': 'aed76034c98f37c3',
  'art/dragons/2.webp': 'acc94d07fd26bd28',
  'art/dragons/3.webp': '65f1d47bf653c642',
  'art/dragons/4.webp': '82c4b5b0d66ba761',
  'art/dragons/5.webp': 'be1b9d3093652ffa',
  'art/dragons/6.webp': '51b918bf05b05580',
  'art/dragons/7.webp': '598bfecc818690ed',
  'art/dragons/8.webp': '5f1dfdfae2cd5c89',
  'art/dragons/9.webp': 'b0687b782eccbc77',
  'art/gear/bathrobe.webp': '101376a80cacf64e',
  'art/gear/binlid.webp': 'e7c2f826ed41b1f5',
  'art/gear/clipboard.webp': '04d7c04aec3d12b8',
  'art/gear/colander.webp': '5422dfc46057f9ac',
  'art/gear/crown.webp': '6ba4979de42da2a2',
  'art/gear/duster.webp': 'c1c21fff1f7a8379',
  'art/gear/duvet.webp': 'fda55d6bf48995e8',
  'art/gear/laundry.webp': 'a8ba9772e8bf4960',
  'art/gear/mitt.webp': '2c592b87ff96a680',
  'art/gear/mop.webp': '898d65441930fd11',
  'art/gear/mug.webp': 'bdd13fa4ddf9b3f9',
  'art/gear/plunger.webp': '569a7548d7d69c5e',
  'art/gear/saucepan.webp': '888d5bd24045ab9c',
  'art/gear/showercap.webp': '6f1d6894c3eef231',
  'art/gear/spatula.webp': 'd98188f37fa2eac7',
  'art/gear/teatowel.webp': '48f248b447ba08fb',
  'art/heroes/barbarian-1-face.webp': '4d0f9ac3ad5fbca1',
  'art/heroes/barbarian-1.webp': 'a2535400858bb65e',
  'art/heroes/barbarian-2-face.webp': '5611fbe1f4c744be',
  'art/heroes/barbarian-2.webp': '99695613afec51ee',
  'art/heroes/bard-1-face.webp': '7f6c5a3cd389f9ab',
  'art/heroes/bard-1.webp': '440222985130178e',
  'art/heroes/bard-2-face.webp': '2808ae9f52ab7294',
  'art/heroes/bard-2.webp': '858e53e40dc17a06',
  'art/heroes/cleric-1-face.webp': '3a30226d8d0f7e0c',
  'art/heroes/cleric-1.webp': 'af8dab9eef30877d',
  'art/heroes/cleric-2-face.webp': '64344e7a653dbf98',
  'art/heroes/cleric-2.webp': '85e20c80aa1efbbf',
  'art/heroes/fighter-1-face.webp': 'fa7ecd9359baf299',
  'art/heroes/fighter-1.webp': 'b5c0b90aebe520a9',
  'art/heroes/fighter-2-face.webp': '641528cc8815b405',
  'art/heroes/fighter-2.webp': 'f3866a2d6da279f9',
  'art/heroes/rogue-1-face.webp': '83d3801924478a42',
  'art/heroes/rogue-1.webp': 'eb4ec8f6903e2138',
  'art/heroes/rogue-2-face.webp': 'a9025eaf48b3c7bf',
  'art/heroes/rogue-2.webp': '2dd07276086af52c',
  'art/heroes/wizard-1-face.webp': 'd3a63822a1f8c4cf',
  'art/heroes/wizard-1.webp': 'd49e89189e020746',
  'art/heroes/wizard-2-face.webp': 'a42d114106fae9eb',
  'art/heroes/wizard-2.webp': '05891f823684b07e',
  'art/int.webp': '427907874195552d',
  'art/pet/dragon.webp': 'e3210471d9d9dc93',
  'art/pet/drake.webp': '91d127af47693e8a',
  'art/pet/egg.webp': '775f91bc8d10ce0a',
  'art/pet/hatchling.webp': '5f0bd012bbc5ed63',
  'art/str.webp': '7f3ff855bbbede8d',
  'art/wis.webp': '0f21db7423c73ac3',
  'css/app.css': '9e4bf91519180ced',
  'fonts/rakkas-latin-ext.woff2': 'b1e13f0f6056e7e1',
  'fonts/rakkas-latin.woff2': '75766a95032a56c1',
  'icons/icon-180.png': '5c56a1d894bf5733',
  'icons/icon-192.png': '40e680066ba8e2c7',
  'icons/icon-512.png': 'f0a64d5049014f9c',
  'js/app.js': '13e8b2a575d3c8df',
  'js/cards.js': '44d18a033570db88',
  'js/chores.js': '0ad084421214d7f7',
  'js/dice.js': '686816f041ef4aea',
  'js/hand.js': '53769bc9cebb11cc',
  'js/hero.js': 'd2c992904ff64cb3',
  'js/hoard.js': '18aaf5fa1c3bf4e2',
  'js/lore.js': '124913185d6b7973',
  'js/monsters.js': '8ff4525f531b18b3',
  'js/rules.js': 'ba192058d99d4454',
  'js/sound.js': 'e2720e5da6c51ae5',
  'js/store.js': '82c6a47ea1dc359c',
  'js/tale.js': '0c008a46f9ea7a17',
  'js/tricks.js': '3c0a6e74d66bc3e5',
};

const PREFIX = 'daily-quest-';
const CACHE = PREFIX + RELEASE;

async function sum(res) {
  const hash = await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer());
  return [...new Uint8Array(hash)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** The right version of one file: from an older cache, the browser's cache or the network. */
async function get(path, want) {
  const old = await caches.match(path);
  if (old && await sum(old) === want) return old;
  const res = await fetch(path, { cache: 'no-cache' });
  if (res.ok && await sum(res) === want) return res;
  // A server between releases can still hand out the old file. Ask past its cache, and give up on this update if that fails.
  const again = await fetch(`${path}?v=${want}`, { cache: 'reload' });
  // Some hosts add to the page itself, so that one is taken as served.
  if (again.ok && (path === './' || await sum(again) === want)) return again;
  throw new Error(`Not ready: ${path}`);
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(Object.entries(FILES).map(async ([path, want]) => cache.put(path, await get(path, want))))));
});
self.addEventListener('message', (e) => { if (e.data === 'switch') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const wanted = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
