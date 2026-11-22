import fs from 'fs';
import zlib from 'zlib';

function decodePng(buffer: Buffer) {
  let offset = 8;
  let width = 0, height = 0, colorType = 0;
  const idatChunks: Buffer[] = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    if (type === 'IHDR') {
      width = buffer.readUInt32BE(offset + 8);
      height = buffer.readUInt32BE(offset + 12);
      colorType = buffer[offset + 17];
    } else if (type === 'IDAT') {
      idatChunks.push(buffer.subarray(offset + 8, offset + 8 + length));
    } else if (type === 'IEND') break;
    offset += 12 + length;
  }
  const decompressed = zlib.inflateSync(Buffer.concat(idatChunks));
  const bytesPerPixel = colorType === 6 ? 4 : colorType === 2 ? 3 : 1;
  const stride = width * bytesPerPixel;
  const rgba = Buffer.alloc(width * height * 4);
  let srcPos = 0;
  const prevRow = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filterType = decompressed[srcPos++];
    const currentRow = Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const raw = decompressed[srcPos++];
      const a = i >= bytesPerPixel ? currentRow[i - bytesPerPixel] : 0;
      const b = prevRow[i];
      const c = i >= bytesPerPixel ? prevRow[i - bytesPerPixel] : 0;
      let val = 0;
      if (filterType === 0) val = raw;
      else if (filterType === 1) val = (raw + a) & 0xff;
      else if (filterType === 2) val = (raw + b) & 0xff;
      else if (filterType === 3) val = (raw + Math.floor((a + b) / 2)) & 0xff;
      else if (filterType === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        val = (raw + pr) & 0xff;
      }
      currentRow[i] = val;
    }
    currentRow.copy(prevRow);
    for (let x = 0; x < width; x++) {
      const dstIdx = (y * width + x) * 4;
      if (colorType === 6) {
        rgba[dstIdx] = currentRow[x * 4];
        rgba[dstIdx + 1] = currentRow[x * 4 + 1];
        rgba[dstIdx + 2] = currentRow[x * 4 + 2];
        rgba[dstIdx + 3] = currentRow[x * 4 + 3];
      } else if (colorType === 2) {
        rgba[dstIdx] = currentRow[x * 3];
        rgba[dstIdx + 1] = currentRow[x * 3 + 1];
        rgba[dstIdx + 2] = currentRow[x * 3 + 2];
        rgba[dstIdx + 3] = 255;
      }
    }
  }
  return { width, height, rgba };
}

const img = decodePng(fs.readFileSync('public/assets/aistudio/image_64d7587e.png'));
const midX = Math.floor(img.width / 2);

function analyzeHalf(x0: number, x1: number, side: string) {
  let skinCount = 0;
  let lapSum = 0;
  let smoothPixels = 0; // skin pixels with very low gradient (waxy smoothing)
  let porePixels = 0;   // skin pixels with healthy micro-pore gradient

  const y0 = Math.floor(img.height * 0.20);
  const y1 = Math.floor(img.height * 0.75);

  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      const idx = (y * img.width + x) * 4;
      const r = img.rgba[idx], g = img.rgba[idx + 1], b = img.rgba[idx + 2];
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      const isSkin =
        (cb >= 70 && cb <= 140 && cr >= 125 && cr <= 185) ||
        (r > 40 && g > 20 && b > 12 && r >= g && r >= b);

      if (isSkin) {
        const up = img.rgba[((y - 1) * img.width + x) * 4];
        const down = img.rgba[((y + 1) * img.width + x) * 4];
        const left = img.rgba[(y * img.width + (x - 1)) * 4];
        const right = img.rgba[(y * img.width + (x + 1)) * 4];
        const lap = Math.abs(4 * r - up - down - left - right);
        lapSum += lap;
        skinCount++;
        if (lap < 8.0) smoothPixels++;
        if (lap >= 14.0) porePixels++;
      }
    }
  }

  const meanLap = skinCount > 0 ? lapSum / skinCount : 0;
  const smoothRatio = skinCount > 0 ? smoothPixels / skinCount : 0;
  const poreRatio = skinCount > 0 ? porePixels / skinCount : 0;

  console.log(`${side}:`);
  console.log(`  Skin pixels: ${skinCount}`);
  console.log(`  Mean Laplacian (porosity): ${meanLap.toFixed(2)}`);
  console.log(`  Smooth ratio (waxy): ${(smoothRatio * 100).toFixed(1)}%`);
  console.log(`  Pore ratio (natural micro-detail): ${(poreRatio * 100).toFixed(1)}%`);

  return { meanLap, smoothRatio, poreRatio, skinCount };
}

const leftRes = analyzeHalf(10, midX - 10, 'PHOTO A (LEFT)');
const rightRes = analyzeHalf(midX + 10, img.width - 10, 'PHOTO B (RIGHT)');

// Verdict logic
let verdict = 'NEITHER';
if (leftRes.smoothRatio > rightRes.smoothRatio + 0.15 || leftRes.poreRatio < rightRes.poreRatio * 0.70) {
  verdict = 'LEFT';
} else if (rightRes.smoothRatio > leftRes.smoothRatio + 0.15 || rightRes.poreRatio < leftRes.poreRatio * 0.70) {
  verdict = 'RIGHT';
}

console.log(`\n========================================`);
console.log(`DECISION: Which photo is FAKE? -> ${verdict}`);
console.log(`========================================`);
