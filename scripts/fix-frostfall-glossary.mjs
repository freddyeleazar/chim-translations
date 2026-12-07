import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/frostfall/es.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

map.Gameplay = 'Jugabilidad';
for (const [key, value] of Object.entries(map)) {
  if (typeof value !== 'string') continue;
  map[key] = value.replace(/Juego/g, 'Jugabilidad');
}

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length });
