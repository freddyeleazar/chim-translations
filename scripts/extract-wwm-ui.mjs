// Lists the text a player can see in a Walk With Me source tree, grouping adjacent
// string literals into the single paragraph the compiler sees, so the list can be
// translated as whole sentences.
//
// usage: node scripts/extract-wwm-ui.mjs --source _src/wwm --out translations/wwm/candidates.json
import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const out = arg('--out', 'translations/wwm/candidates.json');
if (!source) {
  console.error('usage: node scripts/extract-wwm-ui.mjs --source <repo> [--out <file>]');
  process.exit(2);
}

function scanLiterals(text) {
  const literals = [];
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
    if (c === "'") {
      i++;
      while (i < text.length && text[i] !== "'") { if (text[i] === '\\') i++; i++; }
      i++;
      continue;
    }
    if (c === '"') {
      const start = i;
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
      literals.push({ start, end: i, line: startLine, value });
      continue;
    }
    i++;
  }
  return literals;
}

function gapOnly(gap) {
  let i = 0;
  while (i < gap.length) {
    const c = gap[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { i++; continue; }
    if (c === '/' && gap[i + 1] === '/') { while (i < gap.length && gap[i] !== '\n') i++; continue; }
    if (c === '/' && gap[i + 1] === '*') {
      const close = gap.indexOf('*/', i + 2);
      if (close < 0) return false;
      i = close + 2;
      continue;
    }
    return false;
  }
  return true;
}

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(cpp|h|hpp)$/i.test(entry.name)) files.push(full);
  }
})(path.join(source, 'src'));

const paragraphs = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const rel = path.relative(source, file).replaceAll('\\', '/');
  const groups = [];
  for (const literal of scanLiterals(text)) {
    const previous = groups[groups.length - 1];
    if (previous && gapOnly(text.slice(previous.end, literal.start))) {
      previous.end = literal.end;
      previous.value += literal.value;
      previous.fragments += 1;
      continue;
    }
    groups.push({ start: literal.start, end: literal.end, line: literal.line, value: literal.value, fragments: 1 });
  }
  for (const group of groups) paragraphs.push({ file: rel, line: group.line, text: group.value, fragments: group.fragments });
}

const technical = [
  /%/, /=\{/, /\{:/, /^\[/, /\.(hkx|svg|dds|png|wav|esp|ini|json|seq|pex|ttf)$/,
  /^[a-z0-9_.\/-]+$/, /nwsFollower/, /^WWM_/, /^NPC [LR] /, /^Actors\//, /^Data\//,
];
// Values compared at runtime, engine menu names, node names and brand strings.
const blocked = new Set([
  'left', 'right', 'tether', 'unavailable', 'not a travelling companion',
  'WalkWithMeInscription', 'WalkWithMeCompanionPause', 'WalkWithMeFormationEditor',
  'Dialogue Menu', 'Journal Menu', 'Crafting Menu', 'RaceSex Menu', 'Book Menu',
  'Sleep/Wait Menu', 'Loading Menu', 'Main Menu', 'InventoryMenu', 'MagicMenu',
  'ContainerMenu', 'BarterMenu', 'MapMenu', 'StatsMenu', 'FavoritesMenu',
  'NPC Head [Head]', 'ClearKeepOffsetFromActor', 'ShouldSuspendForDialogue',
  'Whiterun Underforge', 'the Soul Cairn', 'Codex and Tobih', '0_Master.hkx',
]);

const visible = paragraphs.filter((entry) => {
  if (!entry.text.trim()) return false;
  if (technical.some((re) => re.test(entry.text))) return false;
  if (blocked.has(entry.text)) return false;
  return true;
});

const unique = [...new Map(visible.map((entry) => [entry.text, entry])).values()]
  .sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ source, files: files.length, paragraphs: paragraphs.length, visible: unique.length, entries: unique }, null, 2) + '\n', 'utf8');

const byFile = {};
for (const entry of unique) byFile[entry.file] = (byFile[entry.file] ?? 0) + 1;
console.log(`files=${files.length} paragraphs=${paragraphs.length} visible=${unique.length}`);
for (const [file, n] of Object.entries(byFile).sort((a, b) => b[1] - a[1])) console.log(`  ${n.toString().padStart(4)}  ${file}`);
console.log(`out=${out}`);
