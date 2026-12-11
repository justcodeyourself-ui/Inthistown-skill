import {mkdir, readFile, writeFile, access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(process.argv[2] ?? '.');
const source = fileURLToPath(new URL('../assets/', import.meta.url));
await access(path.join(root, 'package.json'));
const jobs = [
  ...['platform.tsx', 'preview.tsx', 'station-shot.tsx', 'shot-check.tsx'].map(
    name => [name, 'src/inthistown-stage/' + name]),
  ...['courier.glb', 'mechanic.glb'].map(name => ['cast/' + name, 'public/inthistown/cast/' + name]),
];
try {
  await access(path.join(root, 'src/components/RobloxSeedCharacter.tsx'));
  jobs.push(['studio-preview.tsx', 'src/inthistown-stage/studio-preview.tsx']);
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
}
// Check every destination before writing. Re-running preserves customized source.
const additions = [];
for (const [src, dest] of jobs) {
  const data = await readFile(path.join(source, src));
  const target = path.join(root, dest);
  try {
    const existing = await readFile(target);
    if (!existing.equals(data)) throw Error('Existing file differs: ' + target + '. Merge your edits before installing.');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    additions.push({target, data});
  }
}
for (const {target, data} of additions) {
  await mkdir(path.dirname(target), {recursive: true});
  await writeFile(target, data, {flag: 'wx'});
}
console.log('Stage ready in ' + root + ' (' + additions.length + ' new files)');

