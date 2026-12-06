import fs from 'node:fs';

const i = process.argv.indexOf('--file');
const file = i >= 0 ? process.argv[i + 1] : null;
if (!file) {
  console.error('usage: node apply-diseasewidget-combos.mjs --file <src/MCP.cpp>');
  process.exit(2);
}

let text = fs.readFileSync(file, 'utf8');
const replacements = [
  ['"Right\\0Left\\0Down\\0Up\\0"', '"Derecha\\0Izquierda\\0Abajo\\0Arriba\\0"'],
  ['"None\\0Below icon\\0Beside icon\\0"', '"Ninguno\\0Debajo del icono\\0Junto al icono\\0"'],
];

let changed = 0;
for (const [from, to] of replacements) {
  if (text.includes(from)) {
    text = text.split(from).join(to);
    changed++;
  } else {
    console.warn(`combo literal not found: ${from}`);
  }
}

fs.writeFileSync(file, text, 'utf8');
console.log({ combos: changed });
