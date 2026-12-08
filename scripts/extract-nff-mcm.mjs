import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff';
const src = path.join(root, 'source/interface/translations/nwsFollowerFramework_english.txt');
const out = path.join(root, 'mcm-en.json');

const text = fs.readFileSync(src).slice(2).toString('utf16le');
const lines = text.split(/\r?\n/);
const tokens = {};
const anomalies = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.trim() || line.startsWith(';')) continue;
  const tab = line.indexOf('\t');
  let key;
  let value;
  if (tab >= 0) {
    key = line.slice(0, tab);
    value = line.slice(tab + 1);
  } else {
    const m = line.match(/^(\$[^\s]+)[ \t](.*)$/);
    if (!m) {
      anomalies.push({ line: i + 1, unparsed: line.slice(0, 120) });
      continue;
    }
    key = m[1];
    value = m[2];
    anomalies.push({ line: i + 1, key, malformed: line.slice(0, 120) });
  }
  if (!key.startsWith('$')) {
    anomalies.push({ line: i + 1, unparsed: line.slice(0, 120) });
    continue;
  }
  if (Object.prototype.hasOwnProperty.call(tokens, key)) {
    anomalies.push({ line: i + 1, duplicate: key });
  }
  tokens[key] = value;
}

fs.writeFileSync(out, JSON.stringify(tokens, null, 2), 'utf8');
console.log('tokens', Object.keys(tokens).length, 'anomalies', anomalies.length);
for (const a of anomalies) console.log(JSON.stringify(a));
