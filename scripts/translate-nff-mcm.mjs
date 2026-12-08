import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff';
const src = path.join(root, 'source/interface/translations/nwsFollowerFramework_english.txt');
const outJson = path.join(root, 'mcm-es.json');
const outAuto = path.join(root, 'mcm-es.auto.json');
const outTxt = path.join(root, 'NFF_spanish.txt');
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const raw = fs.readFileSync(src).slice(2).toString('utf16le');
const lines = raw.split(/\r?\n/);

const manual = {
  $FF_Title: "Nether's Follower Framework",
  $FF_Page1: 'Actividad',
  $FF_Page2: 'Jugabilidad',
  $FF_Page3: 'Interacción',
  $FF_Page4: 'Sistema',
  $FF_Page5: 'Ajustes de seguidores',
  $FF_Page6: 'Estadísticas de seguidores',
  $FF_Page7: 'Ventajas de seguidores',
  $FF_Page8: 'Habilidades de seguidores',
  $FF_Page9: 'Conjunto y equipo de seguidores',
  $FF_Page10: 'Bases de origen',
  $FF_Page11: 'Ranuras e historial',
  $FF_TitlePage1: 'Sistema de seguidores - Actividad',
  $FF_TitlePage2: 'Sistema de seguidores - Jugabilidad',
  $FF_TitlePage3: 'Sistema de seguidores - Misiones y diálogo',
  $FF_TitlePage4: 'Sistema de seguidores - Sistema',
  $FF_TitlePage5: 'Sistema de seguidores - Ajustes de seguidores',
  $FF_TitlePage6: 'Sistema de seguidores - Estadísticas de seguidores',
  $FF_TitlePage7: 'Sistema de seguidores - Ventajas de seguidores',
  $FF_TitlePage8: 'Sistema de seguidores - Habilidades de seguidores',
  $FF_TitlePage9: 'Sistema de seguidores - Conjunto y equipo',
  $FF_TitlePage10: 'Sistema de seguidores - Bases de origen',
  $FF_TitlePage11: 'Sistema de seguidores - Ranuras e historial',

  $FF_AutoLootHeader: 'Botín automático',
  $FF_RegardHeader: 'Sistema de consideración',
  $FF_TeachHeader: 'Mentoría y enseñanza',
  $FF_homeHeader: 'Base de origen',
  $FF_setLocHeader: 'Ver/establecer ubicaciones',
  $FF_folBaseHeader: 'Añadir/quitar seguidor',
  $FF_resHeader: 'Asignar/quitar residentes',
  $FF_popHeader: 'Población',
  $FF_remLocHeader: 'Quitar ubicaciones',
  $FF_nameLocHeader: 'Renombrar ubicaciones',
  $FF_visitLocHeader: 'Visitar ubicaciones',
  $FF_slotHeader1: 'Ranura/seguidor',
  $FF_slotHeader2: 'Ordenación',
  $FF_histHeader: 'Historial de seguidores',

  $FF_Exit: '[Salir]',
  $FF_All: '- TODOS -',
  $FF_Refresh: '(Actualizar)',
  $FF_TakeTorches: 'Coger todas las antorchas',
  $FF_GiveTorches: 'Devolver todas las antorchas',
  $FF_RefreshGear: 'Actualizar todo el equipo de aventura',
  $FF_ToggleWeaponAll: 'Armas solo en combate (todos)',
  $FF_ToggleShieldAll: 'Escudo solo en combate (todos)',
  $FF_AllWaitFollow: 'Esperar/Seguir/Detrás (todos) >',
  $FF_InventoryLoot: 'Botín/Inventario >',
  $FF_SummonAll: 'Invocar >',
  $FF_SandboxToggle: 'Alternar deambular',
  $FF_HistoryFav: 'Historial/Favoritos/Ranuras >',
  $FF_RangeAll: 'Establecer alcance (todos) >',
  $FF_TraitsAll: 'Establecer rasgos (todos) >',
  $FF_DmgMultAll: 'Multiplicador de daño dinámico >',
  $FF_DismissAll: 'Despedir a todos',
  $FF_AllFollowRange: 'Alcance de seguimiento (todos) >',
  $FF_AllCombatRange: 'Alcance de combate (todos) >',
  $FF_ShowHistory: 'Mostrar historial',
  $FF_SubSingle: 'Comandar a uno >',
  $FF_DoFavor: 'Hacer un favor',
  $FF_Recruit: 'Reclutar',
  $FF_WaitFollow: 'Esperar/Seguir >',
  $FF_Extras: 'Extras >',
  $FF_IsWaiting: 'Te está esperando',
  $FF_IsFollowing: 'Te está siguiendo',
  $FF_Range: 'Alcance >',
  $FF_FollowClose: 'Alcance de seguimiento: cerca >',
  $FF_FollowMed: 'Alcance de seguimiento: medio >',
  $FF_FollowFar: 'Alcance de seguimiento: lejos >',
  $FF_CombatClose: 'Alcance de combate: cerca >',
  $FF_CombatMed: 'Alcance de combate: medio >',
  $FF_CombatFar: 'Alcance de combate: lejos >',
  $FF_EnforceRangeOn: 'Forzar alcance de combate (activado)',
  $FF_EnforceRangeOff: 'Forzar alcance de combate (desactivado)',
  $FF_Traits: 'Rasgos >',
  $FF_SetCraft: 'Fabricación >',
  $FF_SetHomeBase: 'Establecer base de origen >',
  $FF_SendHome: 'Enviar a casa (teletransporte)',
  $FF_CraftTorchOn: 'Fabricar antorchas (activado)',
  $FF_CraftTorchOff: 'Fabricar antorchas (desactivado)',
  $FF_CraftArrowsOn: 'Fabricar flechas (activado)',
  $FF_CraftBoltsOn: 'Fabricar virotes (activado)',
  $FF_CraftArrowsOff: 'Fabricar flechas (desactivado)',
  $FF_CraftPotionsOn: 'Fabricar pociones (activado)',
  $FF_CraftPotionsOff: 'Fabricar pociones (desactivado)',
  $FF_SharpWeaponsOn: 'Afilar armas (activado)',
  $FF_SharpWeaponsOff: 'Afilar armas (desactivado)',
  $FF_DrinkOn: 'Beber en la taberna (activado)',
  $FF_DrinkOff: 'Beber en la taberna (desactivado)',
  $FF_LoadSaveTweaks: 'Cargar/guardar ajustes >',
  $FF_SaveFol: 'Guardar ajustes del seguidor',
  $FF_LoadFol: 'Cargar ajustes del seguidor',
  $FF_LoadSaveTitle: 'Cargar/guardar ajustes',
  $FF_Equip: 'Establecer conjunto/inventario >',
  $FF_Teach: 'Enseñar hechizo >',
  $FF_TeachInvalid: 'Enseñar hechizo (ninguno)',
  $FF_Dismiss: 'Despedir',
  $FF_Push: 'Empujar (arreglar fallo)',
  $FF_SubAll: 'Comandar a todos >',
  $FF_CommandAll: 'Comandar a todos',
  $FF_Followers: 'Seguidores',
  $FF_WaitMenu: 'Esperar/Seguir/Detrás',
  $FF_FollowRange: 'Alcance de seguimiento',
  $FF_CombatRange: 'Alcance de combate',
  $FF_EquipTitle: 'Conjunto/Inventario',
  $FF_CraftTitle: 'Fabricación/Interacción',
  $FF_DmgMultTitle: 'Multiplicador de daño dinámico',
  $FF_HeadwearTitle: 'Prenda de cabeza',
  $FF_SkillTitle: 'Habilidades (ordenadas)',
  $FF_SkillMenu: 'Habilidades >',
  $FF_SpellTitle: 'Hechizos',
  $FF_SpellMenu: 'Hechizos >',
  $FF_BuffSharpen: 'Arma afilada (mejora)',
  $FF_BuffCourage: 'Coraje (mejora)',
  $FF_BuffInspired: 'Inspirado (mejora)',
  $FF_InvTitle: 'Inventario',
  $FF_InvMenu: 'Inventario >',
  $FF_HistoryFavTitle: 'Historial/Favoritos',
  $FF_ExtrasTitle: 'Extras',
  $FF_SummonTitle: 'Invocar seguidores',
  '$FF_FavoritesTitle{}': 'Favoritos ({})',
  $FF_Favorites: 'Mostrar favoritos >',
  '$FF_HistoryTitle{}': 'Historial ({})',
  $FF_LootTitle: 'Botín/Inventario',
  $FF_RenCategory: 'Renombrar categoría',
  $FF_RemCategory: 'Quitar categoría',
  $FF_FavDefault: 'Favoritos predeterminados',
  $FF_FavEmpty: 'Vacío',
  $FF_FavoritesMax: 'Has alcanzado el máximo de 25 favoritos',
  $FF_FavoritesAdded: 'Seguidor añadido a favoritos',
  $FF_FavoritesRemoved: 'Seguidor favorito eliminado',
  $FF_FavoriteRemove: 'Quitar seguidor favorito',
  $FF_FavoriteAdd: 'Añadir a favoritos >',
  $FF_FavoriteFull: '(Favoritos llenos)',
  $FF_FavoritesAdjust: 'Se han quitado de favoritos uno o más seguidores no válidos',
  $FF_FavPortM: 'Llamar a los favoritos',
  $FF_FavPort: 'Favoritos llamados',
  $FF_FavWaitingM: 'Todos los favoritos esperan',
  $FF_FavWaiting: 'Los seguidores favoritos están esperando',
  $FF_FavFollowM: 'Todos los favoritos siguen',
  $FF_FavRecruitAM: 'Reclutar a todos los favoritos (añadir)',
  $FF_FavRecruitSM: 'Reclutar a todos los favoritos (intercambiar)',
  $FF_FavRecruitA: 'Favoritos reclutados',
  $FF_FavRecruitS: 'Favoritos intercambiados',
  $FF_FavFollow: 'Los seguidores favoritos te están siguiendo',
  $FF_AllWait: 'Todos esperan',
  $FF_AllFollowM: 'Todos siguen',
  $FF_AllBehind: 'Todos detrás de mí',
  $FF_AllSnap: 'Todos reaccionan',
  $FF_Wait: 'Esperar',
  $FF_Follow: 'Seguir',
  $FF_Behind: 'Detrás de mí',
  $FF_AllRangeClose: 'Todos cerca',
  $FF_AllRangeMedium: 'Todos medio',
  $FF_AllRangeFar: 'Todos lejos',

  $FF_WarnInSlots: 'El seguidor ya está en el sistema',
  $FF_WarnTooMany: 'Has alcanzado el número máximo de seguidores',
  $FF_WarnInvalid: 'Este seguidor no está en el sistema',
  $FF_WarnImport: 'No hay ranuras libres para añadir un seguidor',
  $FF_AllDisStart: 'Despidiendo seguidores...',
  $FF_ResetHorseDo: 'Configurando los caballos de los seguidores',
  $FF_ResetHorseDone: 'Caballos de los seguidores configurados',

  $FF_FrameworkReady: 'Sistema de seguidores listo.',
  $FF_ResetMainStart: 'Iniciando el restablecimiento del sistema. Espera, por favor...',
  $FF_ResetMainEnd: 'Restablecimiento del sistema completado.',
  $FF_Version: 'Versión del sistema de seguidores',
  $FF_SayImport: '[Añadir al sistema (importar)]',
  $FF_SayExport: '[Quitar del sistema (exportar)]',
  $FF_RangeSetMed: 'Seguidor configurado en alcance medio',
  $FF_RangeSetMedAll: 'Seguidores configurados en alcance medio',
  $FF_RangeSetFarAll: 'Seguidores configurados en alcance lejano',
  $FF_LightFX4: 'No lanzar',

  $FF_HeadwearOff: 'Prenda de cabeza guardada: desactivada >',
  $FF_HeadwearNone: 'Prenda de cabeza guardada: ninguna >',
  $FF_HeadCombatOn: 'Prenda de cabeza solo en combate (activado)',
  $FF_HeadCombatOff: 'Prenda de cabeza solo en combate (desactivado)',
  $FF_HeadwearStored: 'Prenda de cabeza guardada',
  $FF_HeadwearCleared: 'Prenda de cabeza eliminada',
  $FF_HeadwearApplied: 'Ajuste de prenda de cabeza aplicado',

  $FF_Sandbox: 'Deambular',
  $FF_AllowSandbox: 'Estilo de deambulación',
  $FF_ToggleTown: 'Solo deambular en la ciudad',
  $FF_ToggleDungeon: 'Solo deambular fuera de mazmorras',
  $FF_WaitNoBox: 'Esperar sin deambular',
  $FF_RelaxSet: 'Conjunto de ubicaciones de descanso',
  $FF_RelaxRadius: 'Radio de descanso',
  $FF_HBRelaxEnd: 'Hora de fin del descanso',
  $FF_Redress: 'Vestirse',
  $FF_Bleedout: 'Desangramiento',
  $FF_DlgBehind: 'Ponte detrás de mí',
  $FF_StartRelax: 'Los seguidores están descansando',
  $FF_EndRelax: 'Los seguidores ya no descansan',

  $FF_Role_2: 'Tanque',
  $FF_Confidence2: 'Cauto',
  $FF_Confidence3: 'Normal',
  $FF_Confidence4: 'Valiente',
  $FF_CombatStyle2: 'Defensor',
  $FF_CombatStyle3: 'Berserker',
  $FF_CombatStyle5: 'Explorador',
  $FF_CombatStyle6: 'Espadachín',
  $FF_CombatStyle7: 'Mago',
  $FF_Class7: 'Monje',
  $FF_Class8: 'Místico',
  $FF_Class9: 'Nocturno',
  $FF_Class10: 'Ruiseñor',
  $FF_Class11: 'Explorador',
  $FF_Class15: 'Espadachín',
  $FF_Class19: 'Hoja de bruja',

  $FF_Horse0: 'Marrón',
  $FF_Horse4: 'Palomino',
  $FF_Horse5: 'Sombra',
  $FF_Horse6: 'Cairn',
  $FF_HorseFX2: 'Fuego',
  $FF_HorseFX3: 'Escarcha',
  $FF_HorseFX4: 'Fantasma',
  $FF_HorseFX5: 'Sombra',

  $FF_Skill5: 'Destrucción',
  $FF_Skill16: 'Sigilo',
  $FF_sMagicka: 'Magia',
  $FF_pDestruction: 'Destrucción',
  $FF_pSneak: 'Sigilo',
  $FF_Resist5: 'Eléctrico',
  $FF_Resist6: 'Escarcha',
  $FF_SayBladesDeny: 'Prefiero no reclutarte para los Blades.',

  $FF_Skill2: 'Alteración',
  $FF_Skill3: 'Bloqueo',
  $FF_Skill10: 'Ganzúa',
  $FF_Skill11: 'Arquero',
  $FF_Skill12: 'Una mano',
  $FF_Skill13: 'Carterismo',
  $FF_Skill15: 'Forja',
  $FF_Skill17: 'Elocuencia',
  $FF_Skill18: 'Dos manos',
  $FF_Resist4: 'Fuego',
  $FF_CStyle5: 'Estilo de combate: Explorador >',
  $FF_CStyle6: 'Estilo de combate: Espadachín >',

  $FF_KeyRemoveGear: 'Tecla para quitar el conjunto',
  $FF_ToggleBaseFollowAlt: 'Usar seguimiento predeterminado*',
  $FF_ToggleBoxFac: 'Se permite deambular',
  $FF_ToggleBoxFacAlt: 'Se permite deambular*',
  $FF_Chatter_2: 'Deambular',
  $FF_KeyTogBox: 'Tecla para alternar deambular',
};

