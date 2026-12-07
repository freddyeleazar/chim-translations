import fs from 'node:fs';
import path from 'node:path';

const file = 'C:/Juegos/CHIM/tools/chim-translations/translations/lastseed/esp-es.json';
const source = 'C:/Juegos/CHIM/tools/chim-translations/_src/lastseed-full/src/esp/LastSeed';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));

function setName(id, name) {
  map[id] = map[id] ?? {};
  map[id].name = name;
}
function setDesc(id, description) {
  map[id] = map[id] ?? {};
  map[id].description = description;
}

// --- Alcohol: the translator collapsed "Tipsy" into "Drunk".
setName('_Seed_DrunkEffect1', 'Alcohol: Relajado');
setName('_Seed_DrunkEffect2', 'Alcohol: Achispado');
setName('_Seed_DrunkEffect3', 'Alcohol: Borracho');
setName('_Seed_DrunkEffect3_Desc', 'Alcohol: Borracho');
setName('_Seed_DrunkEffect3_DescBrawler', 'Alcohol: Borracho');
setName('_Seed_DrunkEffect4', 'Alcohol: Muy borracho');
setName('_Seed_DrunkEffect4_Desc', 'Alcohol: Muy borracho');
setName('_Seed_DrunkEffect4_DescBrawler', 'Alcohol: Muy borracho');
setName('_Seed_DrunkEffect5', 'Alcohol: Resaca');
setName('_Seed_DrunkEffectIsHungover', 'Alcohol: Resaca');
setName('_Seed_DrunkSpell1', 'Relajado');
setName('_Seed_DrunkSpell2', 'Achispado');
setName('_Seed_DrunkSpell3', 'Borracho');
setName('_Seed_DrunkSpell4', 'Muy borracho');
setName('_Seed_DrunkSpellHungOver', 'Resaca');
setName('_Seed_SkoomaSpell1', 'Colocón');
setName('_Seed_SkoomaSpell4', 'Delirante');
setName('_Seed_StumbleSpellEffect', 'Tropezar');

// Skill effects use the Spanish skill names.
const skills = {
  Alchemy: 'Alquimia',
  Alteration: 'Alteración',
  Archery: 'Tiro con arco',
  Block: 'Bloqueo',
  Conjuration: 'Conjuración',
  Destruction: 'Destrucción',
  Enchanting: 'Encantamiento',
  HeavyArmour: 'Armadura pesada',
  Illusion: 'Ilusión',
  LightArmour: 'Armadura ligera',
  Lockpick: 'Apertura de cerraduras',
  OneHanded: 'Una mano',
  Pickpocket: 'Carterismo',
  Restoration: 'Restauración',
  Smithing: 'Herrería',
  Sneak: 'Sigilo',
  TwoHanded: 'A dos manos',
};
for (const [en, es] of Object.entries(skills)) setName(`_Seed_DrunkEffect${en}`, `Alcohol: ${es}`);
setName('_Seed_DrunkEffectDamageResist', 'Alcohol: Resistencia al daño');
setName('_Seed_DrunkEffectUnarmedDamage', 'Alcohol: Peleón borracho');

// --- Food classification descriptors and other effects still shown in English.
setName('_Seed_FoodDesc_Alcohol_Weak', 'Alcohol débil');
setName('_Seed_FoodDesc_Alcohol_Moderate', 'Alcohol moderado');
setName('_Seed_FoodDesc_Alcohol_Strong', 'Alcohol fuerte');
setName('_Seed_FoodDesc_Spoil2', 'Se estropea rápido');
setName('_Seed_FoodDesc_Spoil3', 'Se estropea despacio');
setName('_Seed_FoodDesc_SpoilNon', 'No perecedero');
setName('_Seed_FoodDesc_IncreasesThirst', 'Aumenta la sed');
setName('_Seed_FoodDesc_Saltwater', 'Agua salada');
setName('_Seed_FoodDesc_Snow', 'Nieve');
setName('_Seed_StrongBackEffect', 'Espalda fuerte');
setName('_Seed_StrongBackSpell', 'Espalda fuerte');
setName('_Seed_PN_Provisioning_1_StrongBack', 'Espalda fuerte');
setName('_Seed_CannibalFeed', 'Alimentación caníbal');
setName('_Seed_OpenProvisionsEffect', 'Abrir provisiones');

