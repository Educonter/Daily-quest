// Writes the list of files and their checksums into sw.js. Run with: npm run release.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const sum = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);

export function stamped() {
  const found = ['css', 'js', 'fonts', 'art', 'icons'].flatMap((dir) => readdirSync(new URL(dir, root), { recursive: true }).map((f) => `${dir}/${f}`.replaceAll('\\', '/')))
    .filter((f) => /\.(css|js|woff2|webp|png)$/.test(f)).sort();
  const files = { './': sum(readFileSync(new URL('index.html', root))) };
  for (const f of ['manifest.webmanifest', ...found]) files[f] = sum(readFileSync(new URL(f, root)));
  return readFileSync(new URL('sw.js', root), 'utf8')
    .replace(/const RELEASE = '.*';/, `const RELEASE = '${sum(JSON.stringify(files))}';`)
    .replace(/const FILES = \{[^}]*\};/, `const FILES = ${JSON.stringify(files, null, 2).replaceAll('"', "'").replace(/'\n}/, "',\n}")};`);
}
if (process.argv[1]?.endsWith('release.mjs')) writeFileSync(new URL('sw.js', root), stamped());
