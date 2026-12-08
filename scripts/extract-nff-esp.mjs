import fs from 'node:fs';
import path from 'node:path';

const esp = "C:/Juegos/CHIM/MO2/mods/Nether's Follower Framework/nwsFollowerFramework.esp";
const out = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff/esp-source.json';
const b = fs.readFileSync(esp);
const u32 = (o) => b.readUInt32LE(o);
const u16 = (o) => b.readUInt16LE(o);

const targets = new Set(['MESG', 'MGEF', 'SPEL', 'BOOK', 'CONT', 'ARMO', 'PERK', 'DIAL']);
const records = [];

function z(d) {
  return d.toString('latin1').replace(/\0.*$/, '');
}

function walk(start, end) {
  let o = start;
  while (o < end) {
    const t = b.toString('latin1', o, o + 4);
    if (t === 'GRUP') {
      const sz = u32(o + 4);
      walk(o + 24, o + sz);
      o += sz;
      continue;
    }
    const sz = u32(o + 4);
    const formId = u32(o + 12);
    const recEnd = o + 24 + sz;
    if (targets.has(t)) {
      let s = o + 24;
      let editorId = null;
      let full = null;
      let desc = null;
      const itxt = [];
      while (s < recEnd) {
        const st = b.toString('latin1', s, s + 4);
        const ss = u16(s + 4);
        const d = b.slice(s + 6, s + 6 + ss);
        if (st === 'EDID' && editorId === null) editorId = z(d);
        if (st === 'FULL' && full === null) full = z(d);
        if (st === 'DESC' && desc === null) desc = z(d);
        if (st === 'ITXT') itxt.push(z(d));
        s += 6 + ss;
      }
      const rec = { sig: t, formId: formId.toString(16).toUpperCase().padStart(8, '0'), editorId, full, desc };
      if (itxt.length) rec.itxt = itxt;
      if (!(t === 'DIAL' && full && full.startsWith('$'))) {
        records.push(rec);
      }
    }
    o = recEnd;
  }
}

walk(24 + u32(4), b.length);

const summary = {};
for (const r of records) summary[r.sig] = (summary[r.sig] || 0) + 1;
fs.writeFileSync(out, JSON.stringify({ summary, records }, null, 2), 'utf8');
console.log('records', records.length, summary);
for (const r of records.filter((x) => x.sig === 'MESG' || x.sig === 'DIAL').slice(0, 30)) {
  console.log(r.sig, r.formId, r.editorId, JSON.stringify(r.full), JSON.stringify(r.desc || '').slice(0, 80), r.itxt || '');
}
