import fs from 'node:fs';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/campfire';
const jsonFile = `${root}/mcm-es.json`;
const txtFile = `${root}/Campfire_spanish.txt`;
const englishFile = `${root}/source/interface/translation/campfire_english.txt`;
const map = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));

const overrides = {
  $CampfireGameplaySettingCampingRemoveGear: 'El jugador se quita el equipo en las tiendas de campaña',
  $CampfireGameplaySettingShowFollowerGear: 'Los seguidores se quitan el equipo en las tiendas de campaña',
  $CampfireGuideTopic1Text:
    'Para construir una hoguera, usa la habilidad «Montar hoguera» (selecciónala en el menú de Hechizos y pulsa «Grito»). Las hogueras se pueden crear a partir de diversos objetos que aparecen en el menú de creación.\n\nPara encender una hoguera necesitas yesca. El tipo de yesca que elijas determina cuánto tardará en encenderse. Es mucho más difícil encender una hoguera con mal tiempo, así que lleva yesca de buena calidad por si el tiempo empeora.',
  $CampfireGuideTopic3Text:
    'Para recoger leña, usa «Recoger leña». Si tienes un hacha de leñador o un hacha de piedra, podrás recoger madera muerta.\n\nSin hacha, puedes recoger ramas.\n\nCada vez que busques recursos, transcurrirá una hora.',
  $CampfireGuideTopic5Text:
    'Campfire incluye un sistema de habilidades independiente para mejorar tu capacidad de encender hogueras, recoger más recursos, mejorar tus Instintos y mucho más.\n\nPara acceder al sistema de habilidades, construye una hoguera y selecciona «Habilidades». Otros mods basados en Campfire pueden añadir sus propios árboles de habilidades a este menú, como Frostfall y Last Seed.',
  $CampfireGuideTopic6Text:
    '«Instintos» te permite concentrarte en tus sentidos del oído y del olfato cuando estás al aire libre.\n\nCuando «Instintos» está activo, verás que las criaturas (incluidas las máquinas y los daedra) emiten sonido a una distancia de hasta 100 pies. Solo puedes «oír» a las criaturas de esta forma cuando se mueven, hablan o hacen ruido (como al usar una forja). Si están cerca (al menos a 50 pies), se pueden «oír» incluso cuando están en silencio y quietas, pero el efecto es débil.',
  $CampfireOptionHighlightHKBuildCampfire:
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Montar hoguera».\nEsto eliminará el poder «Montar hoguera» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
  $CampfireOptionHighlightHKHarvestWood:
    'Haz clic para asignar una tecla y usar rápidamente la habilidad «Recoger leña».\nEsto eliminará el poder «Recoger leña» de tu lista de hechizos. De forma predeterminada, la tecla de acceso rápido sirve para volver a adquirir el poder.',
  $CampfireOptionHighlightSettingMaxThreads:
    'Al colocar equipo de acampada, el sistema reparte el trabajo entre «hilos» para colocar el objeto más rápido. Esto ayuda a acelerar la colocación de objetos complejos, como las tiendas de campaña. El sistema puede usar hasta 30 hilos. Si notas un comportamiento extraño al colocar tiendas de campaña u otros objetos, prueba a reducir el número máximo de hilos.\nPor defecto: 20',
};

for (const [key, value] of Object.entries(overrides)) map[key] = value;

for (const key of Object.keys(map)) {
  let value = map[key];
  value = value.replace(/\r?\n/g, '\\n');
  value = value.replace(/\bInstincts\b/g, 'Instintos');
  value = value.replace(/\bCortar madera\b/g, 'Recoger leña');
  value = value.replace(/\bfogatas\b/g, 'hogueras');
  value = value.replace(/\bsubprocesos\b/g, 'hilos');
  value = value.replace(/\btiendas?\b(?! de campaña)/g, (m) => `${m} de campaña`);
  map[key] = value;
}

fs.writeFileSync(jsonFile, JSON.stringify(map, null, 2) + '\n', 'utf8');

const text = fs.readFileSync(englishFile).slice(2).toString('utf16le');
const order = text.split(/\r?\n/).filter((l) => l.startsWith('$')).map((l) => l.slice(0, l.indexOf('\t')));
const lines = ['\uFEFF'];
for (const key of order) lines.push(`${key}\t${(map[key] ?? '').replace(/\r?\n/g, ' ')}`);
fs.writeFileSync(txtFile, Buffer.from(lines.join('\r\n') + '\r\n', 'utf16le'));
console.log({ tokens: order.length, out: txtFile });
