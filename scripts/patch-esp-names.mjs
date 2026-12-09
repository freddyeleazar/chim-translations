// Rebuilds a plugin with a JSON name map applied to FULL/DESC fields, recomputing
// record and group sizes (compressed records are inflated and re-deflated). Proves a
// no-change rebuild is byte-identical when given --verify-roundtrip.
//
// usage: node scripts/patch-esp-names.mjs --plugin <esp> --map <names.json> --out <esp> [--verify-roundtrip]
import fs from 'node:fs';
import zlib from 'node:zlib';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const pluginPath = arg('--plugin');
const mapPath = arg('--map');
const outPath = arg('--out');
if (!pluginPath || !mapPath || !outPath) {
  console.error('usage: node scripts/patch-esp-names.mjs --plugin <esp> --map <names.json> --out <esp> [--verify-roundtrip]');
  process.exit(2);
}

const names = JSON.parse(fs.readFileSync(mapPath, 'utf8').replace(/^\uFEFF/, ''));
const subs = new Set((arg('--subs', 'FULL,DESC') || 'FULL,DESC').split(',').map((s) => s.trim().toUpperCase()));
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
const touchedRecords = new Set();
const applied = new Set();

if (!roundtrip) {
  const walk = (n) => {
    if (n.kind === 'group') { n.children.forEach(walk); return; }
    for (const sub of n.subs) {
      if (!subs.has(sub.sig)) continue;
      const current = sub.data.toString('latin1').replace(/\0+$/, '');
      if (!Object.prototype.hasOwnProperty.call(names, current)) continue;
      sub.data = Buffer.concat([Buffer.from(names[current], 'latin1'), Buffer.from([0])]);
      n.dirty = true;
      applied.add(current);
      touchedRecords.add(n.formId);
      touched.push({ sig: n.sig, formId: n.formId, from: current, to: names[current] });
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
    const len = Buffer.alloc(4);
    len.writeUInt32LE(raw.length, 0);
    data = Buffer.concat([len, packed]);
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
  process.exit(same ? 0 : 1);
}

fs.writeFileSync(outPath, output);

const afterList = [];
const flatten = (list) => {
  for (const n of list) {
    if (n.kind === 'group') flatten(n.children);
    else afterList.push(n);
  }
};
flatten(parseRange(output, headerEnd, output.length));

const beforeList = [];
const flattenBefore = (list) => {
  for (const n of list) {
    if (n.kind === 'group') flattenBefore(n.children);
    else beforeList.push(n);
  }
};
flattenBefore(parseRange(b, headerEnd, b.length));

if (beforeList.length !== afterList.length) {
  console.error(`record count changed: ${beforeList.length} -> ${afterList.length}`);
  process.exit(1);
}
const signature = (n) => n.subs.map((s) => s.sig + ':' + s.data.toString('hex')).join('|');
let diffs = 0;
for (let i = 0; i < beforeList.length; i++) {
  if (beforeList[i].sig !== afterList[i].sig || beforeList[i].formId !== afterList[i].formId) {
    console.error(`record order changed at ${i}`);
    process.exit(1);
  }
  if (signature(beforeList[i]) !== signature(afterList[i])) diffs++;
}
if (diffs !== touchedRecords.size) {
  console.error(`unexpected modified records: ${diffs} (patched ${touchedRecords.size} records, ${touched.length} fields)`);
  process.exit(1);
}
console.log(`patched ${touched.length} record(s) with ${applied.size} names; size ${b.length} -> ${output.length}`);
