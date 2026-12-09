// Applies the Spanish translation of Improved Camera SE's ImGui menu to its source tree.
//
// The mod has no localization files: every label is a C string literal inside
// ImprovedCamera/source/menu/*.cpp, compiled into the DLL. This script replaces
// those literals, adds /utf-8 to the project so MSVC stores them as UTF-8, and
// reports any stale entry in the map.
//
// usage: node scripts/apply-ic-es.mjs --source _src/ic --translation translations/ic/es.json \
//          --vcxproj _src/ic/ImprovedCamera/build/VC17/ImprovedCameraSE.vcxproj [--dry-run]
import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const translationPath = arg('--translation');
const vcxprojPath = arg('--vcxproj');
const dryRun = process.argv.includes('--dry-run');
if (!source || !translationPath) {
  console.error('usage: node scripts/apply-ic-es.mjs --source <repo> --translation <json> [--vcxproj <file>] [--dry-run]');
  process.exit(2);
}

const translations = JSON.parse(fs.readFileSync(translationPath, 'utf8'));
const keys = Object.keys(translations).sort((a, b) => b.length - a.length);

for (const [key, value] of Object.entries(translations)) {
  if (!value.trim()) throw new Error(`empty translation for ${JSON.stringify(key)}`);
  if (/["\\]/.test(key) || /["\\]/.test(value)) {
    throw new Error(`quotes/backslashes are not supported: ${JSON.stringify(key)}`);
  }
}

const menuDir = path.join(source, 'ImprovedCamera', 'source', 'menu');
if (!fs.existsSync(menuDir)) throw new Error(`menu directory not found: ${menuDir}`);

const counts = new Map(keys.map((k) => [k, 0]));
const files = fs.readdirSync(menuDir).filter((f) => /\.cpp$/i.test(f));

for (const file of files) {
  const full = path.join(menuDir, file);
  const before = fs.readFileSync(full, 'utf8');
  let after = before;
  let fileHits = 0;
  for (const key of keys) {
    const needle = `"${key}"`;
    if (!after.includes(needle)) continue;
    const parts = after.split(needle);
    const hits = parts.length - 1;
    counts.set(key, counts.get(key) + hits);
    fileHits += hits;
    after = parts.join(`"${translations[key]}"`);
  }
  if (after !== before) {
    if (!dryRun) fs.writeFileSync(full, after, 'utf8');
    console.log(`${file}: ${fileHits} literals`);
  }
}

const applied = [...counts.values()].filter((n) => n > 0).length;
const stale = [...counts.entries()].filter(([, n]) => n === 0).map(([k]) => k);
console.log(`applied ${applied}/${keys.length} entries (${[...counts.values()].reduce((a, b) => a + b, 0)} literals)`);
if (stale.length) {
  console.error('entries not found in source:');
  for (const key of stale) console.error(`  ${JSON.stringify(key)}`);
  process.exit(1);
}

if (vcxprojPath) {
  let xml = fs.readFileSync(vcxprojPath, 'utf8');
  if (!/\/utf-8/.test(xml)) {
    const before = xml;
    // Only the <ClCompile> elements inside <ItemDefinitionGroup>, never the
    // <ClCompile Include="..."> item list.
    xml = xml.replace(/(<ClCompile>)(\r?\n)/g, '$1$2      <AdditionalOptions>/utf-8 %(AdditionalOptions)</AdditionalOptions>$2');
    if (xml === before) throw new Error('could not add /utf-8: no <ClCompile> block found');
    if (!dryRun) fs.writeFileSync(vcxprojPath, xml, 'utf8');
    console.log(`vcxproj: added /utf-8 to ${(xml.match(/<AdditionalOptions>\/utf-8/g) || []).length} ClCompile group(s)`);
  } else {
    console.log('vcxproj: /utf-8 already present');
  }
}

if (dryRun) console.log('dry run: no file was modified');
