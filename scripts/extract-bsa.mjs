import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const bsaPath = arg('--bsa');
const outDir = arg('--out');
const only = arg('--only');
if (!bsaPath || !outDir) {
  console.error('usage: node extract-bsa.mjs --bsa <archive.bsa> --out <dir> [--only name.txt]');
  process.exit(2);
}

const b = fs.readFileSync(bsaPath);
const version = b.readUInt32LE(4);
if (b.toString('latin1', 0, 4) !== 'BSA\0' || version !== 105) {
  throw new Error(`unsupported archive: ${bsaPath} (version ${version})`);
}
const folderCount = b.readUInt32LE(16);
const fileCount = b.readUInt32LE(20);
const counts = [];
for (let i = 0; i < folderCount; i++) counts.push(b.readUInt32LE(36 + 24 * i + 8));

let p = 36 + 24 * folderCount;
const files = [];
for (let i = 0; i < folderCount; i++) {
  const len = b.readUInt8(p);
  const folder = b.toString('latin1', p + 1, p + len - 1);
  p += 1 + len;
  for (let j = 0; j < counts[i]; j++) {
    const size = b.readUInt32LE(p + 8);
    const offset = b.readUInt32LE(p + 12);
    files.push({ folder, size, offset });
    p += 16;
  }
}
let np = p;
for (const file of files) {
  const end = b.indexOf(0, np);
  file.name = b.toString('latin1', np, end);
  np = end + 1;
}

// LZ4 frame decoder (v105 archives compress with LZ4, not zlib).
function lz4Block(src) {
  const dst = Buffer.alloc(4 * 1024 * 1024);
  let dp = 0;
  let ip = 0;
  while (ip < src.length) {
    const token = src[ip++];
    let literal = token >> 4;
    if (literal === 15) {
      let v;
      do { v = src[ip++]; literal += v; } while (v === 255);
    }
    src.copy(dst, dp, ip, ip + literal);
    ip += literal;
    dp += literal;
    if (ip >= src.length) break;
    const offset = src[ip] | (src[ip + 1] << 8);
    ip += 2;
    let length = token & 15;
    if (length === 15) {
      let v;
      do { v = src[ip++]; length += v; } while (v === 255);
    }
    length += 4;
    for (let k = 0; k < length; k++) {
      dst[dp] = dst[dp - offset];
      dp++;
    }
  }
  return dst.slice(0, dp);
}

function readFile(file) {
  let q = file.offset;
  const originalSize = b.readUInt32LE(q);
  q += 4;
  const magic = b.readUInt32LE(q);
  q += 4;
  if (magic !== 0x184d2204) throw new Error(`${file.name}: not an LZ4 frame (0x${magic.toString(16)})`);
  const flg = b[q++];
  b[q++]; // BD
  if (flg & 0x08) q += 8; // content size
  if (flg & 0x01) q += 4; // dictionary id
  q++; // header checksum
  const chunks = [];
  for (;;) {
    const size = b.readUInt32LE(q);
    q += 4;
    if (size === 0) break;
    const uncompressed = !!(size & 0x80000000);
    const length = size & 0x7fffffff;
    const block = b.slice(q, q + length);
    q += length;
    if (flg & 0x10) q += 4; // block checksum
    chunks.push(uncompressed ? block : lz4Block(block));
  }
  const data = Buffer.concat(chunks);
  if (data.length !== originalSize) throw new Error(`${file.name}: expected ${originalSize}, got ${data.length}`);
  return data;
}

fs.mkdirSync(outDir, { recursive: true });
let written = 0;
for (const file of files) {
  if (only && file.name.toLowerCase() !== only.toLowerCase()) continue;
  const rel = path.join(file.folder, file.name).replace(/\\/g, path.sep);
  const target = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, readFile(file));
  console.log(`${file.folder}\\${file.name} -> ${target}`);
  written++;
}
console.log({ written, files: fileCount });
