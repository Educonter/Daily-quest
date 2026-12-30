// Saving. On the home screen the game lives in this phone's localStorage.
// Inside a claude.ai artifact it uses the artifact's private database instead, one document per item.

const KEY = 'daily-quest';
export const empty = () => ({ v: 1, hero: null, quests: [], log: [] });

function read(raw) {
  try {
    const s = JSON.parse(raw);
    return s?.v === 1 && Array.isArray(s.quests) && Array.isArray(s.log) ? s : null;
  } catch { return null; }
}

function localStore() {
  let seen = null; // the text last read or written here
  let watching = false;
  function watch(onRemote) {
    if (watching) return;
    watching = true;
    const look = () => {
      const raw = localStorage.getItem(KEY);
      const next = raw && raw !== seen && read(raw);
      if (!next) return;
      seen = raw;
      onRemote(next);
    };
    addEventListener('storage', (e) => { if (e.key === KEY) look(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
  }
  return {
    kind: 'local',
    /** Another window of the app writes to the same place, so its changes are taken in as they happen and on return. */
    async load(onRemote) {
      seen = localStorage.getItem(KEY);
      const state = seen ? read(seen) : empty();
      if (!state) {
        localStorage.setItem(`${KEY}-damaged`, seen); // a new game must not wipe the only copy
        throw Object.assign(new Error('damaged'), { damaged: seen });
      }
      watch(onRemote);
      return state;
    },
    watch,
    async save(state) {
      seen = JSON.stringify(state);
      localStorage.setItem(KEY, seen);
      navigator.storage?.persist?.().catch(() => {});
    },
  };
}

const toDocs = (s) => new Map([
  ...(s.hero ? [['hero', { type: 'hero', value: s.hero }]] : []),
  ...s.quests.map((q, i) => [`q-${q.id}`, { type: 'quest', order: i, value: q }]),
  ...s.log.map((e) => [`l-${e.id}`, { type: 'log', value: e }]),
]);

function fromDocs(docs) {
  const all = docs.map((d) => structuredClone(d.data()));
  return {
    v: 1,
    hero: all.find((d) => d.type === 'hero')?.value ?? null,
    quests: all.filter((d) => d.type === 'quest').sort((a, b) => a.order - b.order).map((d) => d.value),
    log: all.filter((d) => d.type === 'log').map((d) => d.value).sort((a, b) => a.at - b.at),
  };
}

// Compares documents whatever order the database returns their fields in.
const flat = (doc) => JSON.stringify(doc, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
// What the server really holds, by id. Quest order is kept as stored, so a stale one gets rewritten on the next save.
const flatDocs = (docs) => new Map(docs.map((d) => d.data()).map((d) => [d.type === 'hero' ? 'hero' : `${d.type === 'quest' ? 'q' : 'l'}-${d.value.id}`, flat(d)]));

function dbStore(db, userId) {
  const items = db.collection(`data/users/${userId}`);
  let saved = new Map(); // id -> JSON last known to be stored
  let queue = Promise.resolve();
  let pending = 0;
  let take = () => {};
  let failed = false; // this device holds a change the server refused; do not let a snapshot wipe it
  let held = null; // newest snapshot that arrived while a save was open
  const touched = new Set(); // ids written since the last snapshot we took in

  return {
    kind: 'db',
    /** Resolves only on an answer from the server, so a slow start never looks like a new game. */
    load(onRemote) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), 15000);
        let ready = false;
        take = (snapDocs) => {
          const docs = flatDocs(snapDocs), state = fromDocs(snapDocs);
          touched.clear();
          const same = docs.size === saved.size && [...docs].every(([id, json]) => saved.get(id) === json);
          saved = docs;
          if (!ready) { ready = true; clearTimeout(timer); resolve(state); } else if (!same) onRemote(state); // an echo of our own save changes nothing
        };
        items.onSnapshot((snap) => {
          if (snap.metadata?.fromCache) return;
          if (pending || failed) held = snap.docs; else take(snap.docs);
        }, (err) => { clearTimeout(timer); reject(err); });
      });
    },
    save(state) {
      const next = toDocs(state);
      pending++;
      const run = queue.then(async () => {
        for (const [id, doc] of next) {
          const json = flat(doc);
          if (saved.get(id) === json) continue;
          await db.doc(`data/users/${userId}/${id}`).set(doc);
          saved.set(id, json);
          touched.add(id);
        }
        for (const id of [...saved.keys()]) {
          if (next.has(id)) continue;
          await db.doc(`data/users/${userId}/${id}`).delete();
          saved.delete(id);
          touched.add(id);
        }
      }).then(() => { failed = false; }, (err) => { failed = true; throw err; }).finally(() => {
        pending--;
        if (pending || failed || !held) return;
        const late = held, docs = flatDocs(late);
        held = null;
        // One taken before our own writes landed is out of date; a newer one follows.
        if ([...touched].every((id) => docs.get(id) === saved.get(id))) take(late);
      });
      queue = run.catch(() => {});
      return run;
    },
  };
}

export async function openStore() {
  if (!window.claude?.use) return localStore();
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  const id = user && (await user.id());
  if (!db || !id) throw new Error('unavailable');
  return dbStore(db, id);
}
