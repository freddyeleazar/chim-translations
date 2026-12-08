// Rewrites the two player dialogue prompts that tools/build-esl.ps1 bakes into
// Wayfarer.esp. The generator writes ASCII (ZStr), so the Spanish text must stay ASCII.
//
// usage: node scripts/apply-wwm-esp-es.mjs --source _src/wwm
import fs from 'node:fs';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
if (!source) {
  console.error('usage: node scripts/apply-wwm-esp-es.mjs --source <repo>');
  process.exit(2);
}

const file = `${source}/tools/build-esl.ps1`;
let text = fs.readFileSync(file, 'utf8');

const replacements = [
  ["'[Walk With Me] Walk with me.'", "'[Walk With Me] Camina conmigo.'"],
  ["'[Walk With Me] Follow your own lead.'", "'[Walk With Me] Sigue tu propio camino.'"],
];

let count = 0;
for (const [from, to] of replacements) {
  if (!text.includes(from)) {
    console.error(`missing prompt: ${from}`);
    process.exit(1);
  }
  if (/[^\x20-\x7E]/.test(to)) {
    console.error(`non-ASCII prompt: ${to}`);
    process.exit(1);
  }
  text = text.split(from).join(to);
  count++;
}

fs.writeFileSync(file, text, 'utf8');
console.log(`${file}: ${count} prompt(s) translated`);
