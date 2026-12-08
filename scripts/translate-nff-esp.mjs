import fs from 'node:fs';

const root = 'C:/Juegos/CHIM/tools/chim-translations/translations/nff';
const source = JSON.parse(fs.readFileSync(`${root}/esp-source.json`, 'utf8'));
const outJson = `${root}/esp-es.json`;
const endpoint = 'http://127.0.0.1:8090/v2/translate';

const manual = {
  'Wait/Follow': 'Esperar/Seguir',
  'Behind Me': 'Detrás de mí',
  'Sandbox Toggle': 'Alternar deambular',
  Distance: 'Distancia',
  Summon: 'Invocar',
  Dismiss: 'Despedir',
  '[Exit]': '[Salir]',
  Trade: 'Comerciar',
  'Set Gear': 'Configurar equipo',
  'Sell Items': 'Vender objetos',
  Teach: 'Enseñar',
  '[All]': '[Todos]',
  Close: 'Cerca',
  Medium: 'Medio',
  Far: 'Lejos',
  Following: 'Siguiendo',
  Combat: 'Combate',
  '(Main)': '(Principal)',
  Wait: 'Esperar',
  Follow: 'Seguir',
  'Behind Me (All)': 'Detrás de mí (todos)',
  'Left Hand': 'Mano izquierda',
  'Right Hand': 'Mano derecha',
  '[Main]': '[Principal]',
  '[Back]': '[Volver]',
  '[Cancel]': '[Cancelar]',
  Yes: 'Sí',
  No: 'No',
  Ok: 'Vale',
  Standard: 'Estándar',
  'Expendable Recruit': 'Recluta desechable',
  Imported: 'Importado',
  '(Cancel)': '(Cancelar)',
  'Command All Followers': 'Comandar a todos los seguidores',
  'Command <Alias=followerSpeaker>': 'Comandar a <Alias=followerSpeaker>',
  'Choose Range:': 'Elegir alcance:',
  'Choose Distance:': 'Elegir distancia:',
  'Wait or Follow': 'Esperar o seguir',
  'Spell in Hand:': 'Hechizo en la mano:',
  'Temporary Equipment Box': 'Caja de equipo temporal',
  "Player's Chest": 'Cofre del jugador',
  'Follower Outfit': 'Conjunto del seguidor',
  'Adventuring Gear': 'Equipo de aventura',
  'Clothing Satchel': 'Bolsa de ropa',
  'Extra Storage': 'Almacenamiento extra',
  'Viewable Storage': 'Almacenamiento visible',
  'Serana Hood (Crafted)': 'Capucha de Serana (fabricada)',
  Naked: 'Desnudo',
  'Hidden Helmet': 'Yelmo oculto',
  'Silver Ring': 'Anillo de plata',
  "Spell Tome: Nether's Candlelight": 'Tomo de hechizo: Luz de vela de Nether',
};

const bookText =
  "<font face'$HandwrittenFont'><font size='40'><p align='center'>\n" +
  'Luz de vela\n\n' +
  "<font size='40'>Una vez lanzada, la luz de un mago te seguirá e iluminará la zona cercana. " +
  'Puedes ajustar el estilo de la luz en el MCM.';

const protectTerms = ['Nether', 'NFF', 'Skyrim', 'SkyUI', 'SKSE', 'Serana'];

function protect(text) {
  const saved = [];
  let s = text;
  s = s.replace(/<[^<>]+>/g, (m) => {
    saved.push(m);
    return `ZZT${saved.length - 1}ZZ`;
  });
  s = s.replace(/\\r\\n|\\n/g, (m) => {
    saved.push(m);
    return `ZZN${saved.length - 1}ZZ`;
  });
  s = s.replace(/%(?:%|[-+ 0#]*\d*(?:\.\d+)?[diuoxXfFeEgGaAcCsSp])/g, (m) => {
    saved.push(m);
    return `ZZF${saved.length - 1}ZZ`;
  });
  s = s.replace(/\{\}/g, () => {
    saved.push('{}');
    return `ZZB${saved.length - 1}ZZ`;
  });
  for (const term of protectTerms) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    s = s.replace(re, () => {
      saved.push(term);
      return `ZZG${saved.length - 1}ZZ`;
    });
  }
  return { s, saved };
}

function restore(text, saved) {
  return text.replace(/ZZ([TNFBG])(\d+)ZZ/g, (m, kind, n) => saved[Number(n)] ?? m);
}

async function translateBatch(batch) {
  const prepared = batch.map((x) => protect(x.text));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: prepared.map((x) => x.s),
          source_lang: 'EN',
          target_lang: 'ES',
          context:
            'The Elder Scrolls V: Skyrim, Nether\'s Follower Framework mod. In-game messages, ' +
            'menu buttons, item and spell names. Natural Spanish from Spain, concise. ' +
            'Follower = seguidor; Framework = sistema (not the mod name); Outfit = conjunto; ' +
            'Gear = equipo; Sandbox = deambular. Keep <Alias=...>, <Global=...>, HTML tags, \\r\\n and \\n.',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const data = await res.json();
      return data.translations.map((t, i) => restore(t.text, prepared[i].saved));
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

const units = [];
for (let ri = 0; ri < source.records.length; ri++) {
  const r = source.records[ri];
  if (r.sig === 'MESG') {
    if (r.desc && r.desc.trim() !== '') units.push({ ri, field: 'Description', text: r.desc });
    (r.itxt || []).forEach((text, i) => {
      if (text && text.trim() !== '') units.push({ ri, field: `MenuButtons[${i}].Text`, text });
    });
  } else if (r.sig === 'BOOK') {
    if (r.full) units.push({ ri, field: 'Name', text: r.full });
    if (r.desc && r.desc.trim() !== '') units.push({ ri, field: 'BookText', text: r.desc, es: bookText });
  } else if (r.sig === 'DIAL') {
    if (r.full && r.full.trim() !== '' && !r.full.startsWith('$')) units.push({ ri, field: 'Name', text: r.full });
  } else {
    if (r.full && r.full.trim() !== '') units.push({ ri, field: 'Name', text: r.full });
    if (r.desc && r.desc.trim() !== '') units.push({ ri, field: 'Description', text: r.desc });
  }
}

console.log('units', units.length);

const batchSize = 40;
for (let i = 0; i < units.length; i += batchSize) {
  const batch = units.slice(i, i + batchSize);
  const todo = batch.filter((u) => !manual[u.text] && u.field !== 'BookText');
  if (todo.length) {
    const translated = await translateBatch(todo);
    for (let k = 0; k < todo.length; k++) todo[k].es = translated[k];
  }
  for (const u of batch) {
    if (u.es) continue;
    if (manual[u.text]) u.es = manual[u.text];
    else if (u.field === 'BookText') u.es = bookText;
  }
  console.log(`translated ${Math.min(i + batchSize, units.length)}/${units.length}`);
}

const result = units.map((u) => ({
  formId: source.records[u.ri].formId,
  sig: source.records[u.ri].sig,
  editorId: source.records[u.ri].editorId,
  field: u.field,
  en: u.text,
  es: u.es,
}));

fs.writeFileSync(outJson, JSON.stringify(result, null, 2), 'utf8');
console.log('wrote', outJson);
for (const u of result) console.log(`${u.sig} ${u.formId} ${u.editorId} ${u.field}\n  EN ${u.en}\n  ES ${u.es}`);
