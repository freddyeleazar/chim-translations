import fs from 'node:fs';
import path from 'node:path';

const source = 'C:/Juegos/CHIM/tools/chim-translations/_src/frostfall-full/src/plugin/Frostfall/Books';
const outFile = 'C:/Juegos/CHIM/tools/chim-translations/translations/frostfall/esp-es.json';
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const map = JSON.parse(fs.readFileSync(outFile, 'utf8'));

function blockValue(text, field) {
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

const glossary = [
  ["The Pale", 'El Pálido'],
  ['High Hrothgar', 'Alto Hrothgar'],
  ["Kynesgrove", 'Arboleda de Kynes'],
  ['Nightgate Inn', 'Posada Puerta Nocturna'],
  ['Dragon Bridge', 'Puente Dragón'],
  ['Dawnstar', 'Lucero del Alba'],
  ['Windhelm', 'Ventalia'],
  ['Whiterun', 'Carrera Blanca'],
  ['Winterhold', 'Hibernalia'],
  ['Solitude', 'Soledad'],
  ['Markarth', 'Marcarth'],
  ['Survivor\'s Guide', 'Guía del superviviente'],
  ['Skyrim', 'Skyrim'],
  ['Campfire', 'Campfire'],
  ['Frostfall', 'Frostfall'],
];

function protect(text, saved) {
  let s = text;
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => { saved.push(m); return `ZZT${saved.length - 1}ZZ`; });
  s = s.replace(/\[pagebreak\]/gi, (m) => { saved.push(m); return `ZZB${saved.length - 1}ZZ`; });
  s = s.replace(/&[a-zA-Z#0-9]+;/g, (m) => { saved.push(m); return `ZZX${saved.length - 1}ZZ`; });
  for (const [en, es] of glossary) {
    const re = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    if (es === en) continue;
    s = s.replace(re, () => { saved.push(es); return `ZZG${saved.length - 1}ZZ`; });
  }
  return s;
}

function restore(text, saved) {
  return text.replace(/ZZ([TBXG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

function hasProse(text) {
  return /[A-Za-z]{2,}/.test(text.replace(/ZZ[A-Z]\d+ZZ/g, ''));
}

async function translate(lines) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: lines,
      source_lang: 'EN',
      target_lang: 'ES',
      context: 'The Elder Scrolls V: Skyrim in-game book. Literary fantasy prose, natural Spanish from Spain, keep the tone of the original. HTML tags are placeholders: never translate or reorder them.',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t) => t.text);
}

function check(sourceLine, translated) {
  const count = (s, re) => (s.match(re) || []).length;
  if (translated.includes('ZZ')) return 'placeholder left';
  if (count(sourceLine, /<\/?[a-zA-Z]/g) !== count(translated, /<\/?[a-zA-Z]/g)) return 'tag count changed';
  if (count(sourceLine, /\[pagebreak\]/gi) !== count(translated, /\[pagebreak\]/gi)) return 'pagebreak changed';
  if (count(sourceLine, /&[a-zA-Z#0-9]+;/g) !== count(translated, /&[a-zA-Z#0-9]+;/g)) return 'entity changed';
  return null;
}

const files = fs.readdirSync(source).filter((f) => f.endsWith('.yaml'));
let failedLines = 0;
let translatedLines = 0;

for (const file of files) {
  const text = fs.readFileSync(path.join(source, file), 'utf8');
  const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
  if (!editorId) continue;
  const name = blockValue(text, 'Name');
  const bookText = blockValue(text, 'BookText');
  if (!name && !bookText) continue;

  const entry = map[editorId] ?? {};

  if (name && !entry.name) {
    const saved = [];
    const protectedText = protect(name, saved);
    if (hasProse(protectedText)) {
      try {
        const [out] = await translate([protectedText]);
        const restored = restore(out, saved);
        if (!check(name, restored)) entry.name = restored;
      } catch (e) {
        console.error(`${editorId} name failed: ${e.message}`);
      }
    }
  }

  if (bookText) {
    const lines = bookText.split('\n');
    const prepared = lines.map((line) => {
      if (!line.trim()) return { line, protectedText: null, saved: [] };
      const saved = [];
      const protectedText = protect(line, saved);
      return { line, protectedText: hasProse(protectedText) ? protectedText : null, saved };
    });
    const pending = prepared.filter((p) => p.protectedText);
    const translatedByIndex = new Map();
    for (let i = 0; i < pending.length; i += 4) {
      const batch = pending.slice(i, i + 4);
      try {
        const outs = await translate(batch.map((p) => p.protectedText));
        outs.forEach((out, j) => {
          const item = batch[j];
          const restored = restore(out, item.saved);
          const problem = check(item.line, restored);
          if (problem) {
            failedLines++;
            console.error(`${editorId}: ${problem}: ${item.line.slice(0, 80)}`);
          } else {
            translatedByIndex.set(prepared.indexOf(item), restored);
            translatedLines++;
          }
        });
      } catch (e) {
        failedLines += batch.length;
        console.error(`${editorId} batch failed: ${e.message}`);
      }
    }
    entry.bookText = prepared
      .map((p, index) => translatedByIndex.get(index) ?? p.line)
      .join('\n');
  }

  map[editorId] = entry;
  console.log(`book done: ${editorId}`);
}

fs.writeFileSync(outFile, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length, translatedLines, failedLines });