const keys = [];
const english = {};
const malformed = new Set();

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.trim() || line.startsWith(';')) continue;
  const tab = line.indexOf('\t');
  let key;
  let value;
  if (tab >= 0) {
    key = line.slice(0, tab);
    value = line.slice(tab + 1);
  } else {
    const m = line.match(/^(\$[^\s]+)[ \t](.*)$/);
    if (!m) continue;
    key = m[1];
    value = m[2];
    malformed.add(key);
  }
  if (!key.startsWith('$')) continue;
  keys.push(key);
  english[key] = value;
}

const protectTerms = [
  "Nether's Follower Framework",
  'NFF',
  'SkyUI',
  'SKSE',
  'Serana',
  'RDO',
  '3DNPC',
  'SPID',
  'NTMD',
  'Relationship Dialogue Overhaul',
  'Convenient Horses',
  'Equipping Overhaul',
  'Mod Organizer',
  'Skyrim',
  'Campfire',
  'Frostfall',
  'Last Seed',
];

function protect(text) {
  const saved = [];
  let s = text;
  s = s.replace(/<[^<>]+>/g, (m) => {
    saved.push(m);
    return `ZZT${saved.length - 1}ZZ`;
  });
  s = s.replace(/\\n/g, (m) => {
    saved.push(m);
    return `ZZN${saved.length - 1}ZZ`;
  });
  s = s.replace(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => {
    saved.push(m);
    return `ZZF${saved.length - 1}ZZ`;
  });
  s = s.replace(/\{\}/g, () => {
    saved.push('{}');
    return `ZZB${saved.length - 1}ZZ`;
  });
  for (const term of protectTerms) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => {
      saved.push(term);
      return `ZZG${saved.length - 1}ZZ`;
    });
  }
  return { s, saved };
}

