import fs from 'node:fs';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/campfire';
const uiFile = `${root}/es.json`;
const mcmFile = `${root}/mcm-es.json`;
const espFile = `${root}/esp-es.json`;
const txtFile = `${root}/Campfire_spanish.txt`;

const ui = JSON.parse(fs.readFileSync(uiFile, 'utf8'));
ui.Gameplay = 'Jugabilidad';
for (const [key, value] of Object.entries(ui)) {
  if (typeof value !== 'string') continue;
  ui[key] = value
    .replace(/Juego, Instintos, Avanzado, Desguace y Perfiles/g, 'Jugabilidad, Instintos, Avanzado, Desguace y Perfiles')
    .replace(/Jugabilidad, Instintos, Avanzadas, Recuperación y Perfiles/g, 'Jugabilidad, Instintos, Avanzado, Desguace y Perfiles');
}
fs.writeFileSync(uiFile, JSON.stringify(ui, null, 2) + '\n', 'utf8');

const mcm = JSON.parse(fs.readFileSync(mcmFile, 'utf8'));
mcm.$CampfireGameplayPage = 'Jugabilidad';
fs.writeFileSync(mcmFile, JSON.stringify(mcm, null, 2) + '\n', 'utf8');

const order = Object.keys(mcm);
const lines = ['\uFEFF'];
for (const token of order) lines.push(`${token}\t${String(mcm[token]).replace(/\r?\n/g, ' ')}`);
fs.writeFileSync(txtFile, Buffer.from(lines.join('\r\n') + '\r\n', 'utf16le'));

const esp = JSON.parse(fs.readFileSync(espFile, 'utf8'));
const provisioning = esp._Camp_Campfire_Skill_Provisioning;
if (provisioning?.description) {
  provisioning.description = provisioning.description
    .replace(/^ABASTECIMIENTO/, 'APROVISIONAMIENTO')
    .replace(/Abastecimiento/g, 'Aprovisionamiento');
}
for (const entry of Object.values(esp)) {
  if (typeof entry.description === 'string') entry.description = entry.description.replace(/Abastecimiento/g, 'Aprovisionamiento');
  if (typeof entry.name === 'string') entry.name = entry.name.replace(/Abastecimiento/g, 'Aprovisionamiento');
}
fs.writeFileSync(espFile, JSON.stringify(esp, null, 2) + '\n', 'utf8');
console.log({ ui: Object.keys(ui).length, mcm: order.length, esp: Object.keys(esp).length });
