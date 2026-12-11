import path from 'node:path';
import {readFile, readdir} from 'node:fs/promises';

// Inspect actual Studio exports, including the conversion report, before casting.
const root = path.resolve(process.argv[2] ?? '.', 'public/assets/characters');
let count = 0;
for (const rig of await readdir(root, {withFileTypes: true})) {
  if (!rig.isDirectory()) continue;
  for (const dir of await readdir(path.join(root, rig.name), {withFileTypes: true})) {
    if (!dir.isDirectory()) continue;
    const folder = path.join(root, rig.name, dir.name);
    const meta = JSON.parse(await readFile(path.join(folder, 'metadata.json'), 'utf8'));
    const binary = await readFile(path.join(folder, meta.glb));
    if (binary.toString('ascii', 0, 4) !== 'glTF' || binary.readUInt32LE(8) !== binary.length)
      throw Error('Invalid GLB: ' + meta.glb);
    const doc = JSON.parse(binary.toString('utf8', 20, 20 + binary.readUInt32LE(12)));
    const embeddedImages = (doc.images ?? []).filter(i => i.bufferView !== undefined).length;
    const ready = meta.meshesFallback === 0 && meta.meshesResolved > 0 && embeddedImages > 0;
    if (ready) {
      console.log([rig.name, dir.name, 'Roblox ID ' + meta.robloxAssetId, embeddedImages + ' embedded textures',
        path.relative(root, path.join(folder, meta.glb))].join(' | '));
      count++;
    }
  }
}
if (!count) throw Error('No textured Studio characters passed mesh preflight.');

