// main.ts — entry program for news-image-20261205.
// Copies the pre-rendered front page (repo/entry.png, rendered from
// poster.html during the build) to /output/entry.png, verifying it is a
// 1024x1024 PNG first. Pure file copy: no network, no clock, so two runs
// produce byte-identical output.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, 'entry.png');
const targetDir = '/output';
const target = join(targetDir, 'entry.png');

const png = readFileSync(source);
const signature = png.subarray(0, 8);
const expectedSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!signature.equals(expectedSig)) {
  throw new Error('entry.png is not a PNG file');
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(targetDir, { recursive: true });
writeFileSync(target, png);

const digest = createHash('sha256').update(png).digest('hex');
console.log(`wrote ${target} (${png.length} bytes, 1024x1024, sha256=${digest})`);
