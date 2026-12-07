import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations';
const mapFile = `${root}/translations/lastseed/esp-es.json`;
const source = `${root}/_src/lastseed-full/src/esp/LastSeed`;
const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));

// canonical disease names and grammatical metadata
const diseases = {
  'Ash Woe Blight': ['Plaga de aflicción de ceniza', 'f', false],
  'Ash-Chancre': ['Chancro de ceniza', 'm', false],
  'Astral Vapors': ['Vapores astrales', 'm', true],
  Ataxia: ['Ataxia', 'f', false],
  'Black Heart Blight': ['Plaga de corazón negro', 'f', false],
  'Blood Lung': ['Pulmón de sangre', 'm', false],
  'Bone Break Fever': ['Fiebre de hueso roto', 'f', false],
  'Brain Rot': ['Podredumbre cerebral', 'f', false],
  'Brown Rot': ['Podredumbre parda', 'f', false],
  'Chanthrax Blight': ['Plaga de chanthrax', 'f', false],
  Chills: ['Escalofríos', 'm', true],
  Collywobbles: ['Retortijones', 'm', true],
  Dampworm: ['Gusano de humedad', 'm', false],
  Droops: ['Decaimiento', 'm', false],
  'Feeble Limb': ['Extremidad débil', 'f', false],
  Greenspore: ['Espora verde', 'f', false],
  Helljoint: ['Articulación infernal', 'f', false],
  Rattles: ['Traqueteo', 'm', false],
  'Red Rage': ['Rabia roja', 'f', false],
  Rockjoint: ['Articulaciones rígidas', 'f', true],
  Rotbone: ['Hueso podrido', 'm', false],
  'Rust Chancre': ['Chancro de óxido', 'm', false],
  'Scalon Sunburn': ['Quemadura solar de Scalon', 'f', false],
  'Serpiginous Dementia': ['Demencia serpiginosa', 'f', false],
  Shakes: ['Temblores', 'm', true],
  'Skooma Addiction': ['Adicción al skooma', 'f', false],
  'Skooma Withdrawal': ['Abstinencia de skooma', 'f', false],
  'Stomach Rot': ['Podredumbre estomacal', 'f', false],
  'Swamp Fever': ['Fiebre del pantano', 'f', false],
  Ticklebritch: ['Comezón', 'f', false],
  'Tunnel Cough': ['Tos de túnel', 'f', false],
  Witbane: ['Demencia lunar', 'f', false],
  Wither: ['Marchitez', 'f', false],
  'Witless Pox': ['Viruela de la insensatez', 'f', false],
  'Yellow Tick': ['Garrapata amarilla', 'f', false],
  'Sanguinare Vampiris': ['Sanguinare Vampiris', 'm', false],
};

const adjectives = {
  Mild: { m: 'leve', f: 'leve', mp: 'leves', fp: 'leves' },
  Moderate: { m: 'moderado', f: 'moderada', mp: 'moderados', fp: 'moderadas' },
  Severe: { m: 'grave', f: 'grave', mp: 'graves', fp: 'graves' },
  Crippling: { m: 'incapacitante', f: 'incapacitante', mp: 'incapacitantes', fp: 'incapacitantes' },
  Deadly: { m: 'mortal', f: 'mortal', mp: 'mortales', fp: 'mortales' },
};

const bases = Object.keys(diseases).sort((a, b) => b.length - a.length);
const byLower = new Map(bases.map((b) => [b.toLowerCase(), b]));
// the source uses this misspelling on a cure record
byLower.set('colliwobbles', 'Collywobbles');

function valueOf(text, field) {
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line === `${field}:`);
  if (i < 0) return null;
  for (let j = i + 1; j < lines.length; j++) {
    if (/^\S/.test(lines[j])) break;
    const m = /^\s+Value:\s*(.*)$/.exec(lines[j]);
    if (!m) continue;
    let value = m[1];
    if (/^'.*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
    return value;
  }
  return null;
}

