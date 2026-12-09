// Rebuilds the SkyTEST Lite plugin with the visible names in Spanish.
// Sizes are recomputed from scratch (and compressed records re-compressed), so the
// replacement text may be any length. Run with --verify-roundtrip to prove that a
// rebuild without changes is byte-identical to the input.
//
// usage: node scripts/patch-skytest-es.mjs --plugin <esp> --out <esp> [--verify-roundtrip]
import fs from 'node:fs';
import zlib from 'node:zlib';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const pluginPath = arg('--plugin');
const outPath = arg('--out');
if (!pluginPath || !outPath) {
  console.error('usage: node scripts/patch-skytest-es.mjs --plugin <esp> --out <esp> [--verify-roundtrip]');
  process.exit(2);
}

// Every display name the plugin overrides. Vanilla animals carry English names in
// these overrides, so a Spanish game needs them back.
const names = {
  'Elk Hide': 'Cuero de alce',
  'Reindeer Hide': 'Cuero de ciervo',
  Clam: 'Almeja',
  'Gleda the Goat': 'Gleda la cabra',
  Mudcrab: 'Cangrejo de barro',
  Bear: 'Oso',
  'Cave Bear': 'Oso de las cavernas',
  'Snow Bear': 'Oso polar',
  Cow: 'Vaca',
  Elk: 'Alce',
  Dog: 'Perro',
  Horker: 'Hocico de hielo',
  Horse: 'Caballo',
  Mammoth: 'Mamut',
  'Sabre Cat': 'Gato sable',
  'Snowy Sabre Cat': 'Gato sable nevado',
  Skeever: 'Rata de alcantarilla',
  Slaughterfish: 'Pez de matadero',
  Wolf: 'Lobo',
  'Ice Wolf': 'Lobo de hielo',
  Goat: 'Cabra',
  Lucky: 'Suertudo',
  "Kodlak's Wolf Spirit": 'Espíritu de lobo de Kodlak',
  Rabbit: 'Conejo',
  Fox: 'Zorro',
  'Snow Fox': 'Zorro ártico',
  'Fire Storm': 'Tormenta de fuego',
  'Flaming Thrall': 'Siervo ardiente',
  Chicken: 'Gallina',
  'Pack Member': 'Miembro de la manada',
  Reindeer: 'Ciervo',
  'Pit Wolf': 'Lobo de foso',
  'Wolf Guardian Spirit': 'Espíritu guardián de lobo',
  "Farkas' Wolf Spirit": 'Espíritu de lobo de Farkas',
  "Vilkas' Wolf Spirit": 'Espíritu de lobo de Vilkas',
  'Wolf Spirit': 'Espíritu de lobo',
  Cotton: 'Algodón',
};

const b = fs.readFileSync(pluginPath);
const headerSize = b.readUInt32LE(4);
const headerEnd = 24 + headerSize;

function parseSubs(data) {
  const subs = [];
  let s = 0;
  while (s + 6 <= data.length) {
    const sig = data.toString('ascii', s, s + 4);
    const len = data.readUInt16LE(s + 4);
    subs.push({ sig, data: data.subarray(s + 6, s + 6 + len) });
    s += 6 + len;
  }
  return subs;
}

function parseRange(buf, start, end) {
  const nodes = [];
  let p = start;
  while (p + 24 <= end) {
    const sig = buf.toString('ascii', p, p + 4);
    const size = buf.readUInt32LE(p + 4);
    if (sig === 'GRUP') {
      nodes.push({
        kind: 'group',
        sig,
        label: Buffer.from(buf.subarray(p + 8, p + 12)),
        extra: Buffer.from(buf.subarray(p + 12, p + 24)),
        children: parseRange(buf, p + 24, p + size),
      });
      p += size;
      continue;
    }
    const flags = buf.readUInt32LE(p + 8);
    const data = buf.subarray(p + 24, p + 24 + size);
    const node = {
      kind: 'record',
      sig,
      flags,
      formId: buf.readUInt32LE(p + 12),
      vc: buf.readUInt32LE(p + 16),
      version: buf.readUInt16LE(p + 20),
      unknown: buf.readUInt16LE(p + 22),
    };
    if (flags & 0x40000) {
      node.compressed = true;
      node.original = Buffer.from(data);
      node.subs = parseSubs(zlib.inflateSync(data.subarray(4)));
    } else {
      node.subs = parseSubs(data);
    }
    nodes.push(node);
    p += 24 + size;
  }
  return nodes;
}

const nodes = parseRange(b, headerEnd, b.length);
const roundtrip = process.argv.includes('--verify-roundtrip');
const touched = [];
const applied = new Set();

