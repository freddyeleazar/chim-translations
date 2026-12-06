import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations';
const source = `${root}/_src/lastseed-full/src/esp/LastSeed`;
const frostfallSource = `${root}/_src/frostfall-full/src/plugin/Frostfall`;
const outFile = `${root}/translations/lastseed/esp-es.json`;
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const map = JSON.parse(fs.readFileSync(outFile, 'utf8'));

function valueOf(text, field) {
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line === `${field}:`);
  if (i < 0) return null;
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\S/.test(lines[j])) break;
    const m = /^(\s+)Value:\s*(.*)$/.exec(lines[j]);
    if (!m) continue;
    const valueIndent = m[1].length;
    if (/^[|>][-+]?\s*$/.test(m[2])) {
      const block = [];
      for (let k = j + 1; k < lines.length; k++) {
        const line = lines[k];
        if (!line.trim()) { block.push(''); continue; }
        const indent = line.match(/^\s*/)[0].length;
        if (indent <= valueIndent) break;
        block.push(line.slice(Math.min(indent, valueIndent + 2)));
      }
      return block.join('\n').replace(/\n+$/, '');
    }
    let value = m[2];
    if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(value)) value = value.slice(1, -1);
    return value;
  }
  return null;
}

function buttonsOf(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line === 'MenuButtons:');
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^[A-Za-z]/.test(lines[i])) { end = i; break; }
  }
  const out = [];
  for (let i = start + 1; i < end; i++) {
    const m = /^\s+Value:\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    let value = m[1];
    if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(value)) value = value.slice(1, -1);
    out.push(value);
  }
  return out.length ? out : null;
}

const plan = [
  ['Messages', ['name', 'description', 'buttons']],
  ['MagicEffects', ['name', 'description']],
  ['Spells', ['name']],
  ['Ingestibles', ['name']],
  ['Scrolls', ['name']],
  ['MiscItems', ['name']],
  ['Activators', ['name']],
  ['Containers', ['name']],
  ['Books', ['name', 'bookText']],
];

const glossary = [
  ["The Pale", 'El Pálido'],
  ['High Hrothgar', 'Alto Hrothgar'],
  ['Kynesgrove', 'Arboleda de Kynes'],
  ['Nightgate Inn', 'Posada Puerta Nocturna'],
  ['Dragon Bridge', 'Puente Dragón'],
  ['Dawnstar', 'Lucero del Alba'],
  ['Windhelm', 'Ventalia'],
  ['Whiterun', 'Carrera Blanca'],
  ['Winterhold', 'Hibernalia'],
  ['Solitude', 'Soledad'],
  ['Markarth', 'Marcarth'],
  ['Last Seed', 'Last Seed'],
  ['Skyrim', 'Skyrim'],
  ['Campfire', 'Campfire'],
  ['Frostfall', 'Frostfall'],
  ['Skooma', 'skooma'],
];

