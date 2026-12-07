import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/campfire/esp-es.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

function fixString(value) {
  return value
    .replace(/\bfaster\b/g, 'más rápido')
    .replace(/\btienda de campañas\b/g, 'tiendas de campaña')
    .replace(/\bun tienda\b/g, 'una tienda')
    .replace(/\bel tienda\b/g, 'la tienda')
    .replace(/\bEl yesca\b/g, 'La yesca')
    .replace(/\bel yesca\b/g, 'la yesca')
    .replace(/\bel mochila\b/g, 'la mochila')
    .replace(/\bel hoguera\b/g, 'la hoguera')
    .replace(/\bPerks\b/g, 'Ventajas')
    .replace(/\bUplifted\b/g, 'Elevado')
    .replace(/\bsubprocesos\b/g, 'hilos')
    .replace(/\btrabajadores\b/g, 'hilos')
    .replace(/\b4 leña\b/g, '4 leñas')
    .replace(/\bse utiliza 4 leñas\b/g, 'se utilizan 4 leñas')
    .replace(/\bConstrucción de fogatas\b/g, 'Construcción de hogueras')
    .replace(/\bfogatas\b/g, 'hogueras')
    .replace(/Skyrim Se ha detectado/g, 'Se ha detectado')
    .replace(/\bMontar hogueras\b/g, 'montar hogueras')
    .replace(/\blos Montar hoguera\b/g, 'las hogueras')
    .replace(/que se hagan las hogueras/g, 'construir las hogueras')
    .replace(/Opciones: Potencia de la hoguera/g, 'Opciones: Campfire')
    .replace(/^yesca de /, 'Yesca de ')
    .replace(/^Calidad aceptable,? yesca\./, 'Yesca de calidad aceptable.')
    .replace(/^Excelente calidad,? yesca\./, 'Yesca de excelente calidad.')
    .replace(/Empieza a encender una hoguera/, 'Empieza a construir una hoguera')
    .replace(/HOGARRAS/g, 'HOGUERAS')
    .replace(/«Camping»/g, '«Acampada»')
    .replace(/insectos-antorcha/g, 'luciérnagas')
    .replace(/\bmochila, (Pelo|Piel)\b/g, 'Mochila, piel')
    .replace(/piel negro/g, 'piel negra')
    .replace(/piel blanco/g, 'piel blanca')
    .replace(/Separado: mochila\./g, 'Separar: mochila,')
    .replace(/\bFirecraft\b/g, 'Arte del fuego');
}

for (const entry of Object.values(map)) {
  for (const field of ['name', 'description', 'bookText']) {
    if (typeof entry[field] === 'string') entry[field] = fixString(entry[field]);
  }
  if (Array.isArray(entry.buttons)) entry.buttons = entry.buttons.map(fixString);
  if (entry.properties) {
    for (const key of Object.keys(entry.properties)) entry.properties[key] = fixString(entry.properties[key]);
  }
}

const set = (id, data) => { map[id] = { ...(map[id] ?? {}), ...data }; };

