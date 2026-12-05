import fs from 'node:fs';

const i = process.argv.indexOf('--translation');
const file = i >= 0 ? process.argv[i + 1] : null;
if (!file) {
  console.error('usage: node validate-es.mjs --translation <json>');
  process.exit(2);
}

const map = JSON.parse(fs.readFileSync(file, 'utf8'));
const format = /%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g;
let bad = 0;

for (const [en, es] of Object.entries(map)) {
  if (typeof es !== 'string' || es.trim() === '') {
    console.error(`empty translation: ${JSON.stringify(en)}`);
    bad++;
    continue;
  }
  const a = [...en.matchAll(format)].map((m) => m[0]).sort();
  const b = [...es.matchAll(format)].map((m) => m[0]).sort();
  if (a.join('|') !== b.join('|')) {
    console.error(`format mismatch: ${JSON.stringify(en)} -> ${JSON.stringify(es)} (${a.join(',')} vs ${b.join(',')})`);
    bad++;
  }
  if (en.includes('##')) {
    const id = en.slice(en.indexOf('##'));
    if (!es.includes(id)) {
      console.error(`## id lost: ${JSON.stringify(en)} -> ${JSON.stringify(es)}`);
      bad++;
    }
  }
  if ((en.match(/\n/g) || []).length !== (es.match(/\n/g) || []).length) {
    console.error(`newline count mismatch: ${JSON.stringify(en)} -> ${JSON.stringify(es)}`);
    bad++;
  }
}

if (bad) {
  console.error(`${bad} validation error(s)`);
  process.exit(1);
}
console.log(`validated ${Object.keys(map).length} translation(s)`);
