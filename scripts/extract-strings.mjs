import fs from 'node:fs';
import path from 'node:path';

const [dir, ...files] = process.argv.slice(2);
if (!dir || files.length === 0) {
  console.error('usage: node extract-strings.mjs <source-dir> <file...>');
  process.exit(2);
}

for (const file of files) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const set = new Set();
  for (const m of text.matchAll(/"((?:\\.|[^"\\])*)"/g)) {
    let s;
    try { s = JSON.parse('"' + m[1] + '"'); } catch { s = m[1]; }
    if (!/[A-Za-z]/.test(s)) continue;
    if (s.startsWith('Data\\') || s.startsWith('Data/')) continue;
    if (s.startsWith('##') || s.includes('LastSeed.esp is not loaded')) continue;
    set.add(s);
  }
  console.log(`===== ${file} (${set.size})`);
  let i = 0;
  for (const s of set) {
    console.log(`${i++}\t${JSON.stringify(s)}`);
  }
}