// --- Config menus: machine-translated headings and typos.
const menuFixes = {
  _Seed_ConfigMenuNeeds2: 'NECESIDADES (2/3)',
  _Seed_ConfigMenuNeeds3: 'NECESIDADES (3/3)',
  _Seed_ConfigMenuNeedsOLD: 'NECESIDADES',
  _Seed_ConfigMenuNeeds_Movement: 'LAS NECESIDADES AFECTAN AL MOVIMIENTO',
  _Seed_ConfigMenuEffects_AnimationsFollowers: 'ANIMACIONES DE LOS SEGUIDORES',
  _Seed_ConfigMenuHelp_VampireMonitoring: 'MONITOR DE ALIMENTACIÓN DE VAMPIRO',
  _Seed_ConfigMenuAlcoholDisease_Tripping: 'ALCOHOL Y ADICCIÓN: TROPEZONES',
};
for (const [id, text] of Object.entries(menuFixes)) setDesc(id, text);

if (map._Seed_ConfigMenuAlcoholDisease?.buttons) {
  map._Seed_ConfigMenuAlcoholDisease.buttons = ['Menú principal', 'Habilitar el alcohol', 'Tropezones por alcohol', 'Desmayo aleatorio', 'Más'];
}
setDesc(
  '_Seed_ConfigMenuAlcoholDisease_Potions',
  'POCIONES CURATIVAS\nGenérico (solo por diversión): Las pociones curativas curan todas las enfermedades.\nEspecífico (reto inmersivo): Las pociones curativas aumentan tu resistencia a las enfermedades, y cada enfermedad tiene su propia poción curativa.\nSin cura (Supervivencia extrema): Las pociones curativas aumentan tu resistencia a las enfermedades, pero no puedes curarlas por completo con pociones.',
);

// --- Dragonborn disease spells reused by Last Seed.
setName('DLC2DiseaseDroops', 'Decaimiento');
setName('DLC2TrapDiseaseDroops', 'Decaimiento');
setName('DLC2DiseaseBlackHeartBlight', 'Plaga de corazón negro');
setName('DLC2TrapDiseaseBlackHeartBlight', 'Plaga de corazón negro');
setName('_Seed_DLC2DiseaseDroops1', 'Decaimiento leve');
setName('_Seed_DLC2DiseaseDroops4', 'Decaimiento incapacitante');
setName('_Seed_DLC2DiseaseDroops5', 'Decaimiento mortal');
// "pozoones" typo in the potions page.
for (const id of ['_Seed_ConfigMenuAlcoholDisease_Potions']) {
  const entry = map[id];
  if (entry?.description) {
    entry.description = entry.description
      .replace(/pozoones/gi, 'pociones')
      .replace(/pozoón/gi, 'poción')
      .replace(/pozoãn/gi, 'poción');
  }
}

// --- Notes: same start-of-letter fixes as in Frostfall.
for (const id of Object.keys(map)) {
  const entry = map[id];
  if (!entry?.bookText) continue;
  entry.bookText = entry.bookText
    .replace(/<font face="\$HandwrittenFont">I (?=\p{Ll})/u, '<font face="$HandwrittenFont">')
    .replace(/<font face="\$HandwrittenFont">Traveler,/i, '<font face="$HandwrittenFont">Viajero,')
    .replace(/(<font face="\$HandwrittenFont">)(\p{Ll})/u, (m, tag, letter) => tag + letter.toUpperCase())
    .replace(/Te encontró (?=\p{Ll})/u, 'Te encontré ')
    .replace('En cuanto lleguemos allí, te dejaremos allí.', 'En cuanto lleguemos, te dejaremos en la posada local.');
}

// --- Food and drink item names.
const foodNames = {
  FoodBread01A: 'Hogaza de pan',
  FoodHoney: 'Miel',
  _Seed_PreservedApple: 'Conserva de manzana',
  _Seed_Spoiled_FishCooked: 'Pescado pasado',
  _Seed_Spoiled_FishRaw: 'Pescado crudo pasado',
  _Seed_Spoiled_SeafoodCooked: 'Marisco pasado',
  _Seed_Spoiled_SeafoodRaw: 'Marisco crudo pasado',
  _Seed_Spoiled_Treat: 'Golosina mohosa',
  _Seed_Spoiled_Vegetable: 'Verdura vieja',
  _Seed_SaltwaterToken: 'Montón de sal',
  _Seed_SaltwaterTokenBottle: 'Montón de sal',
  _Seed_WellBucket_MiscItem: 'Cubo de pozo',
  _Seed_DrinkSkoomaStrong: 'Skooma',
  _Seed_DrinkSkoomaWeak: 'Skooma',
};
for (const [id, name] of Object.entries(foodNames)) if (map[id]) setName(id, name);

