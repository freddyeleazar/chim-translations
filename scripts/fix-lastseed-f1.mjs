import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/lastseed/es.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

// These are profile keys, not UI labels. Leaving them untouched keeps McmTable keys intact.
for (const key of Object.keys(map)) {
  if (/^Spoilage_/.test(key)) delete map[key];
}

const overviewKey = "Last Seed's settings are on the pages in this section: Gameplay, Primary Needs, Vitality, Alcohol / Skooma / Disease, Food Spoilage and Other. Profiles and the food lists are still in the SkyUI Mod Configuration Menu.";
map[overviewKey] =
  'Los ajustes de Last Seed están en las páginas de esta sección: Jugabilidad, Necesidades primarias, Vitalidad, Alcohol / Skooma / Enfermedad, Deterioro y Otros. Los perfiles y las listas de comida siguen en el menú de configuración de SkyUI.';

const spoilageOffKey = "Spoilage is switched off in Last Seed's settings (Gameplay > Spoilage), so nothing is being tracked.";
map[spoilageOffKey] =
  'El deterioro está desactivado en los ajustes de Last Seed (Jugabilidad > Deterioro), así que no se registra nada.';

map.Spoilage = 'Deterioro';
map['Food Spoilage Settings'] = 'Ajustes de deterioro';
map['Gameplay Settings'] = 'Ajustes de jugabilidad';

for (const [key, value] of Object.entries(map)) {
  if (typeof value !== 'string') continue;
  let fixed = value
    .replace(/Descomposición/g, 'Deterioro')
    .replace(/«Spoilage»/g, '«Deterioro»')
    .replace(/\bSpoilage\b/g, 'Deterioro')
    .replace(/\bJuego\b/g, 'Jugabilidad')
    .replace(/los spoilers/g, 'el deterioro');
  map[key] = fixed;
}

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length });
