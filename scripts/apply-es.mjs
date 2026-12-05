import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const translation = arg('--translation');
const files = (arg('--files') || '').split(',').map((s) => s.trim()).filter(Boolean);
const cmake = arg('--cmake');
if (!source || !translation || files.length === 0) {
  console.error('usage: node apply-es.mjs --source <dir> --translation <json> --files <a,b> [--cmake <CMakeLists>]');
  process.exit(2);
}

const map = JSON.parse(fs.readFileSync(translation, 'utf8'));
let total = 0;
for (const rel of files) {
  const file = path.join(source, rel);
  const text = fs.readFileSync(file, 'utf8');
  const blocked = new Set();
  if (/McmTable\.h$/.test(rel)) {
    for (const m of text.matchAll(/\{\s*Kind::[^,]+,\s*"[^"]*",\s*0x[0-9A-Fa-f]+,\s*"([^"]*)"/g)) {
      if (m[1]) blocked.add(m[1]);
    }
  }
  let count = 0;
  const out = text.replace(/"((?:\\.|[^"\\])*)"/g, (full, body) => {
    let value;
    try { value = JSON.parse('"' + body + '"'); } catch { return full; }
    if (blocked.has(value)) return full;
    if (!Object.prototype.hasOwnProperty.call(map, value)) return full;
    count++;
    return JSON.stringify(map[value]);
  });
  fs.writeFileSync(file, out, 'utf8');
  console.log(`${rel}: ${count} replacement(s)`);
  total += count;
}

if (cmake) {
  const file = path.join(source, cmake);
  if (fs.existsSync(file)) {
    let text = fs.readFileSync(file, 'utf8');
    if (!/add_compile_options\(\/utf-8\)/.test(text)) {
      text = text.replace(/(project\([^\n]*\))/, '$1\n\nif(MSVC)\n    add_compile_options(/utf-8)\nendif()');
      fs.writeFileSync(file, text, 'utf8');
      console.log(`${cmake}: added /utf-8`);
    }
  }
}

console.log(`total: ${total} replacement(s)`);
if (total === 0) {
  console.error('No translation key matched. Refusing an empty translation build.');
  process.exit(1);
}
