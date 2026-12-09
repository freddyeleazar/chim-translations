// Extracts the UI strings of Improved Camera SE (ImGui menu) for translation review.
//
// usage: node scripts/extract-ic-strings.mjs --source _src/ic --out translations/ic/strings.tsv
import fs from 'node:fs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const out = arg('--out', 'translations/ic/strings.tsv');
if (!source) {
  console.error('usage: node scripts/extract-ic-strings.mjs --source <repo> --out <file>');
  process.exit(2);
}

const roots = [
  `${source}/ImprovedCamera/source/menu`,
  `${source}/ImprovedCamera/include/menu`,
];
const entries = [];

for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  for (const name of fs.readdirSync(root)) {
    if (!/\.(cpp|h)$/i.test(name)) continue;
    const file = `${root}/${name}`;
    const text = fs.readFileSync(file, 'utf8');
    let i = 0;
    let line = 1;
    while (i < text.length) {
      const c = text[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
      if (c === '/' && text[i + 1] === '*') {
        i += 2;
        while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) { if (text[i] === '\n') line++; i++; }
        i += 2;
        continue;
      }
      if (c === '"') {
        const startLine = line;
        i++;
        let raw = '';
        while (i < text.length && text[i] !== '"') {
          if (text[i] === '\\') { raw += text[i] + (text[i + 1] ?? ''); i += 2; continue; }
          if (text[i] === '\n') line++;
          raw += text[i];
          i++;
        }
        i++;
        let value;
        try { value = JSON.parse('"' + raw + '"'); } catch { value = raw; }
        entries.push({ file: name, line: startLine, text: value });
        continue;
      }
      i++;
    }
  }
}

const isTechnical = (s) =>
  !/^[A-Z]/.test(s) ||
  /\.(h|cpp|ini|dll|ttf|json)$/i.test(s) ||
  /^%|^#|^https?:/i.test(s) ||
  /^##/.test(s) ||
  !/[A-Za-z]{3}/.test(s);

const seen = new Map();
for (const entry of entries) {
  if (isTechnical(entry.text)) continue;
  if (!seen.has(entry.text)) seen.set(entry.text, []);
  seen.get(entry.text).push(`${entry.file}:${entry.line}`);
}

const list = [...seen.entries()].sort((a, b) => a[0].localeCompare(b[0]));
fs.mkdirSync(out.replace(/[^\\/]+$/, ''), { recursive: true });
fs.writeFileSync(out, list.map(([text, where]) => `${text}\t${where[0]}`).join('\n') + '\n', 'utf8');
console.log(`literals=${entries.length} unique=${list.length}`);
const byFile = {};
for (const entry of entries) if (!isTechnical(entry.text)) byFile[entry.file] = (byFile[entry.file] ?? 0) + 1;
for (const [file, n] of Object.entries(byFile).sort((a, b) => b[1] - a[1])) console.log(`  ${n.toString().padStart(4)}  ${file}`);