for (const id of Object.keys(map)) {
  const name = map[id]?.name;
  if (!name) continue;
  if (name === 'Skooma') setName(id, 'Skooma');
  else if (name === 'Redwater skooma') setName(id, 'Skooma de Redwater');
  else if (name === 'Double-Distilled skooma') setName(id, 'Skooma doblemente destilado');
  else if (name === "skooma de Kordir") setName(id, 'Skooma de Kordir');
}

// --- Disease cures: one consistent naming.
const diseases = {
  'Ash Woe Blight': 'Plaga de aflicción de ceniza',
  'Ash-Chancre': 'Chancro de ceniza',
  'Astral Vapors': 'Vapores astrales',
  Ataxia: 'Ataxia',
  'Black Heart Blight': 'Plaga de corazón negro',
  'Blood Lung': 'Pulmón de sangre',
  'Bone Break Fever': 'Fiebre de hueso roto',
  'Brain Rot': 'Podredumbre cerebral',
  'Brown Rot': 'Podredumbre parda',
  'Chanthrax Blight': 'Plaga de chanthrax',
  Chills: 'Escalofríos',
  Collywobbles: 'Retortijones',
  Dampworm: 'Gusano de humedad',
  Droops: 'Decaimiento',
  'Feeble Limb': 'Extremidad débil',
  Greenspore: 'Espora verde',
  Helljoint: 'Articulación infernal',
  Rattles: 'Traqueteo',
  'Red Rage': 'Rabia roja',
  Rockjoint: 'Articulaciones rígidas',
  Rotbone: 'Hueso podrido',
  'Rust Chancre': 'Chancro de óxido',
  'Scalon Sunburn': 'Quemadura solar de Scalon',
  'Serpiginous Dementia': 'Demencia serpiginosa',
  Shakes: 'Temblores',
  'Skooma Addiction': 'Adicción al skooma',
  'Skooma Withdrawal': 'Abstinencia de skooma',
  'Stomach Rot': 'Podredumbre estomacal',
  'Swamp Fever': 'Fiebre del pantano',
  Ticklebritch: 'Comezón',
  'Tunnel Cough': 'Tos de túnel',
  Witbane: 'Demencia lunar',
  Wither: 'Marchitez',
  'Witless Pox': 'Viruela de la insensatez',
  'Yellow Tick': 'Garrapata amarilla',
};

const ingestibles = path.join(source, 'Ingestibles');
for (const entry of fs.readdirSync(ingestibles).filter((f) => f.endsWith('.yaml'))) {
  const text = fs.readFileSync(path.join(ingestibles, entry), 'utf8');
  const id = /^EditorID:\s*(.+)$/m.exec(text)?.[1]?.trim();
  const english = /^Name:\s*\n\s+TargetLanguage:[^\n]*\n\s+Value:\s*(.+)$/m.exec(text)?.[1]?.trim().replace(/^'|'$/g, '');
  if (!id || !english) continue;
  const m = /^Potion of (Cure )?(.+)$/.exec(english);
  if (!m) continue;
  const disease = diseases[m[2]];
  if (!disease) continue;
  setName(id, m[1] ? `Poción de cura: ${disease}` : `Poción de ${disease}`);
}

// --- Disease cure effects.
for (const id of Object.keys(map)) {
  const name = map[id]?.name;
  const m = name ? /^Cure (.+)$/.exec(name) : null;
  if (m && diseases[m[1]]) setName(id, `Curar ${diseases[m[1]].toLowerCase()}`);
}

// --- Dialogue topics (the options the player picks at innkeepers and shrines).
setName('_Seed_InnMealTopic', 'Quisiera pedir una comida.');
setName('_Seed_InnRefillTopic', 'Quisiera que me rellenaran los odres y las botellas vacías.');
setName('_Seed_CureDiseaseTopic', 'Por favor, cúrame las enfermedades.');
setName('DialogueGenericVigilantsOfStendarrCureDiseaseTopic', 'Por favor, cúrame las enfermedades.');
setName('WEDL12GivePotion', 'Tengo una poción para curar enfermedades.');

