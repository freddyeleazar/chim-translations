import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const mapFile = arg('--map');
if (!source || !mapFile) {
  console.error('usage: node apply-esp-es.mjs --source <src/esp/LastSeed> --map <json>');
  process.exit(2);
}

const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const folders = ['Messages', 'MagicEffects', 'Spells', 'Books', 'Ingestibles', 'MiscItems'];

function quote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function replaceField(text, field, value) {
  const lines = text.split(/\r?\n/);
  const fieldIndex = lines.findIndex((line) => line === `${field}:`);
  if (fieldIndex < 0) return { text, replaced: false };
  let valueIndex = -1;
  for (let i = fieldIndex + 1; i < lines.length; i++) {
    if (/^\S/.test(lines[i])) break;
    if (/^\s+Value:/.test(lines[i])) {
      valueIndex = i;
      break;
    }
  }
  if (valueIndex < 0) return { text, replaced: false };
  const valueIndent = lines[valueIndex].match(/^\s*/)[0].length;
  const valueText = lines[valueIndex].replace(/^\s+Value:\s*/, '');
  let end = valueIndex + 1;
  while (end < lines.length) {
    const line = lines[end];
    if (!line.trim()) { end++; continue; }
    if (line.match(/^\s*/)[0].length > valueIndent) { end++; continue; }
    break;
  }
  if (/^[|>][-+]?\s*$/.test(valueText) || end > valueIndex + 1) {
    lines.splice(valueIndex, end - valueIndex, `  Value: ${JSON.stringify(value)}`);
  } else {
    lines[valueIndex] = `  Value: ${quote(value)}`;
  }
  return { text: lines.join('\n'), replaced: true };
}

let files = 0;
let fields = 0;
for (const folder of folders) {
  const dir = path.join(source, folder);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.yaml')) continue;
    const file = path.join(dir, entry.name);
    let text = fs.readFileSync(file, 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (!editorId || !map[editorId]) continue;
    const fieldsForRecord = map[editorId];
    let touched = false;
    if (fieldsForRecord.name) {
      const result = replaceField(text, 'Name', fieldsForRecord.name);
      text = result.text;
      touched ||= result.replaced;
      fields += result.replaced ? 1 : 0;
    }
    if (fieldsForRecord.description) {
      const result = replaceField(text, 'Description', fieldsForRecord.description);
      text = result.text;
      touched ||= result.replaced;
      fields += result.replaced ? 1 : 0;
    }
    if (touched) {
      fs.writeFileSync(file, text, 'utf8');
      files++;
    }
  }
}

console.log({ records: files, fields });
