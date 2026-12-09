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
  // 0.3.1 builds INFO records with no response data, so Skyrim never offers the topic.
  // These four subrecords mirror a working silent response (TRDT + empty NAM1) from NFF.
  [
    "AddSub $info 'CNAM' ([byte[]](0))",
    "AddSub $info 'CNAM' ([byte[]](0))\n" +
      "    AddSub $info 'TRDT' ([byte[]](0,0,0,0,50,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0))\n" +
      "    AddSub $info 'NAM1' ([byte[]](0x20,0))\n" +
      "    AddSub $info 'NAM2' ([byte[]](0))\n" +
      "    AddSub $info 'NAM3' ([byte[]](0))",
  ],
];

let count = 0;
for (const [from, to] of replacements) {
  if (!text.includes(from)) {
    console.error(`missing prompt: ${from}`);
    process.exit(1);
  }
  if (/[^\x09\x0A\x0D\x20-\x7E]/.test(to)) {
    console.error(`non-ASCII prompt: ${to}`);
    process.exit(1);
  }
  text = text.split(from).join(to);
  count++;
}

fs.writeFileSync(file, text, 'utf8');
console.log(`${file}: ${count} prompt(s) translated`);