// --- VMAD string properties of the translation handler (item suffixes, follower
// notifications, disease fragments). The game composes them at runtime.
map._Seed_TranslationHandlerQuest = map._Seed_TranslationHandlerQuest ?? {};
map._Seed_TranslationHandlerQuest.properties = {
  You: '',
  AteSome: ' ha comido ',
  DrankSome: ' ha bebido ',
  SomeWater: 'agua del odre',
  CurrentSelection: 'Selección actual: ',
  UnknownFoodstuff: 'Nuevo alimento descubierto: ',
  ProvisionsWeight: 'Peso de las provisiones: ',
  ProvisionsOverweight: 'No puedo llevar más provisiones ',
  FollowerFirst: 'Mi primer seguidor',
  FollowerSecond: 'Mi segundo seguidor',
  FollowerThird: 'Mi tercer seguidor',
  Party: 'Mis compañeros',
  Eating: ' busca algo que comer.',
  Drinking: ' busca algo que beber.',
  PartyEating: ' buscan algo que comer.',
  PartyDrinking: ' buscan algo que beber.',
  FollowerHungerMessage0: ' no tiene hambre.',
  FollowerHungerMessage1: ' se siente bien.',
  FollowerHungerMessage2: ' tiene hambre.',
  FollowerHungerMessage3: ' tiene mucha hambre.',
  FollowerHungerMessage4: ' tiene un hambre voraz.',
  FollowerHungerMessage5: ' ¡se muere de hambre!',
  FollowerThirstMessage0: ' ya no tiene sed.',
  FollowerThirstMessage1: ' se siente mejor.',
  FollowerThirstMessage2: ' tiene sed.',
  FollowerThirstMessage3: ' tiene mucha sed.',
  FollowerThirstMessage4: ' tiene la garganta seca.',
  FollowerThirstMessage5: ' ¡tiene la garganta muy seca!',
  PartyHungerMessage0: ' no tienen hambre.',
  PartyHungerMessage1: ' se sienten bien.',
  PartyHungerMessage2: ' tienen hambre.',
  PartyHungerMessage3: ' tienen mucha hambre.',
  PartyHungerMessage4: ' tienen un hambre voraz.',
  PartyHungerMessage5: ' ¡se mueren de hambre!',
  PartyThirstMessage0: ' ya no tienen sed.',
  PartyThirstMessage1: ' se sienten mejor.',
  PartyThirstMessage2: ' tienen sed.',
  PartyThirstMessage3: ' tienen mucha sed.',
  PartyThirstMessage4: ' tienen la garganta seca.',
  PartyThirstMessage5: ' ¡tienen la garganta muy seca!',
  foodLight: ' (Leve)',
  foodMedium: ' (Normal)',
  foodFilling: ' (Contundente)',
  foodHearty: ' (Abundante)',
  drinkWeak: ' (Suave)',
  drinkModerate: ' (Grado medio)',
  drinkStrong: ' (Fuerte)',
  DiseaseContracted: 'He contraído ',
  DiseaseCured: 'Ya no sufro de ',
  DiseaseProgressed: 'He desarrollado ',
  DiseaseLevel1: 'Leve ',
  DiseaseLevel2: 'Moderado ',
  DiseaseLevel3: 'Grave ',
  DiseaseLevel4: 'Incapacitante ',
  DiseaseLevel5: 'Mortal ',
  DiseaseAddiction: 'Abstinencia de skooma',
  DiseaseAshchancre: 'Chancro de ceniza',
  DiseaseAshWoeBlight: 'Plaga de aflicción de ceniza',
  DiseaseAstralVapors: 'Vapores astrales',
  DiseaseAtaxia: 'Ataxia',
  DiseaseBlackHeartBlight: 'Plaga de corazón negro',
  DiseaseBloodLung: 'Pulmón de sangre',
  DiseaseBoneBreakFever: 'Fiebre de hueso roto',
  DiseaseBrainRot: 'Podredumbre cerebral',
  DiseaseBrownRot: 'Podredumbre parda',
  DiseaseChanthraxBlight: 'Plaga de chanthrax',
  DiseaseChills: 'Escalofríos',
  DiseaseCollywobbles: 'Retortijones',
  DiseaseDampworm: 'Gusano de humedad',
  DiseaseDroops: 'Decaimiento',
  DiseaseFeebleLimb: 'Extremidad débil',
  DiseaseGreenspore: 'Espora verde',
  DiseaseHelljoint: 'Articulación infernal',
  DiseaseRattles: 'Traqueteo',
  DiseaseRedRage: 'Rabia roja',
  DiseaseRockjoint: 'Articulaciones rígidas',
  DiseaseRotbone: 'Hueso podrido',
  DiseaseRustChancre: 'Chancro de óxido',
  DiseaseSanguinareVampiris: 'Sanguinare Vampiris',
  DiseaseScalonSunburn: 'Quemadura solar de Scalon',
  DiseaseSerpiginousDementia: 'Demencia serpiginosa',
  DiseaseShakes: 'Temblores',
  DiseaseStomachRot: 'Podredumbre estomacal',
  DiseaseSwampFever: 'Fiebre del pantano',
  DiseaseTicklebritch: 'Comezón',
  DiseaseTunnelCough: 'Tos de túnel',
  DiseaseWitbane: 'Demencia lunar',
  DiseaseWither: 'Marchitez',
  DiseaseWitlessPox: 'Viruela de la insensatez',
  DiseaseYellowTick: 'Garrapata amarilla',
};

