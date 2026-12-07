import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations';
const source = `${root}/_src/campfire-full/plugin/src`;
const mcm = JSON.parse(fs.readFileSync(`${root}/translations/campfire/mcm-es.json`, 'utf8'));
const outFile = `${root}/translations/campfire/es.json`;
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const files = ['Menu.cpp', 'McmTable.h', 'NativeMcm.cpp', 'CutUp.cpp', 'Hotkeys.cpp'];
const skip = [
  /\.(h|cpp|esp|esm|ini|dll|nif|dds|json)$/i,
  /^(Data|Interface|SKSE)[\\/]/i,
  /^\.\.?[\\/]/,
  /^[A-Za-z0-9_]+\.(esp|esm)$/i,
  /^[a-z0-9_]+$/,
  /^[A-Za-z0-9_]+_[A-Za-z0-9_]+$/,
  /^##/,
  /^%/,
  /^https?:/,
  /^(nullptr|true|false|None|PCH|JsonUtil|SetIntValue|SetStringValue|Save|Load)$/,
  /^[A-Za-z]+[A-Z][A-Za-z]*$/, // CamelCase identifiers
];

const manual = {
  Overview: 'Resumen',
  Salvage: 'Desguace',
  Gameplay: 'Juego',
  Instincts: 'Instintos',
  Advanced: 'Avanzado',
  Profiles: 'Perfiles',
  Campfire: 'Campfire',
  'Campfire 2026 is active.': 'Campfire 2026 está activo.',
  'Campfire.esm is not loaded.': 'Campfire.esm no está cargado.',
  'Campfire by Chesko (MIT). Campfire 2026 settings by CageTV.':
    'Campfire, de Chesko (MIT). Ajustes de Campfire 2026, de CageTV.',
  "Campfire's settings are on the pages in this section: Gameplay, Instincts, Advanced, Salvage and Profiles. The Help page (troubleshooting wizards, tutorials and the guide) is still in the SkyUI Mod Configuration Menu.":
    'Los ajustes de Campfire están en las páginas de esta sección: Juego, Instintos, Avanzado, Desguace y Perfiles. La página de Ayuda (asistentes de solución de problemas, tutoriales y la guía) sigue en el menú de configuración de SkyUI.',
  'SKSE Menu Framework is not installed: Campfire\'s settings pages are not available (the SkyUI menu keeps only the Help page)':
    'SKSE Menu Framework no está instalado: las páginas de ajustes de Campfire no están disponibles (el menú de SkyUI conserva solo la página de Ayuda).',
  'Campfire settings: cannot call {}.{} (quest or VM missing)':
    'Ajustes de Campfire: no se puede llamar a {}.{} (falta la misión o la máquina virtual)',
  'Campfire settings: {}.{}() -> {}': 'Ajustes de Campfire: {}.{}() -> {}',
  'Press a key...  (Esc cancels, Delete clears)': 'Pulsa una tecla… (Esc cancela, Supr borra)',
  'Yes, enable it': 'Sí, activarlo',
  Cancel: 'Cancelar',
  None: 'Ninguna',
  'Key %d': 'Tecla %d',
  'Profile ': 'Perfil ',
  'Camping Skill': 'Habilidad de acampada',
  'Are you sure you want to refund all earned Camping skill points so you can reallocate them?':
    '¿Seguro que quieres devolver todos los puntos de habilidad de Acampada ganados para poder reasignarlos?',
  'Click a hotkey button, then press the key. Escape cancels, Delete clears it (the hotkey\'s spell is then back in your spell list).':
    'Haz clic en un botón de tecla rápida y pulsa la tecla. Escape cancela; Supr la borra (el hechizo de la tecla vuelve a tu lista de hechizos).',
  'Tear recipes for modded gear': 'Recetas de desguace para equipo de mods',
  'Leather, hide and studded gear': 'Equipo de cuero, piel y tachuelas',
  'Cloth and clothing': 'Tela y ropa',
  Search: 'Buscar',
  'Settings are kept in Data/SKSE/Plugins/CampfireData/CutUp.ini.': 'Los ajustes se guardan en Data/SKSE/Plugins/CampfireData/CutUp.ini.',
  'Click to set a key to quickly use the Create Item ability.\\nThis will remove the Create Item power from your spell list. Default the hotkey to acquire the power again.':
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Crear objeto».\\nEsto eliminará el poder «Crear objeto» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
  'Click to set a key to quickly use the Build Campfire ability.\\nThis will remove the Build Campfire power from your spell list. Default the hotkey to acquire the power again.':
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Montar hoguera».\\nEsto eliminará el poder «Montar hoguera» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
  'Click to set a key to quickly use the Harvest Wood ability.\\nThis will remove the Harvest Wood power from your spell list. Default the hotkey to acquire the power again.':
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Recoger leña».\\nEsto eliminará el poder «Recoger leña» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
  'Click to set a key to quickly use the Instincts ability.\\nThis will remove the Instincts power from your spell list. Default the hotkey to acquire the power again.':
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Instintos».\\nEsto eliminará el poder «Instintos» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
};

const all = new Set();
for (const file of files) {
  const text = fs.readFileSync(path.join(source, file), 'utf8');
  for (const m of text.matchAll(/"((?:\\.|[^"\\])*)"/g)) {
    let value;
    try { value = JSON.parse(`"${m[1]}"`); } catch { continue; }
    if (value.length < 2 || !/[A-Za-z]/.test(value)) continue;
    if (skip.some((re) => re.test(value))) continue;
    all.add(value);
  }
}

const result = { ...manual };
const english = JSON.parse(fs.readFileSync(`${root}/translations/campfire/mcm-en.json`, 'utf8'));
for (const [token, value] of Object.entries(english)) {
  if (mcm[token]) result[value] = mcm[token];
}
const pending = [...all].filter((value) => !Object.prototype.hasOwnProperty.call(result, value));

function protect(text) {
  const saved = [];
  let s = text;
  s = s.replace(/\\n/g, (m) => { saved.push(m); return `ZZN${saved.length - 1}ZZ`; });
  s = s.replace(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => { saved.push(m); return `ZZF${saved.length - 1}ZZ`; });
  for (const term of ['Campfire', 'SkyUI', 'SKSE Menu Framework', 'Equipping Overhaul', 'Frostfall', 'Last Seed']) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => { saved.push(term); return `ZZT${saved.length - 1}ZZ`; });
  }
  return { s, saved };
}
function restore(text, saved) {
  return text.replace(/ZZ([NFT])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translate(batch) {
  const prepared = batch.map((value) => protect(value));
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: prepared.map((x) => x.s),
      source_lang: 'EN',
      target_lang: 'ES',
      context: 'Skyrim Campfire camping mod, SKSE Menu Framework settings pages. Concise UI Spanish from Spain. Keep placeholders and \\n.',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t, i) => restore(t.text, prepared[i].saved));
}

for (let i = 0; i < pending.length; i += 8) {
  const batch = pending.slice(i, i + 8);
  try {
    const out = await translate(batch);
    batch.forEach((value, j) => { result[value] = out[j]; });
    console.log(`translated ${Math.min(i + 8, pending.length)}/${pending.length}`);
  } catch (e) {
    console.error(`batch ${i} failed: ${e.message}`);
    batch.forEach((value) => { result[value] = value; });
  }
}

fs.writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log({ strings: all.size, manual: Object.keys(manual).length, pending: pending.length, outFile });
