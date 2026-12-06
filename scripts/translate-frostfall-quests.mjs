import fs from 'node:fs';
import path from 'node:path';

const source = 'C:/Juegos/CHIM/tools/chim-translations/_src/frostfall-full/src/plugin/Frostfall/Quests';
const outFile = 'C:/Juegos/CHIM/tools/chim-translations/translations/frostfall/esp-es.json';
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const map = JSON.parse(fs.readFileSync(outFile, 'utf8'));

function valuesOf(text) {
  const lines = text.split(/\r?\n/);
  const out = [];
  let section = 'top';
  for (let i = 0; i < lines.length; i++) {
    if (/^[A-Za-z]/.test(lines[i])) {
      const key = lines[i].replace(/:.*$/, '');
      section = key === 'Stages' || key === 'Objectives' || key === 'Name' ? key : 'other';
    }
    const m = /^(\s+)Value:\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    if (section === 'other') continue;
    let value = m[2];
    if (/^[|>][-+]?\s*$/.test(value)) {
      const block = [];
      for (let k = i + 1; k < lines.length; k++) {
        const line = lines[k];
        if (!line.trim()) { block.push(''); continue; }
        const indent = line.match(/^\s*/)[0].length;
        if (indent <= m[1].length) break;
        block.push(line.slice(Math.min(indent, m[1].length + 2)));
      }
      value = block.join('\n').replace(/\n+$/, '');
    } else if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
    out.push(value);
  }
  return out;
}

const glossary = [
  ["A Survivor's Guide to Skyrim", 'Una guía de supervivencia de Skyrim'],
  ['Survivor\'s Guide', 'Guía de supervivencia'],
  ['Frostfall Mod Configuration Menu', 'menú de configuración de Frostfall'],
  ['Frostfall', 'Frostfall'],
  ['Skyrim', 'Skyrim'],
  ['Campfire', 'Campfire'],
];

function protect(text, saved) {
  let s = text;
  s = s.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => { saved.push(m); return `ZZT${saved.length - 1}ZZ`; });
  s = s.replace(/%(?:%|[-+0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => { saved.push(m); return `ZZF${saved.length - 1}ZZ`; });
  for (const [en, es] of glossary) {
    if (en === es) continue;
    const re = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => { saved.push(es); return `ZZG${saved.length - 1}ZZ`; });
  }
  return s;
}
function restore(text, saved) {
  return text.replace(/ZZ([TFG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translateLines(lines) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: lines,
      source_lang: 'EN',
      target_lang: 'ES',
      context: 'Skyrim quest journal text for the Frostfall survival mod. Natural Spanish from Spain, keep the original tone and the instructions between parentheses.',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t) => t.text);
}

const jobs = [];
for (const file of fs.readdirSync(source).filter((f) => f.endsWith('.yaml'))) {
  const text = fs.readFileSync(path.join(source, file), 'utf8');
  const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
  if (!editorId) continue;
  const values = valuesOf(text);
  if (!values.length) continue;
  const entry = map[editorId] ?? {};
  const name = values[0];
  if (!entry.name && name) jobs.push({ editorId, field: 'name', text: name });
  const rest = values.slice(1).filter((v) => v.trim() && v !== 'Initial State');
  if (rest.length) {
    entry.values = entry.values ?? {};
    for (const value of rest) jobs.push({ editorId, field: 'values', key: value, text: value });
  }
  map[editorId] = entry;
}

let failed = 0;
for (let i = 0; i < jobs.length; i += 6) {
  const batch = jobs.slice(i, i + 6);
  const saved = [];
  const protectedTexts = batch.map((job) => protect(job.text, saved));
  try {
    const outs = await translateLines(protectedTexts);
    batch.forEach((job, j) => {
      const restored = restore(outs[j], saved);
      if (restored.includes('ZZ')) { failed++; return; }
      const entry = map[job.editorId];
      if (job.field === 'name') entry.name = restored;
      else entry.values[job.key] = restored;
    });
    console.log(`translated ${Math.min(i + 6, jobs.length)}/${jobs.length}`);
  } catch (e) {
    failed += batch.length;
    console.error(`batch ${i} failed: ${e.message}`);
  }
}

fs.writeFileSync(outFile, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length, jobs: jobs.length, failed });