function protect(text, saved) {
  let s = text;
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => { saved.push(m); return `ZZT${saved.length - 1}ZZ`; });
  s = s.replace(/\[pagebreak\]/gi, (m) => { saved.push(m); return `ZZB${saved.length - 1}ZZ`; });
  s = s.replace(/&[a-zA-Z#0-9]+;/g, (m) => { saved.push(m); return `ZZX${saved.length - 1}ZZ`; });
  s = s.replace(/%(?:%|[-+0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => { saved.push(m); return `ZZF${saved.length - 1}ZZ`; });
  for (const [en, es] of glossary) {
    if (en === es) continue;
    const re = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => { saved.push(es); return `ZZG${saved.length - 1}ZZ`; });
  }
  return s;
}
function restore(text, saved) {
  return text.replace(/ZZ([TBXFG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}
function hasProse(text) {
  return /[A-Za-z]{2,}/.test(text.replace(/ZZ[A-Z]\d+ZZ/g, ''));
}
function check(sourceText, translated) {
  const count = (s, re) => (s.match(re) || []).length;
  if (translated.includes('ZZ')) return 'placeholder left';
  if (count(sourceText, /<\/?[a-zA-Z]/g) !== count(translated, /<\/?[a-zA-Z]/g)) return 'tag count changed';
  if (count(sourceText, /\[pagebreak\]/gi) !== count(translated, /\[pagebreak\]/gi)) return 'pagebreak changed';
  if (count(sourceText, /&[a-zA-Z#0-9]+;/g) !== count(translated, /&[a-zA-Z#0-9]+;/g)) return 'entity changed';
  return null;
}

async function translateLines(lines, context) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines, source_lang: 'EN', target_lang: 'ES', context }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t) => t.text);
}

// Reuse Frostfall's letter translations: both mods ship the same notes.
function frostfallBooks() {
  const dir = path.join(frostfallSource, 'Books');
  const byEnglish = new Map();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.yaml'))) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    const english = valueOf(text, 'BookText');
    const spanish = map[editorId]?.bookText;
    if (english && spanish) byEnglish.set(english, spanish);
  }
  return byEnglish;
}
const ffBooks = frostfallBooks();

const queue = [];
const records = new Map();
for (const [folder, fields] of plan) {
  const dir = path.join(source, folder);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.yaml')) continue;
    const text = fs.readFileSync(path.join(dir, entry.name), 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (!editorId) continue;
    const current = map[editorId] ?? {};
    const rec = { editorId, name: valueOf(text, 'Name'), description: valueOf(text, 'Description'), bookText: valueOf(text, 'BookText'), buttons: buttonsOf(text) };
    records.set(editorId, { current, rec });
    for (const field of fields) {
      if (field === 'buttons') {
        if (!rec.buttons || current.buttons) continue;
        rec.buttons.forEach((b, i) => queue.push({ editorId, field: 'button', index: i, text: b }));
        continue;
      }
      const value = rec[field];
      if (!value || !value.trim()) continue;
      if (field === 'bookText') {
        if (current.bookText) continue;
        if (ffBooks.has(value)) {
          current.bookText = ffBooks.get(value);
          continue;
        }
        value.split('\n').forEach((line, i) => {
          if (line.trim()) queue.push({ editorId, field: 'bookLine', index: i, text: line });
        });
        continue;
      }
      if (current[field]) continue;
      queue.push({ editorId, field, text: value });
    }
  }
}

let failed = 0;
const bookLines = queue.filter((q) => q.field === 'bookLine');
const normal = queue.filter((q) => q.field !== 'bookLine');

for (let i = 0; i < normal.length; i += 15) {
  const batch = normal.slice(i, i + 15);
  const saved = [];
  const protectedTexts = batch.map((item) => protect(item.text, saved));
  try {
    const outs = await translateLines(protectedTexts, 'Skyrim Last Seed survival mod: status messages, alcohol effects, item names and menu buttons. Natural Spanish from Spain, concise; keep placeholders and game terms.');
    batch.forEach((item, j) => {
      const restored = restore(outs[j], saved);
      const problem = check(item.text, restored);
      if (problem) {
        failed++;
        console.error(`${item.editorId} ${item.field}: ${problem}`);
        return;
      }
      const target = records.get(item.editorId).current;
      if (item.field === 'button') {
        target.buttons = target.buttons ?? [];
        target.buttons[item.index] = restored;
      } else {
        target[item.field] = restored;
      }
    });
    console.log(`translated ${Math.min(i + 15, normal.length)}/${normal.length}`);
  } catch (e) {
    failed += batch.length;
    console.error(`batch ${i} failed: ${e.message}`);
  }
}

const bookByRecord = new Map();
for (const item of bookLines) {
  if (!bookByRecord.has(item.editorId)) bookByRecord.set(item.editorId, []);
  bookByRecord.get(item.editorId).push(item);
}
for (const [editorId, items] of bookByRecord) {
  const { current, rec } = records.get(editorId);
  const lines = rec.bookText.split('\n');
  const translated = new Map();
  for (let i = 0; i < items.length; i += 4) {
    const batch = items.slice(i, i + 4);
    const saved = [];
    const protectedTexts = batch.map((item) => protect(item.text, saved));
    try {
      const outs = await translateLines(protectedTexts, 'The Elder Scrolls V: Skyrim in-game note. Natural Spanish from Spain, keep the original tone. HTML tags are placeholders: never translate or reorder them.');
      batch.forEach((item, j) => {
        const restored = restore(outs[j], saved);
        const problem = check(item.text, restored);
        if (problem) {
          failed++;
          console.error(`${editorId} book: ${problem}`);
          return;
        }
        translated.set(item.index, restored);
      });
    } catch (e) {
      failed += batch.length;
      console.error(`${editorId} book batch failed: ${e.message}`);
    }
  }
  current.bookText = lines.map((line, index) => translated.get(index) ?? line).join('\n');
  console.log(`note done: ${editorId}`);
}

for (const [editorId, { current }] of records) {
  if (Object.keys(current).length) map[editorId] = current;
}

fs.writeFileSync(outFile, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length, queue: queue.length, failed });
