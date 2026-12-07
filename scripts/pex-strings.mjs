import fs from 'node:fs';

const i = process.argv.indexOf('--pex');
const file = i >= 0 ? process.argv[i + 1] : null;
if (!file) {
  console.error('usage: node pex-strings.mjs --pex <file.pex> [--long]');
  process.exit(2);
}

const buffer = fs.readFileSync(file);
if (buffer.readUInt32BE(0) !== 0xFA57C0DE) {
  console.error('not a PEX file');
  process.exit(1);
}
let o = 16;
const header = [];
for (let k = 0; k < 3; k++) {
  const len = buffer.readUInt16BE(o);
  header.push(buffer.slice(o + 2, o + 2 + len).toString('latin1'));
  o += 2 + len;
}
const count = buffer.readUInt16BE(o);
o += 2;
const strings = [];
for (let k = 0; k < count; k++) {
  const len = buffer.readUInt16BE(o);
  strings.push(buffer.slice(o + 2, o + 2 + len).toString('latin1'));
  o += 2 + len;
}

const long = process.argv.includes('--long');
const TEXT = /^[A-Z][^<>{};=]{3,}$/;
console.log(JSON.stringify({ file, source: header[0], version: `${buffer[4]}.${buffer[5]}`, strings: count }));
for (let k = 0; k < strings.length; k++) {
  const value = strings[k];
  if (!long && !(TEXT.test(value) && /\s/.test(value))) continue;
  console.log(`${String(k).padStart(4)}  ${JSON.stringify(value)}`);
}
