import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff/esp-es.json';
const units = JSON.parse(fs.readFileSync(file, 'utf8'));

const rules = [
  [/«Follower Framework»/g, '«sistema de seguidores»'],
  [/\bFollower Framework\b/g, 'sistema de seguidores'],
  [/\bdel Framework\b/g, 'del sistema'],
  [/\bde Framework\b/g, 'del sistema'],
  [/\bFramework\b/g, 'sistema'],
  [/modo «[Ss]andbox»/g, 'modo de deambulación'],
  [/«[Ss]andbox»/g, '«deambular»'],
  [/«Tank»/g, '«Tanque»'],
  [/«Ranger»/g, '«Explorador»'],
  [/«Defender»/g, '«Defensor»'],
  [/«Spellsword»/g, '«Espadachín»'],
  [/\bMagicka\b/g, 'Magia'],
  [/\bmagicka\b/g, 'magia'],
  [/\bpernos\b/g, 'virotes'],
  [/\bPlayer Teammate\b/g, 'compañero de equipo del jugador'],
];

function marks(s) {
  const a = [...(s.match(/<[^<>]+>/g) || [])].sort();
  const b = [...(s.match(/\\r\\n|\\n/g) || [])];
  const c = [...(s.match(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g) || [])].sort();
  const d = [...(s.match(/\{\}/g) || [])];
  return JSON.stringify([a, b.length, c, d]);
}

let changed = 0;
let bad = 0;
for (const u of units) {
  if (u.es.startsWith('$FF_')) continue;
  const before = u.es;
  let es = u.es;
  for (const [re, rep] of rules) es = es.replace(re, rep);
  if (u.sig === 'MESG') {
    es = es.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
  }
  if (es !== before) {
    u.es = es;
    changed++;
  }
  if (marks(u.en) !== marks(u.es)) {
    bad++;
    console.log('MARK MISMATCH', u.sig, u.editorId, u.field);
    console.log('  EN', JSON.stringify(u.en));
    console.log('  ES', JSON.stringify(u.es));
  }
}

fs.writeFileSync(file, JSON.stringify(units, null, 2), 'utf8');
console.log('changed', changed, 'markMismatches', bad, 'units', units.length);
const leftovers = units.filter((u) => /\b(Framework|Sandbox|Tank|Ranger|Defender|Spellsword)\b/.test(u.es));
console.log('leftovers', leftovers.length);
for (const u of leftovers.slice(0, 20)) console.log(u.sig, u.editorId, '=>', u.es);
