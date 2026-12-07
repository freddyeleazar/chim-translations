import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations';
const source = `${root}/_src/campfire-full/src/esp/Campfire`;
const outFile = `${root}/translations/campfire/esp-es.json`;
const endpoint = 'http://127.0.0.1:8090/v2/translate';

function valueOf(text, field) {
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line === `${field}:`);
  if (i < 0) return null;
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\S/.test(lines[j])) break;
    const m = /^(\s+)Value:\s*(.*)$/.exec(lines[j]);
    if (!m) continue;
    const indent = m[1].length;
    let value = m[2];
    if (/^[|>][-+]?\s*$/.test(value)) {
      const block = [];
      for (let k = j + 1; k < lines.length; k++) {
        const line = lines[k];
        if (!line.trim()) { block.push(''); continue; }
        if (line.match(/^\s*/)[0].length <= indent) break;
        block.push(line.slice(Math.min(line.match(/^\s*/)[0].length, indent + 2)));
      }
      return block.join('\n').replace(/\n+$/, '');
    }
    if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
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
    else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
    out.push(value);
  }
  return out.length ? out : null;
}

function propertiesOf(text) {
  const lines = text.split(/\r?\n/);
  const out = {};
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s+- MutagenObjectType: ScriptStringProperty\s*$/.test(lines[i])) continue;
    let name = null;
    for (let j = i + 1; j < lines.length; j++) {
      if (/^\s+- MutagenObjectType:/.test(lines[j])) break;
      const n = /^\s+Name:\s*(.+)$/.exec(lines[j]);
      if (n) name = n[1].trim();
      const d = /^\s+Data:\s*(.*)$/.exec(lines[j]);
      if (d && name) {
        let value = d[1];
        if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
        else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
        out[name] = value;
        break;
      }
    }
  }
  return Object.keys(out).length ? out : null;
}

const plan = [
  ['Messages', ['name', 'description', 'bookText', 'buttons']],
  ['Books', ['name', 'description', 'bookText']],
  ['Spells', ['name', 'description']],
  ['MagicEffects', ['name', 'description']],
  ['Armors', ['name']],
  ['MiscItems', ['name']],
  ['Activators', ['name']],
  ['Furniture', ['name']],
  ['Weapons', ['name']],
  ['Ammunitions', ['name']],
  ['Containers', ['name']],
  ['Perks', ['name']],
  ['Quests', ['properties']],
];

const records = new Map();
for (const [folder, fields] of plan) {
  const dir = path.join(source, folder);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.yaml')) continue;
    const text = fs.readFileSync(path.join(dir, entry.name), 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (!editorId) continue;
    const rec = { editorId, fields: {} };
    for (const field of fields) {
      if (field === 'buttons') { const v = buttonsOf(text); if (v) rec.fields.buttons = v; }
      else if (field === 'properties') { const v = propertiesOf(text); if (v) rec.fields.properties = v; }
      else { const v = valueOf(text, field === 'name' ? 'Name' : field === 'description' ? 'Description' : 'BookText'); if (v && v.trim()) rec.fields[field] = v; }
    }
    if (Object.keys(rec.fields).length) records.set(editorId, rec);
  }
}

const glossary = [
  ['Campfire', 'Campfire'],
  ['Frostfall', 'Frostfall'],
  ['Last Seed', 'Last Seed'],
  ['SkyUI', 'SkyUI'],
  ['SKSE', 'SKSE'],
  ['Equipping Overhaul', 'Equipping Overhaul'],
  ['Geared Up', 'Geared Up'],
  ['Skyrim', 'Skyrim'],
  ['Instincts', 'Instintos'],
  ['Build Campfire', 'Montar hoguera'],
  ['Harvest Wood', 'Recoger leña'],
  ['Create Item', 'Crear objeto'],
  ['tanning rack', 'bastidor de curtido'],
  ['cooking pot', 'olla de cocina'],
  ['bedroll', 'saco de dormir'],
  ['backpack', 'mochila'],
  ['waterskin', 'odre'],
  ['deadwood', 'madera muerta'],
  ['kindling', 'astillas'],
  ['firewood', 'leña'],
  ['tinder', 'yesca'],
  ['tent', 'tienda de campaña'],
];

function protect(text, saved) {
  let s = text;
  s = s.replace(/<[^<>]+>/g, (m) => { saved.push(m); return `ZZT${saved.length - 1}ZZ`; });
  s = s.replace(/\\n/g, (m) => { saved.push(m); return `ZZN${saved.length - 1}ZZ`; });
  s = s.replace(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => { saved.push(m); return `ZZF${saved.length - 1}ZZ`; });
  for (const [en, es] of glossary) {
    if (en === es) continue;
    const re = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    s = s.replace(re, () => { saved.push(es); return `ZZG${saved.length - 1}ZZ`; });
  }
  return s;
}
function restore(text, saved) {
  return text.replace(/ZZ([TNFG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translate(batch) {
  const saved = [];
  const prepared = batch.map((item) => protect(item.text, saved));
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: prepared,
      source_lang: 'EN',
      target_lang: 'ES',
      context: 'Skyrim Campfire camping mod: messages, item names, book descriptions and spell effects. Natural Spanish from Spain; keep placeholders, \\n and spacing.',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t) => restore(t.text, saved));
}

const queue = [];
for (const [editorId, rec] of records) {
  for (const [field, value] of Object.entries(rec.fields)) {
    if (field === 'buttons') value.forEach((text, i) => queue.push({ editorId, field, index: i, text }));
    else if (field === 'properties') {
      for (const [name, text] of Object.entries(value)) {
        const lead = /^\s*/.exec(text)[0];
        const trail = /\s*$/.exec(text)[0];
        const core = text.trim();
        if (!core) continue;
        queue.push({ editorId, field, name, lead, trail, text: core });
      }
    } else {
      queue.push({ editorId, field, text: value });
    }
  }
}

const map = {};
const ensure = (editorId) => (map[editorId] = map[editorId] ?? {});
let failed = 0;
for (let i = 0; i < queue.length; i += 15) {
  const batch = queue.slice(i, i + 15);
  try {
    const out = await translate(batch);
    batch.forEach((item, j) => {
      const target = ensure(item.editorId);
      if (item.field === 'buttons') {
        target.buttons = target.buttons ?? [];
        target.buttons[item.index] = out[j];
      } else if (item.field === 'properties') {
        target.properties = target.properties ?? {};
        target.properties[item.name] = `${item.lead}${out[j]}${item.trail}`;
      } else {
        target[item.field] = out[j];
      }
    });
    console.log(`translated ${Math.min(i + 15, queue.length)}/${queue.length}`);
  } catch (e) {
    failed += batch.length;
    console.error(`batch ${i} failed: ${e.message}`);
    batch.forEach((item) => { map[item.editorId] = map[item.editorId] ?? {}; });
  }
}

fs.writeFileSync(outFile, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ records: records.size, fields: queue.length, failed, outFile });
