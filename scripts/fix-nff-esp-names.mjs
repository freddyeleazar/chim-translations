import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff/esp-es.json';
const units = JSON.parse(fs.readFileSync(file, 'utf8'));

const byEditor = {
  nwsSharpenWeapons: 'Afilado de armas',
  nwsFortifyMarksmanFX: 'Fortalecer arquería',
  nwsRestoreHealthFFActor: 'Restaurar salud (versión alternativa)',
  nwsPerkRestoreStaminaFFActor: 'Restaurar aguante (versión alternativa)',
  nwsHealSelfFX: 'Restaurar salud',
  nwsCommandAllFX: 'Efecto de comandar a todos',
  nwsCalmAlliesFX: 'Efecto de calmar aliados',
  nwsTauntEnemiesFX: 'Efecto de provocar a los enemigos',
  nwsTauntBuffFX: 'Efecto de mejora de provocación',
  nwsTauntCDFX: 'Efecto de recarga de provocación',
  nwsRechargeFX: 'Efecto de recarga',
  nwsGuardCDFX: 'Efecto de recarga de contratación de guardia',
  nwsJiltedCDFX: 'Efecto de recarga de despecho',
  nwsStaggerAllFX: 'Efecto de tambaleo (todos)',
  nwsCalmVisualFX: 'Efecto visual de calma',
  nwsDispelFearFX: 'Efecto de disipar influencia',
  nwsFortifyOneHandedFX: 'Fortalecer una mano',
  nwsFortifyTwoHandedFX: 'Fortalecer dos manos',
  nwsFortifyDestructionFX: 'Fortalecer destrucción',
  nwsFortifyHealthFX: 'Fortalecer salud',
  nwsFortifyStaminaFX: 'Fortalecer aguante',
  nwsSneakEnhFX: 'Efecto de mejora de sigilo',
  nwsTauntBuffFXAlt: 'Efecto de mejora de provocación (alt.)',
  nwsStaggerFX: 'Efecto de tambaleo',
  nwsDispelLightFX: 'Efecto de disipar luz',
  nwsLightFFColdFX: 'Luz de vela fría',
  nwsLightFFWarmFX: 'Luz de vela cálida',
  nwsLightFFGreyFX: 'Luz de vela gris',
  nwsEvalPackFX: 'Efecto de evaluación de paquete',
  nwsLightFFCastFX: 'Efecto de lanzamiento de luz de vela',
  nwsTrackLocationFX: 'Efecto de rastreo de ubicación',
  nwsPlayerCbtTrackFX: 'Rastreador de combate del jugador',
  nwsRetreatAlliesFX: 'Retirada de aliados',
  nwsAttackEnemyFX: 'Ataque de aliados',
  nwsRetreatConFX: 'Retirada de aliados (concentración)',
  nwsAttackConFX: 'Ataque de aliados (concentración)',
  nwsFindTargetProjectileFX: 'Proyectil de búsqueda de seguidores',
  nwsFindTargetFX: 'Efecto de búsqueda de objetivo',
  nwsRetreatCancelFX: 'Cancelar retirada de aliados',
  nwsStealthMuffleFX: 'Efecto de amortiguación de sonido',
  nwsStealthAggDownFX: 'Calma',
  nwsWerewolfChangeFXEffect: 'Forma de bestia',
  nwsAttackAggFX: 'Agresividad del sentido de combate',
  nwsTauntNoFlightFX: 'Efecto de provocación sin huida',
  nwsPlayerTrackerFX: 'Efecto de rastreo del jugador',

  nwsStaggerAll: 'Tambalear aliados',
  nwsPlayerCbtTrackSPL: 'Hechizo de rastreo de combate del jugador',
  nwsHealOther: 'Curar a otro (versión alternativa)',
  nwsHealSelf: 'Curarse a uno mismo (rol)',
  nwsCommandAllSpell: 'Comandar seguidores',
  nwsCalmAllies: 'Calmar seguidores',
  nwsTauntEnemies: 'Provocar a los enemigos',
  nwsTauntCD: 'Recarga de provocación',
  nwsTauntBuff: 'Mejora de provocación',
  nwsRechargeSpell: 'Hechizo de recarga',
  nwsTargetAllySpell: 'Comandar aliado objetivo',
  nwsGuardCD: 'Recarga de contratación',
  nwsJiltedCD: 'Recarga de despecho',
  nwsRestore1: 'Restaurar salud',
  nwsRestore2: 'Restaurar salud 2',
  nwsRestore3: 'Restaurar salud 3',
  nwsRestore4: 'Restaurar salud 4',
  nwsRestore5: 'Restaurar salud 5',
  nwsRestore6: 'Restaurar salud 6',
  nwsSharpenSpell: 'Armas afiladas',
  nwsRaiseMorale: 'Elevar la moral',
  nwsRegardInspired: 'Presencia inspiradora',
  nwsSneakSpell: 'Mejora de sigilo',
  nwsStaggerAlly: 'Tambalear aliado',
  nwsDispelLight: 'Disipar luz',
  nwsCandlelightSpell: 'Luz de vela de Nether',
  nwsLightColdSpell: 'Hechizo de luz fría',
  nwsLightWarmSpell: 'Hechizo de luz cálida',
  nwsLightGreySpell: 'Hechizo de luz gris',
  nwsSetBehindSpell: 'Colocar aliados detrás',
  nwsDispelFear: 'Disipar miedo',
  nwsRetreatAllies: 'Retirada de seguidores',
  nwsFindTargetSpell: 'Seguidores: atacar objetivo',
  nwsAttackTargetSpell: 'Seguidores: atacar al encontrado',
  nwsFindTargetProjSpell: 'Proyectil de búsqueda de enemigo',
  nwsRetreatCancel: 'Seguidores: cancelar retirada',
  nwsImpStealthSpell: 'Efecto de sigilo mejorado',
  nwsWerewolfChangeFX: 'Forma de bestia',
  nwsCombatSenseAgg: 'Agresividad del sentido de combate',
  nwsPlayerTrackerSpell: 'Hechizo de rastreo del jugador',
  nwsTrackLocationSPL: 'Hechizo de rastreo de ubicación',
};

let changed = 0;
for (const u of units) {
  if (u.field === 'Name' && byEditor[u.editorId] && u.es !== byEditor[u.editorId]) {
    u.es = byEditor[u.editorId];
    changed++;
  }
}

fs.writeFileSync(file, JSON.stringify(units, null, 2), 'utf8');

const byRec = new Map();
let skipped = 0;
for (const u of units) {
  if (u.es === u.en) {
    skipped++;
    continue;
  }
  if (u.es.startsWith('$FF_')) {
    skipped++;
    continue;
  }
  if (!byRec.has(u.editorId)) byRec.set(u.editorId, []);
  byRec.get(u.editorId).push({ path: u.field, value: u.es });
}
const edits = [...byRec.entries()].map(([rec, set]) => ({ rec, set }));
fs.writeFileSync(
  'C:/Juegos/CHIM/tools/chim-translations/translations/nff/esp-edits.json',
  JSON.stringify(edits),
  'utf8'
);
console.log('name fixes', changed, 'records', edits.length, 'fields', edits.reduce((s, e) => s + e.set.length, 0), 'skipped', skipped);
