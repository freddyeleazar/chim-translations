// Builds translations/wwm/es.json from the reviewed TSV files and the extracted list.
// Every key comes from candidates.json, so a typo in the English side is impossible;
// an unknown id or an unused entry fails the build.
//
// usage: node scripts/build-wwm-map.mjs [--check]
import fs from 'node:fs';

const check = process.argv.includes('--check');
const dir = 'translations/wwm';
const candidates = JSON.parse(fs.readFileSync(`${dir}/candidates.json`, 'utf8'));

// candidates.json keeps the order of the extracted list, so ids follow the same order
// the TSV files were produced with: M### for menu_ui.cpp and O### for the rest.
const menu = candidates.entries.filter((e) => e.file.endsWith('menu_ui.cpp') && !/^\s*$/.test(e.text));
const others = candidates.entries.filter((e) => !e.file.endsWith('menu_ui.cpp'));

function indexById(list, prefix) {
  const map = new Map();
  list.forEach((entry, i) => map.set(`${prefix}${String(i + 1).padStart(3, '0')}`, entry.text));
  return map;
}

// The extractor already dropped some entries; rebuild the exact id space it printed.
const idSpace = (() => {
  const isIdent = (s) => !/\s/.test(s) && (/^[a-z0-9_.-]+$/.test(s) || /^[A-Za-z0-9_]+$/.test(s));
  const isNoise = (s) => /^\s*$/.test(s) || /^[,.:;!?()[\]\-–—/\s]+$/.test(s) || s === 'Walk With Me';
  const menuOut = candidates.entries.filter((e) => e.file.endsWith('menu_ui.cpp') && !isIdent(e.text) && !isNoise(e.text));
  const othersOut = candidates.entries.filter(
    (e) => !e.file.endsWith('menu_ui.cpp') && !isIdent(e.text) && !isNoise(e.text) && !/^[a-z]/.test(e.text.trim()),
  );
  return { menu: indexById(menuOut, 'M'), others: indexById(othersOut, 'O') };
})();
void menu;
void others;

function unescape(value) {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c !== '\\') { out += c; continue; }
    const n = value[i + 1];
    if (n === '\\') { out += '\\'; i++; continue; }
    if (n === 'n') { out += '\n'; i++; continue; }
    if (n === 't') { out += '\t'; i++; continue; }
    if (n === '0') { out += '\u0000'; i++; continue; }
    out += c;
  }
  return out;
}

const map = {};
const used = new Set();
const problems = [];

for (const file of ['_menu-es-1.tsv', '_menu-es-2.tsv', '_others-es.tsv']) {
  const filePath = `${dir}/${file}`;
  if (!fs.existsSync(filePath)) { problems.push(`missing ${file}`); continue; }
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    if (!raw.trim() || raw.startsWith('#')) continue;
    const tab = raw.indexOf('\t');
    if (tab < 0) { problems.push(`${file}: no tab in "${raw.slice(0, 40)}"`); continue; }
    const id = raw.slice(0, tab).trim();
    const spanish = unescape(raw.slice(tab + 1));
    const english = idSpace.menu.get(id) ?? idSpace.others.get(id);
    if (english === undefined) { problems.push(`${id}: unknown id`); continue; }
    if (!spanish.trim()) { problems.push(`${id}: empty translation`); continue; }
    if (used.has(english)) { problems.push(`${id}: duplicate English key`); continue; }
    used.add(english);
    map[english] = spanish;
  }
}

// Single-word labels: their English text is the key, so each is checked against the
// literal set of the real source before it is written.
const sourceArg = (() => {
  const i = process.argv.indexOf('--source');
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : '_src/wwm/src';
})();

function sourceLiterals(root) {
  const values = new Set();
  const files = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(full);
      else if (/\.(cpp|h|hpp)$/i.test(entry.name)) files.push(full);
    }
  })(root);
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/"((?:\\.|[^"\\\n])*)"/g)) {
      let value;
      try { value = JSON.parse(`"${match[1]}"`); } catch { value = match[1]; }
      values.add(value);
    }
  }
  return values;
}

let labels = 0;
const labelFile = `${dir}/_labels-es.tsv`;
if (fs.existsSync(labelFile)) {
  const literals = sourceLiterals(sourceArg);
  for (const raw of fs.readFileSync(labelFile, 'utf8').split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const tab = raw.indexOf('\t');
    if (tab < 0) { problems.push(`label without tab: "${raw.slice(0, 30)}"`); continue; }
    const english = raw.slice(0, tab);
    const spanish = unescape(raw.slice(tab + 1));
    if (!literals.has(english)) { problems.push(`label not found in source: ${english}`); continue; }
    if (used.has(english)) continue;
    used.add(english);
    map[english] = spanish;
    labels++;
  }
}

const entries = Object.keys(map).length;
console.log(`keys=${entries} (labels=${labels})`);
console.log(`menu translated=${[...idSpace.menu.keys()].filter((id) => used.has(idSpace.menu.get(id))).length}/${idSpace.menu.size}`);
console.log(`others translated=${[...idSpace.others.keys()].filter((id) => used.has(idSpace.others.get(id))).length}/${idSpace.others.size}`);
for (const problem of problems) console.log(`  problem: ${problem}`);
if (problems.length && check) process.exit(1);

if (!check) {
  fs.writeFileSync(`${dir}/es.json`, JSON.stringify(map, null, 2) + '\n', 'utf8');
  console.log(`wrote ${dir}/es.json`);
}
