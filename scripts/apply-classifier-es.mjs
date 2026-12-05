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

const file = path.join(source, 'plugin/src/Classifier.cpp');
let text = fs.readFileSync(file, 'utf8');
if (text.includes('kSpanishToEnglish')) {
  console.log('classifier already patched');
  process.exit(0);
}

const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const entries = Object.entries(map)
  .filter(([k, v]) => /^[a-z0-9]+$/.test(k) && /^[a-z0-9]+$/.test(v))
  .map(([k, v]) => `        {"${k}", "${v}"},`)
  .join('\n');

const helper = `
    // Spanish food tokens -> the English words the classifier already knows.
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
            out.push_back(static_cast<char>(c));
            ++i;
        }
        return out;
    }

    const std::unordered_map<std::string, std::string> kSpanishToEnglish = {
${entries}
    };

`;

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
text = text.replace(wordsRe, 'auto   words = Words(FoldSpanish(a_in.name));\n        for (auto& w : words) {\n            if (const auto it = kSpanishToEnglish.find(w); it != kSpanishToEnglish.end()) {\n                w = it->second;\n            }\n        }');
fs.writeFileSync(file, text, 'utf8');
console.log(`classifier patched with ${Object.keys(map).length} token(s)`);