function canonical(base) {
  const entry = diseases[base];
  return entry ? entry[0] : null;
}
function stageName(base, stage) {
  const entry = diseases[base];
  const adj = adjectives[stage];
  if (!entry || !adj) return null;
  const [, gender, plural] = entry;
  const suffix = plural ? (gender === 'f' ? adj.fp : adj.mp) : (gender === 'f' ? adj.f : adj.m);
  return `${entry[0]} ${suffix}`;
}

function normalizeName(english) {
  if (!english) return null;
  let match = /^(Mild|Moderate|Severe|Crippling|Deadly) (.+)$/.exec(english);
  if (match) {
    const base = byLower.get(match[2].toLowerCase());
    if (base) return stageName(base, match[1]);
  }
  match = /^Disease: (.+)$/.exec(english);
  if (match) {
    const base = byLower.get(match[1].toLowerCase());
    if (base) return `Enfermedad: ${canonical(base)}`;
  }
  match = /^Cure (.+)$/.exec(english);
  if (match) {
    const base = byLower.get(match[1].toLowerCase());
    if (base) return `Cura: ${canonical(base)}`;
  }
  const base = byLower.get(english.toLowerCase());
  if (base) return canonical(base);
  return null;
}

let changed = 0;
for (const folder of ['Spells', 'MagicEffects', 'Messages', 'Books']) {
  const dir = path.join(source, folder);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.yaml')) continue;
    const text = fs.readFileSync(path.join(dir, entry.name), 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (!editorId) continue;
    const english = valueOf(text, 'Name');
    const normalized = normalizeName(english);
    if (!normalized) continue;
    if (!map[editorId]) map[editorId] = {};
    if (map[editorId].name !== normalized) {
      map[editorId].name = normalized;
      changed++;
    }
    if (normalized.startsWith('Cura: ')) {
      const canonicalName = normalized.slice('Cura: '.length);
      const meta = Object.values(diseases).find(([es]) => es === canonicalName);
      const article = meta
        ? (meta[2] ? (meta[1] === 'f' ? 'las ' : 'los ') : (meta[1] === 'f' ? 'la ' : 'el '))
        : '';
      const description = `Cura ${article}${canonicalName}.`;
      if (map[editorId].description !== description) {
        map[editorId].description = description;
        changed++;
      }
    }
  }
}

// Cure potions sold/carried as items.
const ing = path.join(source, 'Ingestibles');
if (fs.existsSync(ing)) {
  for (const entry of fs.readdirSync(ing, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.yaml')) continue;
    const text = fs.readFileSync(path.join(ing, entry.name), 'utf8');
    const editorId = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
    if (!editorId) continue;
    const english = valueOf(text, 'Name');
    const match = english ? /^Potion of Cure (.+)$/.exec(english) : null;
    if (!match) continue;
    const base = byLower.get(match[1].toLowerCase());
    if (!base) continue;
    const name = `Poción de cura: ${canonical(base)}`;
    if (!map[editorId]) map[editorId] = {};
    if (map[editorId].name !== name) {
      map[editorId].name = name;
      changed++;
    }
  }
}

// Provisioning terminology.
if (map._Seed_Campfire_Skill_Provisioning?.description) {
  map._Seed_Campfire_Skill_Provisioning.description = map._Seed_Campfire_Skill_Provisioning.description.replace(/^ABASTECIMIENTO/, 'APROVISIONAMIENTO');
}
if (map._Seed_PerkAdvancement?.description) {
  map._Seed_PerkAdvancement.description = map._Seed_PerkAdvancement.description.replace(/Abastecimiento/g, 'Aprovisionamiento');
}
for (const entry of Object.values(map)) {
  if (typeof entry.description === 'string') entry.description = entry.description.replace(/Abastecimiento/g, 'Aprovisionamiento');
}

fs.writeFileSync(mapFile, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ changed, entries: Object.keys(map).length });