set('_Camp_Campfire_Menu', {
  description: '¿Qué haces?\n(%.0f horas, %.0f minutos restantes.)',
  buttons: ['Usar', 'Sentarse', 'Hablar con...', 'Apagar', 'Destruir', 'Colocar olla de cocina', 'Habilidades', 'Levantarse', 'Atrás'],
});
set('_Camp_Campfire_MenuNoTime', {
  description: '¿Qué haces?',
  buttons: ['Usar', 'Sentarse', 'Hablar con...', 'Apagar', 'Destruir', 'Colocar olla de cocina', 'Habilidades', 'Levantarse', 'Atrás'],
});
set('_Camp_CampfireModeSelect', {
  description: '¿Cómo quieres construir las hogueras?\n\nRápido: se necesitan 4 leñas o madera muerta. La hoguera se enciende en un solo paso.\n\nRealista: debes usar yesca y combustible inicial, y encender la hoguera requiere habilidad y tiempo. La hoguera se enciende en varios pasos que influyen en el resultado.\n\n(Puedes cambiar esta configuración en cualquier momento mediante el poder Opciones: Campfire o el MCM.)',
});
set('_Camp_CampfireNoFuelMsg', { description: 'Necesitas 4 leñas o madera muerta para construir una hoguera.' });
set('_Camp_Campfire_LightFail', { description: 'La yesca no ha conseguido encender el combustible.' });
set('_Camp_CampfireQuickBurnedOutMenu', { buttons: ['Encender', 'Destruir', 'Atrás'] });
set('_Camp_BranchHarvestSuccess', { description: 'Encuentras %.0f ramas.' });
set('_Camp_IngError_BoneMeal', { description: 'Se necesita harina de huesos: %.0f.' });
set('_Camp_CampfireSpell', { description: 'Usa tus conocimientos de supervivencia en la naturaleza para montar hogueras.' });
set('_Camp_CombinedActionsSpell', { description: 'Usa tus conocimientos de supervivencia en la naturaleza para montar hogueras, recoger leña y fabricar otros objetos útiles.' });
set('_Camp_legacyconfig_root', { buttons: ['Acampada', 'Tiendas', 'Instintos', 'Avanzado', 'Ayuda', 'Salir'] });
set('_Camp_legacyconfig_camping', {
  buttons: ['Equipo en la tienda (jugador)', 'Equipo en la tienda (seguidores)', 'Interacción con los seguidores', 'Más...', 'Atrás'],
});
set('_Camp_legacyconfig_camping2', {
  buttons: ['Legalidad de acampar', 'El equipo puede arder', 'Construcción de hogueras', 'Más...', 'Atrás'],
});
set('_Camp_legacyconfig_instincts', { buttons: ['Oír criaturas', 'Oler muertos', 'Sentir objetivo', 'Más...', 'Atrás'] });
set('_Camp_legacyconfig_senseobjective_off', { description: 'Sentir objetivo\nSi está activado, se mostrará brevemente la ruta hacia tu próximo objetivo de misión al utilizar Instintos.\nConfiguración actual: Desactivado' });
set('_Camp_legacyconfig_senseobjective_on', { description: 'Sentir objetivo\nSi está activado, se mostrará brevemente la ruta hacia tu próximo objetivo de misión al utilizar Instintos.\nConfiguración actual: Activado' });
set('_Camp_legacyconfig_placementthreads', {
  description: 'Número máximo de hilos de colocación\nAl colocar equipo de acampada, el sistema reparte el trabajo entre «hilos» para colocar el objeto más rápido. Esto ayuda a acelerar la colocación de objetos complejos, como las tiendas de campaña. El sistema puede usar hasta 30 hilos. Si notas un comportamiento extraño al colocar tiendas u otros objetos, prueba a reducir el número máximo de hilos.',
});
set('_Camp_PerkEarned', { description: 'Ventajas de acampada disponibles' });
for (const id of Object.keys(map)) {
  if (id.startsWith('_Camp_BackpackEffect_')) {
    const suffix = id.replace('_Camp_BackpackEffect_', '');
    const names = { Axe: 'hacha', CookingPot: 'olla de cocina', Tent: 'tienda de campaña', Torch: 'antorcha', Waterskin: 'odre' };
    if (names[suffix]) set(id, { name: `Efecto de mochila: ${names[suffix]}` });
  }
  if (id.startsWith('_Camp_Tent') && map[id]?.name) set(id, { name: 'Tienda de campaña' });
  if (id.startsWith('_Camp_CampfireType_') || id.startsWith('_Camp_TinderType_') || id.startsWith('_Camp_LightFire') || id.startsWith('_Camp_QuickLightFire')) {
    if (map[id]?.name) {
      map[id].name = map[id].name
        .replace(/^Encender fuego - /, 'Montar hoguera: ')
        .replace(/^Encender fuego: /, 'Montar hoguera: ')
        .replace(/^Encender una hoguera: /, 'Montar hoguera: ')
        .replace(/^Encender un fuego: /, 'Montar hoguera: ');
    }
  }
}

set('_Camp_LightFireFlamesBook', { name: 'Montar hoguera: encender con magia' });
set('_Camp_LightFireStoneBook', { name: 'Montar hoguera: encender con piedra' });
for (const id of ['_Camp_QuickLightFireFlamesDeadwoodBook', '_Camp_QuickLightFireFlamesFirewoodBook']) {
  set(id, { name: 'Montar y encender hoguera (magia)' });
}
for (const id of ['_Camp_QuickLightFireStoneDeadwoodBook', '_Camp_QuickLightFireStoneFirewoodBook']) {
  set(id, { name: 'Montar y encender hoguera (piedra)' });
}
for (const id of Object.keys(map)) {
  if (map[id]?.name) {
    map[id].name = map[id].name
      .replace('Montar hoguera: Añadir combustible', 'Montar hoguera: añadir combustible')
      .replace('Montar hoguera: Añadir yesca', 'Montar hoguera: añadir yesca');
  }
}