// --- Perk messages that kept an English tree name.
setDesc('_Seed_PerkAdvancement', 'Ha aumentado el progreso de la ventaja de Abastecimiento.');
setName('_Seed_PN_Provisioning_3_SkoomaFiend', 'Adicto al skooma');

// --- Provisioning skill page titles (EditorIDs do not always match the perk name).
for (const [id, title] of Object.entries({
  _Seed_Campfire_Skill_IronStomach: 'PELEÓN BORRACHO',
  _Seed_Campfire_Skill_Outdoorsman: 'AMANTE DE LA NATURALEZA',
})) {
  const entry = map[id];
  if (entry?.description) entry.description = entry.description.replace(/^[^\r\n]*/, title);
}

// --- Spell descriptions (the magic menu shows them; the sweep only took names).
const spellDescriptions = {
  DA11CannibalismAbility: 'La salud se regenera un <50>% más rápido durante <5> minutos.',
  _Seed_AutoDrink: 'Bebe una bebida de tus provisiones.',
  _Seed_AutoEat: 'Come alimentos de tus provisiones.',
  _Seed_CheckNeedsSpell: 'Muestra tu bienestar actual y el de tus seguidores.',
  _Seed_ConfigMenuDUPLICATE001: 'Examina alimentos y bebidas para conocer sus propiedades.',
  _Seed_DiseaseWitbane1: 'La magia se recupera un <mag>% más despacio.',
  _Seed_DiseaseWitbane2: 'La magia se recupera un <mag>% más despacio.',
  _Seed_DiseaseWitbane3: 'La magia se recupera un <mag>% más despacio.',
  _Seed_DiseaseWitbane4: 'La magia se recupera un <mag>% más despacio.',
  _Seed_DiseaseWitbane5: 'La magia ya no se recupera.',
  _Seed_DrinkFromStreamSpell: 'Llena todas las botellas o bebe directamente de una fuente de agua.',
  _Seed_ExamineFood: 'Examina alimentos y bebidas para conocer sus propiedades.',
  _Seed_Intensity: 'Causa <40> puntos de daño a la vitalidad. La velocidad, el daño y la defensa aumentan mucho durante <10> segundos. Ignora todos los efectos negativos del bienestar.',
  _Seed_IntensityPlayerSpell: 'Sacrifica tu vitalidad para aumentar mucho la velocidad, el daño y la defensa durante <10> segundos, e ignora todos los efectos negativos del bienestar.',
  _Seed_ProvisionsSpell: 'Accede a tus provisiones.',
};
for (const [id, description] of Object.entries(spellDescriptions)) setDesc(id, description);

// --- Skill name consistency in descriptions.
for (const entry of Object.values(map)) {
  if (entry.description) entry.description = entry.description.replace(/\bCarteo\b/g, 'Carterismo');
}

fs.writeFileSync(file, JSON.stringify(map, null, 2) + '\n', 'utf8');
console.log({ entries: Object.keys(map).length });