if (!roundtrip) {
  const walk = (n) => {
    if (n.kind === 'group') { n.children.forEach(walk); return; }
    for (const sub of n.subs) {
      if (sub.sig !== 'FULL' && sub.sig !== 'DESC') continue;
      const current = sub.data.toString('latin1').replace(/\0+$/, '');
      if (!Object.prototype.hasOwnProperty.call(names, current)) continue;
      sub.data = Buffer.concat([Buffer.from(names[current], 'latin1'), Buffer.from([0])]);
      n.dirty = true;
      applied.add(current);
      touched.push({ sig: n.sig, formId: n.formId, from: current, to: names[current], compressed: !!n.compressed });
    }
  };
  nodes.forEach(walk);

  const missing = Object.keys(names).filter((k) => !applied.has(k));
  if (missing.length) {
    console.error(`names not found in the plugin: ${missing.join(' | ')}`);
    process.exit(1);
  }
}

function recordBuffer(n) {
  let data;
  if (n.compressed && !n.dirty) {
    data = n.original;
  } else if (n.compressed) {
    const raw = Buffer.concat(n.subs.map((s) => {
      const head = Buffer.alloc(6);
      head.write(s.sig, 0, 'ascii');
      head.writeUInt16LE(s.data.length, 4);
      return Buffer.concat([head, s.data]);
    }));
    const packed = zlib.deflateSync(raw, { level: 9 });
    const head = Buffer.alloc(4);
    head.writeUInt32LE(raw.length, 0);
    data = Buffer.concat([head, packed]);
  } else {
    data = Buffer.concat(n.subs.map((s) => {
      const head = Buffer.alloc(6);
      head.write(s.sig, 0, 'ascii');
      head.writeUInt16LE(s.data.length, 4);
      return Buffer.concat([head, s.data]);
    }));
  }
  const head = Buffer.alloc(24);
  head.write(n.sig, 0, 'ascii');
  head.writeUInt32LE(data.length, 4);
  head.writeUInt32LE(n.flags, 8);
  head.writeUInt32LE(n.formId, 12);
  head.writeUInt32LE(n.vc, 16);
  head.writeUInt16LE(n.version, 20);
  head.writeUInt16LE(n.unknown, 22);
  return Buffer.concat([head, data]);
}

function groupBuffer(n) {
  const payload = Buffer.concat(n.children.map((c) => (c.kind === 'group' ? groupBuffer(c) : recordBuffer(c))));
  const head = Buffer.alloc(24);
  head.write('GRUP', 0, 'ascii');
  head.writeUInt32LE(payload.length + 24, 4);
  n.label.copy(head, 8);
  n.extra.copy(head, 12);
  return Buffer.concat([head, payload]);
}

const body = Buffer.concat(nodes.map((n) => (n.kind === 'group' ? groupBuffer(n) : recordBuffer(n))));
const header = Buffer.from(b.subarray(0, headerEnd));
const output = Buffer.concat([header, body]);

if (roundtrip) {
  fs.writeFileSync(outPath, output);
  const same = output.length === b.length && output.equals(b);
  console.log(`roundtrip: input ${b.length} bytes, output ${output.length} bytes, identical=${same}`);
  if (!same) process.exit(1);
  process.exit(0);
}

fs.writeFileSync(outPath, output);

// Verify: same records in the same order, and exactly the patched ones differ.
const after = parseRange(output, headerEnd, output.length);
const flatten = (list, out = []) => {
  for (const n of list) {
    if (n.kind === 'group') flatten(n.children, out);
    else out.push(n);
  }
  return out;
};
const before = flatten(parseRange(b, headerEnd, b.length));
const afterList = flatten(after);
if (before.length !== afterList.length) {
  console.error(`record count changed: ${before.length} -> ${afterList.length}`);
  process.exit(1);
}
const signature = (n) => n.subs.map((s) => s.sig + ':' + s.data.toString('hex')).join('|');
let diffs = 0;
for (let i = 0; i < before.length; i++) {
  if (before[i].sig !== afterList[i].sig || before[i].formId !== afterList[i].formId) {
    console.error(`record order changed at ${i}`);
    process.exit(1);
  }
  if (signature(before[i]) !== signature(afterList[i])) diffs++;
}
if (diffs !== touched.length) {
  console.error(`unexpected modified records: ${diffs} (patched ${touched.length})`);
  process.exit(1);
}

// No display name may still be in English anywhere in the rebuilt plugin.
const leftovers = new Set();
for (const n of afterList) {
  for (const sub of n.subs) {
    if (sub.sig !== 'FULL' && sub.sig !== 'DESC') continue;
    const text = sub.data.toString('latin1').replace(/\0+$/, '');
    if (Object.prototype.hasOwnProperty.call(names, text)) leftovers.add(text);
  }
}
if (leftovers.size) {
  console.error(`untranslated names left: ${[...leftovers].join(' | ')}`);
  process.exit(1);
}
console.log(`patched ${touched.length} record(s) with ${applied.size} names; size ${b.length} -> ${output.length}`);
