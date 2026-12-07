import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const pexFile = arg('--pex');
const mapFile = arg('--map');
const dryRun = process.argv.includes('--dry-run');
if (!pexFile || !mapFile) {
  console.error('usage: node patch-pex-strings.mjs --pex <file.pex> --map <strings.json> [--dry-run]');
  process.exit(2);
}

function parse(buffer) {
  if (buffer.readUInt32BE(0) !== 0xFA57C0DE) throw new Error('not a PEX file');
  const version = `${buffer[4]}.${buffer[5]}`;
  const gameId = buffer.readUInt16BE(6);
  let o = 16;
  const headerStrings = [];
  for (let i = 0; i < 3; i++) {
    const len = buffer.readUInt16BE(o);
    headerStrings.push(buffer.slice(o + 2, o + 2 + len).toString('latin1'));
    o += 2 + len;
  }
  const countOffset = o;
  const count = buffer.readUInt16BE(o);
  o += 2;
  const strings = [];
  for (let i = 0; i < count; i++) {
    const len = buffer.readUInt16BE(o);
    strings.push(buffer.slice(o + 2, o + 2 + len).toString('latin1'));
    o += 2 + len;
  }
  return { version, gameId, headerStrings, strings, tableStart: countOffset, tableEnd: o, tail: buffer.slice(o) };
}

function encode(text) {
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code > 0xff) throw new Error(`character not representable in CP1252: ${JSON.stringify(ch)} in ${JSON.stringify(text)}`);
    if (code >= 0x80 && code <= 0x9f) throw new Error(`character outside CP1252 printable range: 0x${code.toString(16)}`);
  }
  return Buffer.from(text, 'latin1');
}

const original = fs.readFileSync(pexFile);
const parsed = parse(original);
const rawMap = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
// A map may cover several PEX files, keyed by file name, or a single one.
const map = Object.prototype.hasOwnProperty.call(rawMap, path.basename(pexFile)) ? rawMap[path.basename(pexFile)] : rawMap;

const used = new Map();
const updated = parsed.strings.map((value) => {
  if (!Object.prototype.hasOwnProperty.call(map, value)) return value;
  used.set(value, (used.get(value) || 0) + 1);
  return map[value];
});

const missing = Object.keys(map).filter((key) => !used.has(key));
if (missing.length) {
  console.error('strings not found in ' + path.basename(pexFile) + ':');
  for (const key of missing) console.error('  ' + JSON.stringify(key));
  process.exit(1);
}

const parts = [original.slice(0, parsed.tableStart)];
parts.push(Buffer.from([(updated.length >> 8) & 0xff, updated.length & 0xff]));
for (const value of updated) {
  const bytes = encode(value);
  if (bytes.length > 0xffff) throw new Error('string too long');
  parts.push(Buffer.from([(bytes.length >> 8) & 0xff, bytes.length & 0xff]), bytes);
}
parts.push(parsed.tail);
const output = Buffer.concat(parts);

// Round-trip verification using the unmodified tail and the new table.
const check = parse(output);
if (check.strings.length !== updated.length) throw new Error('string count changed');
for (let i = 0; i < updated.length; i++) {
  if (check.strings[i] !== updated[i]) throw new Error(`string ${i} mismatch after patch`);
}
if (!check.tail.equals(parsed.tail)) throw new Error('tail bytes changed');
if (check.headerStrings.join('|') !== parsed.headerStrings.join('|')) throw new Error('header strings changed');

const changed = [...used.keys()].filter((key) => map[key] !== key);
console.log(
  JSON.stringify({
    file: path.basename(pexFile),
    version: parsed.version,
    strings: updated.length,
    replaced: changed.length,
    bytes: `${original.length} -> ${output.length}`,
  }),
);
for (const key of changed) console.log(`  ${JSON.stringify(key)}\n  -> ${JSON.stringify(map[key])}`);

if (dryRun) {
  console.log('dry run: no file written');
  process.exit(0);
}

const backup = `${pexFile}.bak`;
if (!fs.existsSync(backup)) fs.copyFileSync(pexFile, backup);
fs.writeFileSync(pexFile, output);
console.log(`written; backup ${backup}`);
