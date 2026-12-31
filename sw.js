// Works offline. Every release has its own cache, filled completely before it takes over, so versions never mix.
// The list below is written by tools/release.mjs. Run `npm run release` after changing any file in it.
const RELEASE = '17589b2b44e9b48d';
const FILES = {
  './': 'f6df1f28bf68aa80',
  'manifest.webmanifest': 'a55ddfc01d784928',
  'art/cha.webp': '57a49f643415bd03',
  'art/con.webp': 'd7be710c2ecad65f',
  'art/dex.webp': '2fb350de6a16165d',
  'art/gear/bagofholding.webp': '5b4ed97aa9a07966',
  'art/gear/bathrobe.webp': '101376a80cacf64e',
  'art/gear/binlid.webp': 'e7c2f826ed41b1f5',
  'art/gear/clipboard.webp': '04d7c04aec3d12b8',
  'art/gear/colander.webp': '5422dfc46057f9ac',
  'art/gear/crown.webp': '6ba4979de42da2a2',
  'art/gear/duster.webp': 'c1c21fff1f7a8379',
  'art/gear/duvet.webp': 'fda55d6bf48995e8',
  'art/gear/dwarvenplate.webp': '730eda3ee130a9cc',
  'art/gear/elvencloak.webp': 'b2185cc71f0e9bc0',
  'art/gear/flametongue.webp': 'f57fc9375b1f459f',
  'art/gear/laundry.webp': 'a8ba9772e8bf4960',
  'art/gear/mitt.webp': '2c592b87ff96a680',
  'art/gear/mop.webp': '898d65441930fd11',
  'art/gear/mug.webp': 'bdd13fa4ddf9b3f9',
  'art/gear/plunger.webp': '569a7548d7d69c5e',
  'art/gear/ringofprotection.webp': '9615a6f98a4f2f48',
  'art/gear/saucepan.webp': '888d5bd24045ab9c',
  'art/gear/showercap.webp': '6f1d6894c3eef231',
  'art/gear/spatula.webp': 'd98188f37fa2eac7',
  'art/gear/staffoffire.webp': 'ca91af3cb40dda86',
  'art/gear/teatowel.webp': '48f248b447ba08fb',
  'art/gear/vorpalsword.webp': 'a6d26fc0875979e2',
  'art/gear/wingedboots.webp': 'bde7faa11c1380ad',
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
  'art/heroes/druid-1-face.webp': 'c5ad175378dd8a09',
  'art/heroes/druid-1.webp': '7c1286bdad600daf',
  'art/heroes/druid-2-face.webp': '9c4aff56815ef4b0',
  'art/heroes/druid-2.webp': '5f12be74f1289d4a',
  'art/heroes/fighter-1-face.webp': 'fa7ecd9359baf299',
  'art/heroes/fighter-1.webp': 'b5c0b90aebe520a9',
  'art/heroes/fighter-2-face.webp': '641528cc8815b405',
  'art/heroes/fighter-2.webp': 'f3866a2d6da279f9',
  'art/heroes/monk-1-face.webp': '8b1358364783e007',
  'art/heroes/monk-1.webp': '1dad530c24f45401',
  'art/heroes/monk-2-face.webp': '0d4c4f26732d89de',
  'art/heroes/monk-2.webp': '2c0eeb345720a76c',
  'art/heroes/paladin-1-face.webp': 'dba2113b536fcdc9',
  'art/heroes/paladin-1.webp': '09c1f8d34e969e45',
  'art/heroes/paladin-2-face.webp': '499a3dbb7eb1251e',
  'art/heroes/paladin-2.webp': '721606467ebed768',
  'art/heroes/ranger-1-face.webp': 'a08c715f3804f5d4',
  'art/heroes/ranger-1.webp': '12879248b1693bc2',
  'art/heroes/ranger-2-face.webp': '8da0a2c47301ab69',
  'art/heroes/ranger-2.webp': 'cdf89fc43c8b03d1',
  'art/heroes/rogue-1-face.webp': '83d3801924478a42',
  'art/heroes/rogue-1.webp': 'eb4ec8f6903e2138',
  'art/heroes/rogue-2-face.webp': 'a9025eaf48b3c7bf',
  'art/heroes/rogue-2.webp': '2dd07276086af52c',
  'art/heroes/sorcerer-1-face.webp': 'd98486c0da4acf05',
  'art/heroes/sorcerer-1.webp': '5ee6b20d057de585',
  'art/heroes/sorcerer-2-face.webp': '6f4e3b9302545ffb',
  'art/heroes/sorcerer-2.webp': 'acbe442eb10bc88e',
  'art/heroes/warlock-1-face.webp': '46661f140a0a5f21',
  'art/heroes/warlock-1.webp': 'dfa017452d12a213',
  'art/heroes/warlock-2-face.webp': '1f3d620f36c9d402',
  'art/heroes/warlock-2.webp': 'dfb49486d30ce34b',
  'art/heroes/wizard-1-face.webp': 'd3a63822a1f8c4cf',
  'art/heroes/wizard-1.webp': 'd49e89189e020746',
  'art/heroes/wizard-2-face.webp': 'a42d114106fae9eb',
  'art/heroes/wizard-2.webp': '05891f823684b07e',
  'art/int.webp': '427907874195552d',
  'art/monsters/basilisk.webp': 'b50350e1fdf4458d',
  'art/monsters/bluedragon.webp': '2abd25585bbc5ffa',
  'art/monsters/chimera.webp': '9ecd50ec964648b1',
  'art/monsters/cube.webp': '2569f99f34283304',
  'art/monsters/ghost.webp': '707347ebb570b04f',
  'art/monsters/goblin.webp': 'f0f8a9e50cd0682d',
  'art/monsters/golem.webp': 'd817854114859346',
  'art/monsters/greendragon.webp': 'c999c7e4831ca6e2',
  'art/monsters/hydra.webp': 'd3e8851cf9f83a13',
  'art/monsters/kraken.webp': '22a5489c18a917da',
  'art/monsters/lich.webp': '99c7af640e74741f',
  'art/monsters/mimic.webp': '9a6e1c4f6f70d8d6',
  'art/monsters/otyugh.webp': '0e435629a96ee755',
  'art/monsters/owlbear.webp': '1ec6b251de35ca38',
  'art/monsters/pudding.webp': '3497cca140eb83cd',
  'art/monsters/reddragon.webp': '0e3c226849b85599',
  'art/monsters/sphinx.webp': 'f3b34299768f438a',
  'art/monsters/tarrasque.webp': '30617eef6b19435f',
  'art/monsters/vampire.webp': '6a0daf1cb85f8570',
  'art/monsters/wyrmling.webp': '66d863cdad1b67c8',
  'art/pet/dragon.webp': 'e3210471d9d9dc93',
  'art/pet/drake.webp': '91d127af47693e8a',
  'art/pet/egg.webp': '775f91bc8d10ce0a',
  'art/pet/hatchling.webp': '5f0bd012bbc5ed63',
  'art/str.webp': '7f3ff855bbbede8d',
  'art/wis.webp': '0f21db7423c73ac3',
  'css/app.css': 'b601b77a3a1803c4',
  'fonts/alegreya-latin-ext-wght-normal.woff2': '76bf7aac88d90ae4',
  'fonts/alegreya-latin-wght-italic.woff2': 'ad9efeea167f91e4',
  'fonts/alegreya-latin-wght-normal.woff2': '5b1fd9ebedd0033d',
  'fonts/alegreya-sc-latin-700-normal.woff2': 'fc22e393105e3a03',
  'fonts/alegreya-sc-latin-ext-700-normal.woff2': 'cd28a11ff50abbb9',
  'fonts/sofia-sans-semi-condensed-latin-ext-wght-normal.woff2': '429648f453418628',
  'fonts/sofia-sans-semi-condensed-latin-wght-normal.woff2': 'bbea4e2a216a92bb',
  'icons/icon-180.png': '1f2b6fbd8d047854',
  'icons/icon-192.png': '74c4d2d9f4dcfd6f',
  'icons/icon-512.png': '9eda0e81a118d61b',
  'js/app.js': '194fa0762af3e50d',
  'js/art.js': '9f47ee5b994bca36',
  'js/chores.js': '0ad084421214d7f7',
  'js/dice.js': '70ba1ce944a00b43',
  'js/frames.js': '7c49ada9d6c00365',
  'js/hero.js': '479ef4571c467f5f',
  'js/hoard.js': '18aaf5fa1c3bf4e2',
  'js/lore.js': '124913185d6b7973',
  'js/monsters.js': '8ff4525f531b18b3',
  'js/rules.js': 'b722e1d4c72d46f8',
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
