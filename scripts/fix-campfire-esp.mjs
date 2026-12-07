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
    .replace(/Opciones: Potencia de la hoguera/g, 'Opciones: Campfire');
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

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ records: Object.keys(map).length });
