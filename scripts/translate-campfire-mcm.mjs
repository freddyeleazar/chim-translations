import fs from 'node:fs';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/campfire';
const englishFile = `${root}/source/interface/translation/campfire_english.txt`;
const outJson = `${root}/mcm-es.json`;
const outTxt = `${root}/Campfire_spanish.txt`;
const endpoint = 'http://127.0.0.1:8090/v2/translate';

function readTokens(file) {
  const text = fs.readFileSync(file).slice(2).toString('utf16le');
  const tokens = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('$')) continue;
    const i = line.indexOf('\t');
    if (i < 0) continue;
    tokens.push({ key: line.slice(0, i), value: line.slice(i + 1) });
  }
  return tokens;
}

const tokens = readTokens(englishFile);
console.log({ tokens: tokens.length });

const manual = {
  $CampfireGameplayPage: 'Juego',
  $CampfireInstinctsPage: 'Instintos',
  $CampfireAdvancedPage: 'Avanzado',
  $CampfireHelpPage: 'Ayuda',
  $CampfireSaveLoadPage: 'Perfiles',
  $CampfireGameplayHeaderCamping: 'Acampada',
  $CampfireGameplayHeaderHotkeys: 'Teclas rápidas',
  $CampfireGameplayHeaderTentDisplay: 'Comportamiento en la tienda',
  $CampfireGameplayHeaderFollowerTentDisplay: 'Comportamiento de los seguidores',
  $CampfireAdvancedHeaderPlacement: 'Colocación de objetos',
  $CampfireAdvancedHeaderSystem: 'Sistema de Campfire',
  $CampfireAdvancedHeaderCompatibility: 'Compatibilidad',
  $CampfireAdvancedHeaderCampingSkill: 'Habilidad de acampada',
  $CampfireHelpHeaderTutorials: 'Tutoriales',
  $CampfireSaveLoadHeaderProfile: 'Perfiles de configuración',
  $CampfireHelpHeaderTroubleshooting: 'Asistentes de solución de problemas',
  $CampfireGuideHeader: 'Guía del jugador',
  $CampfireCampfireModeQuick: 'Rápido',
  $CampfireCampfireModeRealistic: 'Realista',
  $CampfireGameplaySettingCampfireMode: 'Construcción de hogueras',
  $CampfireGameplaySettingCampingRemoveGear: 'El jugador se quita el equipo en las tiendas',
  $CampfireGameplaySettingCampingLightingMode: 'Encender las hogueras manualmente',
  $CampfireGameplaySettingLegality: 'Acampar es ilegal en zonas habitadas',
  $CampfireGameplaySettingFlammability: 'El equipo de acampada puede arder',
  $CampfireGameplaySettingShowHelm: 'Quitar yelmo / equipo de cabeza (ver nota)',
  $CampfireGameplaySettingShowCuirass: 'Quitar armadura / ropa',
  $CampfireGameplaySettingShowGauntlets: 'Quitar guanteletes / guantes',
  $CampfireGameplaySettingShowBoots: 'Quitar botas / calzado (ver nota)',
  $CampfireGameplaySettingShowBackpack: 'Quitar mochila',
  $CampfireGameplaySettingShowWeapons: 'Quitar armas',
  $CampfireGameplaySettingShowShield: 'Quitar escudo',
  $CampfireGameplaySettingShowAmmo: 'Quitar munición',
  $CampfireGameplaySettingFollowersInteract: 'Los seguidores interactúan con el campamento',
  $CampfireGameplaySettingShowFollowerGear: 'Los seguidores se quitan el equipo en las tiendas',
  $CampfireGameplayHotkeyCreateItem: 'Crear objeto',
  $CampfireGameplayHotkeyBuildCampfire: 'Montar hoguera',
  $CampfireGameplayHotkeyHarvestWood: 'Recoger leña',
  $CampfireGameplayHotkeyInstincts: 'Instintos',
  $CampfireAdvancedSettingAdvancedPlacement: 'Colocación avanzada de objetos',
  $CampfireAdvancedSettingMaxThreads: 'Máximo de hilos de colocación',
  $CampfireGameplaySettingTrackFollowers: 'Seguir a los seguidores',
  $CampfireAdvancedSettingEOCompatibility: 'Equipping Overhaul',
  $CampfireAdvancedSettingEOCompatibilityNotInstalled: 'Equipping Overhaul (no instalado)',
  $CampfireAdvancedCampingSkillRespec: 'Reasignar puntos de habilidad',
  $CampfireAdvancedCampingSkillRestore: 'Restaurar progreso de habilidad',
  $CampfireAdvancedCampingSkillRestoreAmount: 'Puntos que restaurar',
  $CampfireAdvancedCampingSkillRestoreSelect: 'Selecciona el número total de puntos de habilidad que quieres restaurar. Esto sustituirá tu progreso actual.',
  $CampfireAdvancedCampingSkillRestoreDone: 'Puntos de habilidad restaurados correctamente.',
  $CampfireSaveLoadCurrentProfile: 'Perfil actual:',
  $CampfireSaveLoadRenameProfile: 'Cambiar nombre del perfil',
  $CampfireSaveLoadAboutProfiles: 'Acerca de los perfiles de configuración',
  $CampfireSaveLoadSettingsSaved: 'Todos los ajustes se han guardado correctamente.',
  $CampfireSaveLoadConfirm: '¿Cargar el perfil seleccionado?',
  $CampfireSaveLoadEnable: 'Guardado y carga automáticos del perfil',
  $CampfireSaveLoadDefaultProfile: 'Restaurar el perfil actual',
  $CampfireSaveLoadRenameErrorBlank: 'El nombre del perfil no puede estar vacío.',
  $CampfireSaveLoadDefaultProfileConfirm: '¿Seguro que quieres restaurar todos los ajustes del perfil actual a sus valores predeterminados?',
  $CampfireSkyUI51Required: 'Se requiere SkyUI 5.1 o superior',
  $CampfireGuideTopic1: 'Construir hogueras',
  $CampfireGuideTopic2: 'Suministros',
  $CampfireGuideTopic3: 'Recoger leña',
  $CampfireGuideTopic4: 'Mochilas',
  $CampfireGuideTopic5: 'Sistema de habilidades',
  $CampfireGuideTopic6: 'Instintos',
  $CampfireHelpTroubleshootingSelectProblem: 'Selecciona el problema:',
  $CampfireTroubleshooting0: 'Seleccionar',
  $CampfireTroubleshooting1: 'Siempre dice «Ya estás intentando colocar algo».',
  $CampfireHelpEnableTutorials: 'Mostrar tutoriales',
  $CampfireHelpResetTutorials: 'Reiniciar tutoriales',
  $CampfireTutorialResetPrompt: '¿Reiniciar todos los tutoriales?',
  $CampfireTutorialResetDone: 'Tutoriales reiniciados.',
  $CampfireInstinctsHeaderDetection: 'Detección',
  $CampfireInstinctsHeaderEffects: 'Efectos',
  $CampfireInstinctsSettingFindTinder: 'Encontrar yesca',
  $CampfireInstinctsSettingFindFlora: 'Encontrar flora',
  $CampfireInstinctsSettingHearCreatures: 'Oír el movimiento de criaturas',
  $CampfireInstinctsSettingSmellDead: 'Oler cadáveres',
  $CampfireInstinctsSettingSenseObjective: 'Sentir el camino al siguiente objetivo',
  $CampfireInstinctsSettingVFX: 'Efecto de distorsión visual',
  $CampfireInstinctsSettingSFX: 'Efecto de sonido',
};

