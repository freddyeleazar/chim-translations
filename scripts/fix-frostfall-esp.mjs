import fs from 'node:fs';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/frostfall/esp-es.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

function setName(id, name) {
  if (!map[id]) return;
  map[id].name = name;
}
function setDesc(id, description) {
  if (!map[id]) return;
  map[id].description = description;
}

// --- Frostbite effects: fix leftovers from the first pass.
setName('_Frost_FrostbiteBodyEffect', 'Congelación (cuerpo)');
setName('_Frost_FrostbiteFeetEffect', 'Congelación (pies)');
setName('_Frost_FrostbiteHandsEffect', 'Congelación (manos)');
setName('_Frost_FrostbiteHeadEffect', 'Congelación (cabeza)');

// --- Warmth / wetness effect names still in English.
setName('_Frost_BeastEffect', 'Aumentar calor');
setName('_Frost_FrostResistBonusEffect', 'Aumentar calor');
setName('_Frost_TorchStateEffect', 'Aumentar calor');
setName('_Frost_VampireEffect', 'Aumentar calor');
setName('_Frost_CloakState_Spell_BoundGreater', 'Aumentar calor y cobertura');
setName('_Frost_CloakState_Spell_BoundLesser', 'Aumentar calor y cobertura');
setName('_Frost_ImmuneEffect', 'Inmunidad a la exposición');
setName('_Frost_LegacyConfig_Effect', 'Configuración de Frostfall');
setName('_Frost_WindbreakerEffect', 'Rompevientos');
setName('_Frost_WetStateEffect1', 'Húmedo');
setName('_Frost_WetStateEffect1NoShader', 'Húmedo');
setName('_Frost_WetStateEffect2', 'Mojado');
setName('_Frost_WetStateEffect2NoShader', 'Mojado');

// --- Spells and spell effects.
setName('_Frost_KindleSpell', 'Encender');
setName('_Frost_KindleEffect', 'Encender');
setName('_Frost_KindleEffectScroll', 'Encender');
setName('_Frost_SootheSpell1', 'Calmar');
setName('_Frost_SootheEffect1', 'Calmar');
setName('_Frost_SootheEffect2', 'Calmar');
setName('_Frost_SootheEffect3', 'Calmar');
setName('_Frost_SootheSpell2', 'Deleitarse');
setName('_Frost_SootheSpell3', 'Regocijarse');
setName('_Frost_VaporBlast', 'Estallido de vapor');
setName('_Frost_VaporBlastEffects', 'Estallido de vapor');
setName('_Frost_VaporBlastConditionCheck', 'Estallido de vapor');
setName('_Frost_VaporBlastConditionCheckScroll', 'Estallido de vapor');
setName('_Frost_VaporBlastDamp', 'Humedad por estallido de vapor');
setName('_Frost_VaporBlastWet', 'Mojado por estallido de vapor');
setName('_Frost_BeastSpell', 'Imperecedero');
setName('_Frost_ExposureArmorSpell_1', 'Piel de zorro');
setName('_Frost_ExposureArmorSpell_2', 'Piel de lobo');
setName('_Frost_ExposureArmorSpell_3', 'Piel de oso');

// --- Book titles.
setName('_Frost_SurvivorsGuide', 'Guía de supervivencia de Skyrim');
for (const id of Object.keys(map)) {
  const name = map[id]?.name;
  if (!name) continue;
  if (name === "Rider's Note") setName(id, 'Nota del jinete');
  else if (name === "Wanderer's Note") setName(id, 'Nota del vagabundo');
  else if (name === "Pilgrim's Note") setName(id, 'Nota del peregrino');
  else if (name === '(Hands)' || name.endsWith(' (Hands)')) setName(id, name.replace('(Hands)', '(manos)'));
  else if (name.endsWith(' (Jefe)')) setName(id, name.replace('(Jefe)', '(cabeza)'));
}

// --- Spell tomes and scrolls follow the spell names above.
const spellNames = {
  Bask: 'Deleitarse',
  Bearskin: 'Piel de oso',
  'Bound Cloak, Greater': 'Capa encantada, superior',
  'Bound Cloak, Lesser': 'Capa encantada, menor',
  'Conjure Shelter, Greater': 'Conjurar refugio, mayor',
  'Conjure Shelter, Lesser': 'Conjurar refugio, menor',
  Foxskin: 'Piel de zorro',
  Kindle: 'Encender',
  Revel: 'Regocijarse',
  Soothe: 'Calmar',
  'Transmute Wood': 'Transmutar madera',
  'Vapor Blast': 'Estallido de vapor',
  Wolfskin: 'Piel de lobo',
};

