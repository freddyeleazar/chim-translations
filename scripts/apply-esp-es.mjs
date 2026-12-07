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

function quote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function render(value) {
  const text = String(value);
  if (!text.includes('\n')) return quote(text);
  return `|-\n${text.split('\n').map((line) => (line ? `    ${line}` : '')).join('\n')}`;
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
    lines.splice(valueIndex, end - valueIndex, `  Value: ${render(value)}`);
  } else {
    lines[valueIndex] = `  Value: ${render(value)}`;
  }
  return { text: lines.join('\n'), replaced: true };
}

function replaceButtons(text, buttons) {
  if (!Array.isArray(buttons) || buttons.length === 0) return { text, replaced: 0 };
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line === 'MenuButtons:');
  if (start < 0) return { text, replaced: 0 };
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^[A-Za-z]/.test(lines[i])) { end = i; break; }
  }
  const indexes = [];
  for (let i = start + 1; i < end; i++) {
    if (/^\s+Value:/.test(lines[i])) indexes.push(i);
  }
  let replaced = 0;
  for (let i = 0; i < Math.min(indexes.length, buttons.length); i++) {
    const line = lines[indexes[i]];
    const indent = line.match(/^\s*/)[0];
    lines[indexes[i]] = `${indent}Value: ${quote(buttons[i])}`;
    replaced++;
  }
  return { text: lines.join('\n'), replaced };
}

function yamlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yamlFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith('.yaml')) out.push(full);
  }
  return out;
}

let files = 0;
let fields = 0;
for (const file of yamlFiles(source)) {
  let text = fs.readFileSync(file, 'utf8');
  const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
  if (!editorId || !map[editorId]) continue;
  const entry = map[editorId];
  let touched = false;
  for (const [field, key] of [['Name', 'name'], ['Description', 'description'], ['BookText', 'bookText']]) {
    if (!entry[key]) continue;
    const result = replaceField(text, field, entry[key]);
    text = result.text;
    touched ||= result.replaced;
    fields += result.replaced ? 1 : 0;
  }
  if (entry.buttons?.length) {
    const result = replaceButtons(text, entry.buttons);
    text = result.text;
    touched ||= result.replaced > 0;
    fields += result.replaced;
  }
  if (entry.values && typeof entry.values === 'object') {
    const lines = text.split(/\r?\n/);
    let replaced = 0;
    for (let i = 0; i < lines.length; i++) {
      const m = /^(\s+)Value:\s*(.*)$/.exec(lines[i]);
      if (!m) continue;
      let value = m[2];
      if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
      else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
      if (!Object.prototype.hasOwnProperty.call(entry.values, value)) continue;
      lines[i] = `${m[1]}Value: ${render(entry.values[value])}`;
      replaced++;
    }
    if (replaced) {
      text = lines.join('\n');
      touched = true;
      fields += replaced;
    }
  }
  if (entry.properties && typeof entry.properties === 'object') {
    const lines = text.split(/\r?\n/);
    let replaced = 0;
    for (let i = 0; i < lines.length; i++) {
      if (!/^\s+- MutagenObjectType: ScriptStringProperty\s*$/.test(lines[i])) continue;
      let name = null;
      let dataIndex = -1;
      for (let j = i + 1; j < lines.length; j++) {
        if (/^\s+- MutagenObjectType:/.test(lines[j])) break;
        const nameMatch = /^\s+Name:\s*(.+)$/.exec(lines[j]);
        if (nameMatch) name = nameMatch[1].trim();
        const dataMatch = /^(\s+)Data:\s*(.*)$/.exec(lines[j]);
        if (dataMatch) { dataIndex = j; break; }
      }
      if (!name || dataIndex < 0) continue;
      if (!Object.prototype.hasOwnProperty.call(entry.properties, name)) continue;
      const indent = /^(\s+)Data:/.exec(lines[dataIndex])[1];
      lines[dataIndex] = `${indent}Data: ${render(entry.properties[name])}`;
      replaced++;
    }
    if (replaced) {
      text = lines.join('\n');
      touched = true;
      fields += replaced;
    }
  }
  if (touched) {
    fs.writeFileSync(file, text, 'utf8');
    files++;
  }
}

console.log({ records: files, fields });