function restore(text, saved) {
  return text.replace(/ZZ([TNFBG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translateBatch(batch) {
  const prepared = batch.map((key) => protect(english[key]));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: prepared.map((x) => x.s),
          source_lang: 'EN',
          target_lang: 'ES',
          context:
            'The Elder Scrolls V: Skyrim, Nether\'s Follower Framework mod. SkyUI MCM settings, ' +
            'menus, notifications and follower dialogue. Natural Spanish from Spain, concise. ' +
            'Follower = seguidor; Framework = sistema (except the mod name); Slot = ranura; ' +
            'Outfit = conjunto; Gear = equipo; Sandbox = deambular; Home Base = base de origen; ' +
            'Sparring = combate de práctica; Perk = ventaja; Tweak = ajuste. ' +
            'Keep placeholders, \\n and {}.',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data.translations.map((t, i) => restore(t.text, prepared[i].saved));
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

const result = {};
const pending = [];
for (const key of keys) {
  if (Object.prototype.hasOwnProperty.call(manual, key)) result[key] = manual[key];
  else pending.push(key);
}

console.log(`tokens=${keys.length} manual=${keys.length - pending.length} auto=${pending.length}`);

const batchSize = 40;
let done = 0;
for (let i = 0; i < pending.length; i += batchSize) {
  const batch = pending.slice(i, i + batchSize);
  const translated = await translateBatch(batch);
  for (let j = 0; j < batch.length; j++) result[batch[j]] = translated[j];
  done += batch.length;
  console.log(`translated ${done}/${pending.length}`);
}

const postRules = [
  [/\bdel Framework\b/g, 'del sistema'],
  [/\bde Framework\b/g, 'del sistema'],
  [/\bFramework\b/g, 'sistema'],
  [/modo «[Ss]andbox»/g, 'modo de deambulación'],
  [/«[Ss]andbox»/g, '«deambular»'],
  [/«Tank»/g, '«Tanque»'],
  [/«Ranger»/g, '«Explorador»'],
  [/«Defender»/g, '«Defensor»'],
  [/«Spellsword»/g, '«Espadachín»'],
  [/«Wizard»/g, '«Mago»'],
  [/«Misc»/g, '«varios»'],
  [/«Non-Dungeon»/g, '«fuera de mazmorras»'],
  [/\bMagicka\b/g, 'Magia'],
  [/\bmagicka\b/g, 'magia'],
  [/\bpernos\b/g, 'virotes'],
  [/\bSneaking\b/g, 'sigilo'],
  [/\bPlayer Teammate\b/g, 'compañero de equipo del jugador'],
  [/\bFollower Count\b/g, 'recuento de seguidores'],
  [/\bMovement Boost\b/g, 'impulso de movimiento'],
  [/\bCall Horse\b/g, 'llamar al caballo'],
  [/\bCommand Power\b/g, 'poder de mando'],
];

function postProcess(key, value) {
  if (key === '$FF_Title' || value.includes("Nether's Follower Framework")) return value;
  let s = value;
  for (const [re, rep] of postRules) s = s.replace(re, rep);
  return s;
}

for (const key of Object.keys(result)) {
  if (typeof result[key] === 'string') result[key] = postProcess(key, result[key]);
}

fs.writeFileSync(outAuto, JSON.stringify(result, null, 2), 'utf8');
fs.writeFileSync(outJson, JSON.stringify(result, null, 2), 'utf8');

const outputLines = [];
let replaced = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.trim() || line.startsWith(';')) {
    outputLines.push(line);
    continue;
  }
  const tab = line.indexOf('\t');
  let key;
  let value;
  if (tab >= 0) {
    key = line.slice(0, tab);
    value = line.slice(tab + 1);
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      outputLines.push(`${key}\t${result[key]}`);
      replaced++;
    } else {
      outputLines.push(line);
    }
  } else {
    const m = line.match(/^(\$[^\s]+)[ \t](.*)$/);
    if (m && Object.prototype.hasOwnProperty.call(result, m[1])) {
      outputLines.push(`${m[1]}\t${result[m[1]]}`);
      replaced++;
    } else {
      outputLines.push(line);
    }
  }
}

const output = '\uFEFF' + outputLines.join('\r\n');
fs.writeFileSync(outTxt, Buffer.from(output, 'utf16le'));
console.log(`wrote ${outTxt} (${outputLines.length} lines, ${replaced} values)`);

const untranslated = keys.filter(
  (k) => !manual[k] && english[k].trim() !== '' && result[k] === english[k]
);
console.log(`untranslated (same as English): ${untranslated.length}`);
for (const k of untranslated.slice(0, 40)) console.log(`  ${k} = ${english[k]}`);