for (const id of Object.keys(map)) {
  const name = map[id]?.name;
  if (!name) continue;
  const tome = /^(?:Spell Tome|Tomo de hechizos?): (.+)$/.exec(name);
  if (tome && spellNames[tome[1]]) setName(id, `Tomo de hechizo: ${spellNames[tome[1]]}`);
  const scroll = /^(?:Scroll of|Pergamino de) (.+)$/.exec(name);
  if (scroll && spellNames[scroll[1]]) setName(id, `Pergamino de ${spellNames[scroll[1]].toLowerCase()}`);
}

// --- Ingestibles.
for (const id of Object.keys(map)) {
  if (!id.startsWith('_Frost_')) continue;
  const name = map[id]?.name;
  if (!name) continue;
  if (name === 'Strong Brew') setName(id, 'Brebaje fuerte');
  else if (name === 'Hearty Meal') setName(id, 'Comida abundante');
  else if (name === 'Snowberry Extract') setName(id, 'Extracto de baya de nieve');
  else if (name === 'Frostbite (Body)') setName(id, 'Congelación (cuerpo)');
  else if (name === 'Frostbite (Feet)') setName(id, 'Congelación (pies)');
  else if (name === 'Frostbite (Hands)') setName(id, 'Congelación (manos)');
  else if (name === 'Frostbite (Head)') setName(id, 'Congelación (cabeza)');
}

// --- Container / activator names shown in the crosshair.
setName('_Frost_ConjuredChest', 'Cofre conjurado');
setName('_Frost_BedRoll', 'Tu saco de dormir');
setName('_Frost_ConjuredBed', 'Tu cama conjurada');

// --- The Survivor's Guide: headings and mistranslations of the first pass.
const guide = map._Frost_SurvivorsGuide;
if (guide?.bookText) {
  guide.name = 'Guía de supervivencia de Skyrim';
  guide.bookText = guide.bookText
    .split('\n')
    .map((line) => {
      const text = line.trim();
      if (text === 'Falkreath a Lucero del Alba') return line.replace(text, 'De Falkreath a Lucero del Alba');
      if (text === 'Un Guía del superviviente a Skyrim') return line.replace(text, 'Una guía de supervivencia de Skyrim');
      if (text === 'Explorador, Pionero y Aventurero menor') return line.replace(text, 'Explorador, pionero y aventurero menor');
      if (text === 'Falkreath Retener') return line.replace(text, 'Falkreath');
      if (text === 'Carrera Blanca Esperar') return line.replace(text, 'Carrera Blanca');
      if (text === 'la Grieta') return line.replace(text, 'La Grieta');
      if (text === 'la Cuenca') return line.replace(text, 'La Cuenca');
      if (text === '<p align="center">MAGIC') return line.replace('MAGIC', 'MAGIA');
      return line.replace('de el Pálido', 'del Pálido');
    })
    .join('\n');
}

// --- Names the translator left in English or only half-translated.
for (const id of Object.keys(map)) {
  const entry = map[id];
  if (!entry?.name) continue;
  const fixes = [
    [/^Fortify Calor y Cobertura$/, 'Aumentar calor y cobertura'],
    [/^Fortify Calor$/, 'Aumentar calor'],
    [/^Fortify Warmth$/, 'Aumentar calor'],
    [/^Wet$/, 'Mojado'],
    [/^Undying$/, 'Imperecedero'],
    [/^Frost Ward$/, 'Guardia de escarcha'],
    [/^Damp$/, 'Húmedo'],
  ];
  for (const [re, es] of fixes) if (re.test(entry.name)) entry.name = es;
}

setName('_Frost_DrinkEffectPotion1', 'Brebaje fuerte');
setName('_Frost_DrinkEffectPotion2', 'Brebaje fuerte');
setName('_Frost_DrinkEffectPotion3', 'Brebaje fuerte');

// --- Letters: two lines kept the English pronoun/title at the start.
for (const id of Object.keys(map)) {
  const entry = map[id];
  if (!entry?.bookText) continue;
  entry.bookText = entry.bookText
    .replace(/<font face="\$HandwrittenFont">I (?=[a-záéíóúñ])/i, '<font face="$HandwrittenFont">')
    .replace(/<font face="\$HandwrittenFont">Traveler,/i, '<font face="$HandwrittenFont">Viajero,')
    .replace(/(<font face="\$HandwrittenFont">)([a-záéíóúñ])/, (m, tag, letter) => tag + letter.toUpperCase());
}

