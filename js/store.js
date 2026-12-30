// Saving. On the home screen the game lives in this phone's localStorage.
// Inside a claude.ai artifact it uses the artifact's private database instead, one document per item.

const KEY = 'daily-quest';
export const empty = () => ({ v: 1, hero: null, quests: [], log: [] });

function localStore() {
  return {
    kind: 'local',
    async load() {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : empty();
    },
    async save(state) {
      localStorage.setItem(KEY, JSON.stringify(state));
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

function dbStore(db, userId) {
  const items = db.collection(`data/users/${userId}`);
  let saved = new Map(); // id -> JSON last known to be stored
  let queue = Promise.resolve();
  let pending = 0;
  const remember = (state) => { saved = new Map([...toDocs(state)].map(([id, d]) => [id, JSON.stringify(d)])); };

  return {
    kind: 'db',
    /** Resolves only on an answer from the server, so a slow start never looks like a new game. */
    load(onRemote) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), 15000);
        let ready = false;
        items.onSnapshot((snap) => {
          if (snap.metadata?.fromCache || pending) return;
          const state = fromDocs(snap.docs);
          remember(state);
          if (ready) onRemote(state);
          else { ready = true; clearTimeout(timer); resolve(state); }
        }, (err) => { clearTimeout(timer); reject(err); });
      });
    },
    save(state) {
      const next = toDocs(state);
      pending++;
      const run = queue.then(async () => {
        for (const [id, doc] of next) {
          const json = JSON.stringify(doc);
          if (saved.get(id) === json) continue;
          await db.doc(`data/users/${userId}/${id}`).set(doc);
          saved.set(id, json);
        }
        for (const id of [...saved.keys()]) {
          if (next.has(id)) continue;
          await db.doc(`data/users/${userId}/${id}`).delete();
          saved.delete(id);
        }
      }).finally(() => { pending--; });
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
