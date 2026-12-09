// Applies a Spanish map to Walk With Me sources, treating adjacent string literals
// ("a " "b ") as the single paragraph the compiler sees.
//
// usage: node scripts/apply-wwm-es.mjs --source _src/wwm --translation translations/wwm/es.json \
//          --files src/menu_ui.cpp,src/dialogue_management.cpp [--cmake CMakeLists.txt]
import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const translation = arg('--translation');
const files = (arg('--files') || '').split(',').map((s) => s.trim()).filter(Boolean);
const cmake = arg('--cmake');
if (!source || !translation || files.length === 0) {
  console.error('usage: node scripts/apply-wwm-es.mjs --source <dir> --translation <json> --files <a,b> [--cmake <CMakeLists>]');
  process.exit(2);
}

// Returns every string literal with its span and decoded value, skipping comments.
function scanLiterals(text) {
  const out = [];
  let i = 0;
  let line = 1;
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && n === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && n === '*') {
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
      out.push({ start, end: i, line: startLine, value });
      continue;
    }
    i++;
  }
  return out;
}

function gapIsOnlySpaceAndComments(gap) {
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

function groupLiterals(text) {
  const literals = scanLiterals(text);
  const groups = [];
  for (const literal of literals) {
    const previous = groups[groups.length - 1];
    if (previous && gapIsOnlySpaceAndComments(text.slice(previous.end, literal.start))) {
      previous.end = literal.end;
      previous.value += literal.value;
      previous.count += 1;
      continue;
    }
    groups.push({ start: literal.start, end: literal.end, line: literal.line, value: literal.value, count: 1 });
  }
  return groups;
}

const map = JSON.parse(fs.readFileSync(translation, 'utf8'));
let total = 0;

// These literals are shared with code that must not change (INI section names, asset
// folders), so the visible copy is rewritten at the source instead of through the map.
const sourcePatches = [
  {
    file: 'src/menu_ui.cpp',
    from: 'MF::AddSectionItem("Interface", RenderInterface);',
    to: 'MF::AddSectionItem("Interfaz", RenderInterface);',
  },
  {
    file: 'src/menu_ui.cpp',
    from: 'Group("Pathfinder", pathfinderIcon)',
    to: 'Group("Explorador", pathfinderIcon)',
  },
  {
    file: 'src/menu_ui.cpp',
    from: 'static constexpr const char* sides[]{"Left", "Nearest", "Right"};',
    to: 'static constexpr const char* sides[]{"Izquierda", "Más cercano", "Derecha"};',
  },
  {
    // Logs print this literal as a fallback name; keep them ASCII so the build check stays meaningful.
    file: 'src/formation_controller.cpp',
    from: 'actor ? actor->GetName() : "Companion"',
    to: 'actor ? actor->GetName() : "companion"',
  },
  {
    // Diagnostics for the dialogue topic: the faction lookup and the computed rank were silent.
    file: 'src/dialogue_management.cpp',
    from: `        if (!faction) {
            return;
        }`,
    to: `        if (!faction) {
            static bool reportedMissingFaction = false;
            if (!reportedMissingFaction) {
                reportedMissingFaction = true;
                logger::warn("[Dialogue] faction 0x880 missing from {}; the topic cannot appear",
                             Settings::GetSingleton().Get().pluginName);
            }
            return;
        }`,
  },
  {
    file: 'src/dialogue_management.cpp',
    from: `        if (Engine::FactionRank(actor, faction) == rank) {
            return;
        }`,
    to: `        const auto current = Engine::FactionRank(actor, faction);
        if (current == rank) {
            if (Settings::GetSingleton().Get().logDiagnostics && actor.IsPlayerTeammate()) {
                static std::uint64_t lastDialogueDiag = 0;
                const auto diagNow = GetTickCount64();
                if (diagNow - lastDialogueDiag > 10000) {
                    lastDialogueDiag = diagNow;
                    logger::info("[Dialogue] {} rank={} current={} eligible={} nff={}", actor.GetName(), rank,
                                 current, IsDialogueFollower(actor), IsNFFFollower(actor));
                }
            }
            return;
        }
        logger::info("[Dialogue] {} rank {} -> {}", actor.GetName(), current, rank);`,
  },
];

for (const patch of sourcePatches) {
  const file = path.join(source, patch.file);
  let text = fs.readFileSync(file, 'utf8');
  if (text.includes(patch.from)) {
    text = text.split(patch.from).join(patch.to);
  }
  else {
    // Line endings and indentation can differ between a Windows checkout and the source.
    const pattern = new RegExp(patch.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'));
    if (!pattern.test(text)) {
      console.error(`${patch.file}: source patch not found: ${patch.from.slice(0, 60)}`);
      process.exit(1);
    }
    text = text.replace(pattern, () => patch.to);
  }
  fs.writeFileSync(file, text, 'utf8');
  console.log(`${patch.file}: patched ${patch.from.slice(0, 48).replace(/\s+/g, ' ')}`);
}

for (const rel of files) {
  const file = path.join(source, rel);
  const text = fs.readFileSync(file, 'utf8');
  const groups = groupLiterals(text);
  let count = 0;
  const pieces = [];
  let cursor = 0;
  for (const group of groups) {
    if (!Object.prototype.hasOwnProperty.call(map, group.value)) continue;
    const spanish = map[group.value];
    const literal = JSON.stringify(spanish).replaceAll('\\u0000', '\\0');
    if (/(?<=\\0)[0-7]/.test(literal)) {
      console.error(`${rel}:${group.line}: a NUL is followed by an octal digit; split the literal by hand`);
      process.exit(1);
    }
    pieces.push(text.slice(cursor, group.start));
    pieces.push(literal);
    cursor = group.end;
    count++;
  }
  if (count) {
    pieces.push(text.slice(cursor));
    fs.writeFileSync(file, pieces.join(''), 'utf8');
  }
  console.log(`${rel}: ${count} replacement(s)`);
  total += count;
}

if (cmake) {
  const file = path.join(source, cmake);
  if (fs.existsSync(file)) {
    let text = fs.readFileSync(file, 'utf8');
    if (!/add_compile_options\(\/utf-8\)/.test(text)) {
      text = text.replace(/(project\([^\n]*\))/, '$1\n\nif(MSVC)\n    add_compile_options(/utf-8)\nendif()');
      fs.writeFileSync(file, text, 'utf8');
      console.log(`${cmake}: added /utf-8`);
    }
  }
}

console.log(`total: ${total} replacement(s)`);
if (total === 0) {
  console.error('No translation key matched. Refusing an empty translation build.');
  process.exit(1);
}