// --- Scrolls: one consistent name per spell.
const scrollFixes = {
  _Frost_ScrollBask: 'Pergamino de deleitarse',
  _Frost_ScrollBearskin: 'Pergamino de piel de oso',
  _Frost_ScrollBoundCloakGreater: 'Pergamino de capa encantada, superior',
  _Frost_ScrollBoundCloakLesser: 'Pergamino de capa encantada, menor',
  _Frost_ScrollConjureShelterGreater: 'Pergamino de conjurar refugio, mayor',
  _Frost_ScrollConjureShelterLesser: 'Pergamino de conjurar refugio, menor',
  _Frost_ScrollFoxskin: 'Pergamino de piel de zorro',
  _Frost_ScrollKindle: 'Pergamino de encender',
  _Frost_ScrollRevel: 'Pergamino de regocijarse',
  _Frost_ScrollSoothe: 'Pergamino de calmar',
  _Frost_ScrollVaporBlast: 'Pergamino de estallido de vapor',
  _Frost_ScrollWolfskin: 'Pergamino de piel de lobo',
};
for (const [id, name] of Object.entries(scrollFixes)) setName(id, name);
setName('_Frost_Help_Shelter', 'Fuego y refugio');

// --- Gender agreement and a few leftovers across descriptions and book text.
function polish(value) {
  return String(value)
    .replace(/\bel Cobertura\b/g, 'la Cobertura')
    .replace(/\bEl Cobertura\b/g, 'La Cobertura')
    .replace(/Equipo .Worn Hands./g, 'Equipo desgastado para las manos');
}
for (const entry of Object.values(map)) {
  if (entry.description) entry.description = polish(entry.description);
  if (entry.bookText) entry.bookText = polish(entry.bookText);
}
if (guide?.bookText) {
  guide.bookText = guide.bookText
    .replace(/conocidos como .Holds./, 'conocidos como «comarcas»')
    .replace(/conocidas como «comarcas»/, 'conocidos como «comarcas»')
    .replace(/Cada Hold\b/g, 'Cada comarca');
}
if (map._Frost_RescueLetterSpouse?.bookText) {
  map._Frost_RescueLetterSpouse.bookText = map._Frost_RescueLetterSpouse.bookText.replace(
    /Te encontró tirado/,
    'Te encontré tirado',
  );
}
if (map._Frost_FirstStartup_1?.description) {
  map._Frost_FirstStartup_1.description = map._Frost_FirstStartup_1.description.replace(
    'el Guía del superviviente a Skyrim',
    'la Guía de supervivencia de Skyrim',
  );
}

// --- VMAD strings of FrostfallStrings (Weathersense, labels, equipment descriptors).
map.FrostfallStrings = map.FrostfallStrings ?? {};
map.FrostfallStrings.properties = {
  ExposurePrompt: 'Exposición: ',
  WetnessPrompt: 'Humedad: ',
  LevelOblivion: 'Este plano de Oblivion es cálido.',
  LevelIndoors: 'No puedes sentir el tiempo del exterior.',
  Level10: 'El sol es radiante.',
  Level9: 'El aire es cálido.',
  Level8: 'El aire es agradable.',
  Level7: 'El aire es templado.',
  Level6: 'El aire es fresco.',
  Level5: 'El aire es frío.',
  Level4: 'El aire es muy frío.',
  Level3: 'El aire es cortante.',
  Level2: 'El aire cala hasta los huesos.',
  Level1: 'El aire es gélido y mortífero.',
  ArmorBanditCuirass1Name: 'Armadura de piel (sin camisa)',
  ArmorBanditCuirass2Name: 'Armadura de piel (sin camisa, con chal)',
  ArmorBanditCuirass3Name: 'Armadura de piel (sin mangas)',
  warmth: 'Calor:',
  coverage: 'Cobertura:',
  TotalWarmth: 'Calor total:',
  TotalCoverage: 'Cobertura total:',
  FrostfallBodyExtraPartDesc: ' (equipo corporal)',
  FrostfallHeadExtraPartDesc: ' (equipo de cabeza)',
  FrostfallHandsExtraPartDesc: ' (equipo de manos)',
  FrostfallFeetExtraPartDesc: ' (equipo de pies)',
  FrostfallCloakExtraPartDesc: ' (capa)',
  FrostfallAccessoryExtraPartDesc: ' (accesorio)',
  FrostfallBodyUnnamed: 'Equipo corporal',
  FrostfallHeadUnnamed: 'Equipo de cabeza',
  FrostfallHandsUnnamed: 'Equipo de manos',
  FrostfallFeetUnnamed: 'Equipo de pies',
  FrostfallCloakUnnamed: 'Una capa',
  FrostfallShieldUnnamed: 'Un escudo',
  FrostfallAccessoryUnnamed: 'Un accesorio',
  FrostfallNoProtectionUnnamed: 'Equipo oculto',
};

// --- A handful of descriptions that still had English terms.
setDesc('_Frost_KindleEffect', map._Frost_KindleEffect?.description ?? '');
setDesc('_Frost_VaporBlast', map._Frost_VaporBlast?.description ?? '');

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length });
