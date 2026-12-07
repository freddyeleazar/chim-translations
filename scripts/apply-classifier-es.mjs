import fs from 'node:fs';
import path from 'node:path';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const source = arg('--source');
const mapFile = arg('--map');
if (!source || !mapFile) {
  console.error('usage: node apply-classifier-es.mjs --source <dir> --map <json>');
  process.exit(2);
}

const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const entries = Object.entries(map)
  .filter(([k, v]) => /^[a-z0-9]+$/.test(k) && /^[a-z0-9]+$/.test(v))
  .map(([k, v]) => `        {"${k}", "${v}"},`)
  .join('\n');

const helper = `
    // Spanish food tokens -> the English words the classifier already knows.
    // Two encodings reach us: the game's localised strings are UTF-8, our translated plugin's are CP1252,
    // so both forms of every accented letter are folded to plain ASCII.
    std::string FoldSpanish(std::string_view a_text)
    {
        std::string out;
        for (std::size_t i = 0; i < a_text.size();) {
            const unsigned char c = static_cast<unsigned char>(a_text[i]);
            if (c == 0xC3 && i + 1 < a_text.size()) {
                const unsigned char d = static_cast<unsigned char>(a_text[i + 1]);
                char r = 0;
                switch (d) {
                case 0xA1: case 0xA0: case 0xA2: case 0xA3: case 0xA4: case 0xA5: r = 'a'; break;
                case 0xA9: case 0xA8: case 0xAA: case 0xAB: r = 'e'; break;
                case 0xAD: case 0xAC: case 0xAE: case 0xAF: r = 'i'; break;
                case 0xB3: case 0xB2: case 0xB4: case 0xB5: case 0xB6: r = 'o'; break;
                case 0xBA: case 0xB9: case 0xBB: case 0xBC: r = 'u'; break;
                case 0xB1: r = 'n'; break;
                case 0x81: case 0x80: case 0x82: case 0x83: case 0x84: case 0x85: r = 'A'; break;
                case 0x89: case 0x88: case 0x8A: case 0x8B: r = 'E'; break;
                case 0x8D: case 0x8C: case 0x8E: case 0x8F: r = 'I'; break;
                case 0x93: case 0x92: case 0x94: case 0x95: case 0x96: r = 'O'; break;
                case 0x9A: case 0x99: case 0x9B: case 0x9C: r = 'U'; break;
                case 0x91: r = 'N'; break;
                default: break;
                }
                if (r) { out.push_back(r); i += 2; continue; }
            }
            char r = 0;
            switch (c) {
            case 0xE0: case 0xE1: case 0xE2: case 0xE3: case 0xE4: case 0xE5: case 0xE6: r = 'a'; break;
            case 0xC0: case 0xC1: case 0xC2: case 0xC3: case 0xC4: case 0xC5: case 0xC6: r = 'A'; break;
            case 0xE8: case 0xE9: case 0xEA: case 0xEB: r = 'e'; break;
            case 0xC8: case 0xC9: case 0xCA: case 0xCB: r = 'E'; break;
            case 0xEC: case 0xED: case 0xEE: case 0xEF: r = 'i'; break;
            case 0xCC: case 0xCD: case 0xCE: case 0xCF: r = 'I'; break;
            case 0xF2: case 0xF3: case 0xF4: case 0xF5: case 0xF6: r = 'o'; break;
            case 0xD2: case 0xD3: case 0xD4: case 0xD5: case 0xD6: r = 'O'; break;
            case 0xF9: case 0xFA: case 0xFB: case 0xFC: r = 'u'; break;
            case 0xD9: case 0xDA: case 0xDB: case 0xDC: r = 'U'; break;
            case 0xF1: r = 'n'; break;
            case 0xD1: r = 'N'; break;
            case 0xE7: r = 'c'; break;
            case 0xC7: r = 'C'; break;
            default: break;
            }
            if (r) { out.push_back(r); ++i; continue; }
            out.push_back(static_cast<char>(c));
            ++i;
        }
        return out;
    }

    const std::unordered_map<std::string, std::string> kSpanishToEnglish = {
${entries}
    };

    std::vector<std::string> WordsEs(std::string_view a_text)
    {
        auto words = Words(FoldSpanish(a_text));
        for (auto& w : words) {
            if (const auto it = kSpanishToEnglish.find(w); it != kSpanishToEnglish.end()) {
                w = it->second;
            }
        }
        return words;
    }
`;

// --- Classifier.cpp ---------------------------------------------------------------------------------------------------
const classifier = path.join(source, 'plugin/src/Classifier.cpp');
let text = fs.readFileSync(classifier, 'utf8');
if (text.includes('kSpanishToEnglish')) {
  console.log('classifier already patched');
} else {
  if (!text.includes('#include <unordered_map>')) {
    text = text.replace('#include "PCH.h"', '#include "PCH.h"\n#include <unordered_map>');
  }
  const classifyRe = /\bResult\s+Classify\s*\(const Input&\s*a_in\)/;
  const wordsRe = /\bauto\s+words\s*=\s*Words\(a_in\.name\);/;
  if (!classifyRe.test(text) || !wordsRe.test(text)) {
    console.error('Classifier.cpp: expected patterns not found');
    process.exit(1);
  }
  text = text.replace(classifyRe, (m) => helper + m);
  text = text.replace(wordsRe, 'auto   words = WordsEs(a_in.name);');
  fs.writeFileSync(classifier, text, 'utf8');
  console.log(`classifier patched with ${Object.keys(map).length} token(s)`);
}

// --- Classifier.h: declare the folding entry point --------------------------------------------------------------------
const header = path.join(source, 'plugin/src/Classifier.h');
let h = fs.readFileSync(header, 'utf8');
if (!h.includes('WordsEs')) {
  const anchor = '\tstd::vector<std::string> Words(std::string_view a_text);';
  if (!h.includes(anchor)) {
    console.error('Classifier.h: Words declaration not found');
    process.exit(1);
  }
  h = h.replace(
    anchor,
    `${anchor}\n\t// the same tokens, with Spanish words folded to the English ones the food lists know (both encodings)\n\tstd::vector<std::string> WordsEs(std::string_view a_text);`,
  );
  fs.writeFileSync(header, h, 'utf8');
  console.log('classifier.h patched');
}

// --- FoodAuto.cpp: the drink fallback reads names too, so it must fold them as well -----------------------------------
const foodAuto = path.join(source, 'plugin/src/FoodAuto.cpp');
if (fs.existsSync(foodAuto)) {
  let f = fs.readFileSync(foodAuto, 'utf8');
  if (f.includes('gclass::WordsEs(')) {
    console.log('FoodAuto.cpp already patched');
  } else {
    if (!f.includes('const auto words = gclass::Words(a_item->GetName());')) {
      console.error('FoodAuto.cpp: Drink() name read not found');
      process.exit(1);
    }
    f = f.replace('const auto words = gclass::Words(a_item->GetName());', 'const auto words = gclass::WordsEs(a_item->GetName());');
    fs.writeFileSync(foodAuto, f, 'utf8');
    console.log('FoodAuto.cpp patched');
  }
}
