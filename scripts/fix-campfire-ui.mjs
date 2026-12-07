import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/campfire/es.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

for (const [en, es] of Object.entries(map)) {
  let value = es.replace(/\r?\n/g, '\\n');
  if (en.includes('##')) {
    const suffix = en.slice(en.indexOf('##'));
    value = `${value.slice(0, value.indexOf('##') >= 0 ? value.indexOf('##') : value.length)}${suffix}`;
  }
  map[en] = value;
}

Object.assign(map, {
  'Campfire 2026 adds tear recipes at the Survival bench for leather and cloth gear from your other mods: with bare hands you get scraps, with a dagger ':
    'Campfire 2026 añade recetas de desguace en el banco de Supervivencia para el equipo de cuero y tela de tus otros mods: con las manos desnudas obtienes retales; con una daga, ',
  'you get Leather or Linen Wrap. The list is built each time the game starts, so changes here apply from the next launch.':
    'obtienes cuero o envoltorio de lino. La lista se genera cada vez que inicias el juego, así que los cambios se aplican a partir del próximo inicio.',
  'Nothing was added at the last launch (switched off, or Campfire.esm has no Salvage records).':
    'No se añadió nada en la última ejecución (estaba desactivado, o bien Campfire.esm no contiene registros de desguace).',
  'CutUp: tear recipes for modded gear are not available in this DLL on Skyrim VR; use the newer DLL on 1.6.1170 or later':
    'CutUp: las recetas de desguace para equipo de mods no están disponibles en este DLL en Skyrim VR; usa el DLL más reciente en 1.6.1170 o posterior',
  'CutUp: {} leather and {} cloth armors without a tear recipe ({} already covered)':
    'CutUp: {} armaduras de cuero y {} de tela sin receta de desguace ({} ya cubiertas)',
});

// Drop strings that are INI keys/comments, not UI text.
for (const key of Object.keys(map)) {
  if (/^\s*;/.test(key) || /^[\r\n]*[a-z]+=/i.test(key)) delete map[key];
}

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length });