function protect(text) {
  const saved = [];
  let s = text;
  s = s.replace(/\\n/g, (m) => { saved.push(m); return `ZZN${saved.length - 1}ZZ`; });
  s = s.replace(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => { saved.push(m); return `ZZF${saved.length - 1}ZZ`; });
  for (const term of ['Campfire', 'SkyUI', 'SKSE', 'Equipping Overhaul', 'Geared Up', 'Mod Organizer', 'Frostfall', 'Last Seed']) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => { saved.push(term); return `ZZT${saved.length - 1}ZZ`; });
  }
  return { s, saved };
}
function restore(text, saved) {
  return text.replace(/ZZ([NFT])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translate(batch) {
  const prepared = batch.map((x) => protect(x.value));
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: prepared.map((x) => x.s),
      source_lang: 'EN',
      target_lang: 'ES',
      context: 'The Elder Scrolls V: Skyrim, Campfire camping mod. SkyUI MCM settings and help text. Natural Spanish from Spain, concise. Keep \\n and placeholders.',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.translations.map((t, i) => restore(t.text, prepared[i].saved));
}

const result = {};
for (const token of tokens) result[token.key] = manual[token.key] ?? null;
const pending = tokens.filter((t) => result[t.key] === null);
for (let i = 0; i < pending.length; i += 8) {
  const batch = pending.slice(i, i + 8);
  try {
    const out = await translate(batch);
    batch.forEach((t, j) => { result[t.key] = out[j]; });
    console.log(`translated ${Math.min(i + 8, pending.length)}/${pending.length}`);
  } catch (e) {
    console.error(`batch ${i} failed: ${e.message}`);
    batch.forEach((t) => { result[t.key] = t.value; });
  }
}

// Review pass: a few terms that machine translation often gets wrong.
const fixes = [
  [/^Juego$/, 'Juego'],
];
for (const token of tokens) {
  let v = result[token.key];
  if (!v) continue;
  v = v.replace(/\bAcampar\b/g, 'Acampar');
  result[token.key] = v;
}

fs.writeFileSync(outJson, JSON.stringify(result, null, 2) + '\n', 'utf8');

const lines = ['\uFEFF'];
for (const token of tokens) lines.push(`${token.key}\t${result[token.key].replace(/\r?\n/g, ' ')}`);
fs.writeFileSync(outTxt, Buffer.from(lines.join('\r\n') + '\r\n', 'utf16le'));
console.log({ outJson, outTxt, tokens: tokens.length });
