// Validate Blender exports before copying. Usage: node validate_actors.mjs SOURCE OUTPUT [--copy]
import fs from 'node:fs';
import path from 'node:path';
const [source, output, mode] = process.argv.slice(2);
function gltf(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 0, 4) !== 'glTF' || b.readUInt32LE(4) !== 2) throw Error('Invalid GLB');
  return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)).trim());
}
function list(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? list(p) : p.toLowerCase().endsWith('.glb') ? [p] : [];
  });
}
function signature(g) {
  const names = x => (x ?? []).map(v => v.name ?? '').sort();
  const durations = (g.animations ?? []).map(a => [
    a.name ?? '',
    Math.round(Math.max(0, ...a.samplers.map(s => g.accessors[s.input]?.max?.[0] ?? 0)) * 100),
  ]);
  return JSON.stringify({
    meshes: (g.meshes ?? []).length,
    skins: (g.skins ?? []).map(s => s.joints.length).sort((a,b) => a-b),
    animations: durations,
    images: names(g.images),
  });
}
let ok = 0, skipped = 0;
for (const category of ['Monster','NPC','Player']) {
  for (const original of list(path.join(source, category))) {
    const relative = path.relative(source, original);
    const converted = path.join(output, relative);
    try {
      if (signature(gltf(original)) !== signature(gltf(converted))) throw Error('signature differs');
      if (mode === '--copy') fs.copyFileSync(converted, original);
      ok++;
    } catch (e) { skipped++; console.log('SKIP', relative, e.message); }
  }
}
console.log(JSON.stringify({ ok, skipped, copied: mode === '--copy' }));