set('_Camp_Tutorial_FireBuilding_2', {
  description: 'CÓMO HACER HOGUERAS\nLas hogueras se crean combinando tres elementos: combustible, yesca y una chispa.\nSelecciona «Montar hoguera: añadir combustible (astillas)». Puedes usar ramas, astillas o libros destrozados como combustible inicial.',
});
set('_Camp_Tutorial_FireBuilding_3', {
  description: 'A continuación, selecciona «Montar hoguera: añadir yesca».\nLa yesca se utiliza para atrapar una chispa con la que prender el combustible. Se pueden utilizar muchos objetos diferentes como yesca.\nCada receta de «Añadir yesca» muestra la calidad de la yesca. Cuanto mayor sea la calidad, más rápido se encenderá tu hoguera. La yesca que elijas determina el tiempo que tarda en encenderse el fuego.',
});
set('_Camp_Tutorial_FireBuilding_4', {
  description: 'Por último, selecciona «Montar hoguera: encender con magia» o «Montar hoguera: encender con piedra».\nPuedes encender el fuego golpeando una piedra o utilizando magia.\nSi te mueves o recibes un golpe, el proceso de encendido se cancela y perderás la yesca.',
});
set('_Camp_CriticalError_SKSE', {
  description: 'Error de Campfire: SKSE desactualizado\nSe ha detectado Skyrim Script Extender, pero está desactualizado. Algunas funciones de Campfire no funcionarán. Actualiza a la última versión de SKSE.\nVersión detectada: %.4f\nVersión esperada: %.4f o superior',
});

for (const [id, name] of Object.entries({
  _Camp_CookingPot_MISC: 'Olla de cocina',
  _Camp_CraftingSinew: 'Cordón de cuero',
  _Camp_DeadwoodBranch: 'Ramas',
  _Camp_DeadwoodLog: 'Madera muerta',
  _Camp_Kindling: 'Astillas',
  _Camp_TanningRackMISC: 'Bastidor de curtido',
  _Camp_Tinder: 'Yesca',
  _Camp_CampfireItem_DestructionSkill: 'Destrucción 20 o superior',
  _Camp_TorchDeconstructObj: 'Astillas, envoltorio de lino',
  _Camp_PN_Camping_2Trailblazer: 'Abrecaminos',
  _Camp_PN_Camping_3Firecraft: 'Arte del fuego',
  _Camp_PN_Camping_4HighSpirits: 'Ánimo alto',
})) set(id, { name });

for (const [id, name] of Object.entries({
  _Camp_Tent_FurLarge1BR_MISC: 'Tienda de piel grande, saco de dormir',
  _Camp_Tent_FurLarge2BR_MISC: 'Tienda de piel grande, 2 sacos de dormir',
  _Camp_Tent_FurLarge3BR_MISC: 'Tienda de piel grande, 3 sacos de dormir',
  _Camp_Tent_FurLarge4BR_MISC: 'Tienda de piel grande, 4 sacos de dormir',
  _Camp_Tent_FurSmall1BR_MISC: 'Tienda de piel pequeña, saco de dormir',
  _Camp_Tent_FurSmall2BR_MISC: 'Tienda de piel pequeña, 2 sacos de dormir',
  _Camp_Tent_HayPile1BR_Misc: 'Lecho improvisado',
  _Camp_Tent_LeatherLarge1BR_MISC: 'Tienda de cuero grande, saco de dormir',
  _Camp_Tent_LeatherLarge2BR_MISC: 'Tienda de cuero grande, 2 sacos de dormir',
  _Camp_Tent_LeatherLarge3BR_MISC: 'Tienda de cuero grande, 3 sacos de dormir',
  _Camp_Tent_LeatherSmall1BR_MISC: 'Tienda de cuero pequeña, saco de dormir',
  _Camp_Tent_LeatherSmall2BR_MISC: 'Tienda de cuero pequeña, 2 sacos de dormir',
})) set(id, { name });

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ records: Object.keys(map).length });
