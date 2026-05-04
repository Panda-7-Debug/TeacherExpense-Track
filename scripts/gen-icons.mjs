import sharp from 'sharp';
import { writeFileSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public');

const baseSvg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF7A00"/>
      <stop offset="100%" stop-color="#FF3F8E"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff"/>
      <stop offset="100%" stop-color="#f5f0e8"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <g transform="translate(112,96)">
    <path d="M0 32 a32 32 0 0 1 32 -32 h168 l88 88 v240 a32 32 0 0 1 -32 32 h-224 a32 32 0 0 1 -32 -32 z" fill="url(#paper)"/>
    <path d="M200 0 v64 a24 24 0 0 0 24 24 h64" fill="none" stroke="#FF3F8E" stroke-width="10"/>
    <g stroke="#FF7A00" stroke-width="14" stroke-linecap="round">
      <line x1="48" y1="156" x2="240" y2="156"/>
      <line x1="48" y1="200" x2="240" y2="200"/>
      <line x1="48" y1="244" x2="160" y2="244"/>
    </g>
    <text x="48" y="320" font-family="-apple-system, system-ui, sans-serif"
      font-weight="700" font-size="48" fill="#FF3F8E">$</text>
  </g>
</svg>`;

const maskableSvg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FF7A00"/>
      <stop offset="100%" stop-color="#FF3F8E"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff"/>
      <stop offset="100%" stop-color="#f5f0e8"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(160,144) scale(0.72)">
    <path d="M0 32 a32 32 0 0 1 32 -32 h168 l88 88 v240 a32 32 0 0 1 -32 32 h-224 a32 32 0 0 1 -32 -32 z" fill="url(#paper)"/>
    <path d="M200 0 v64 a24 24 0 0 0 24 24 h64" fill="none" stroke="#FF3F8E" stroke-width="10"/>
    <g stroke="#FF7A00" stroke-width="14" stroke-linecap="round">
      <line x1="48" y1="156" x2="240" y2="156"/>
      <line x1="48" y1="200" x2="240" y2="200"/>
      <line x1="48" y1="244" x2="160" y2="244"/>
    </g>
    <text x="48" y="320" font-family="-apple-system, system-ui, sans-serif"
      font-weight="700" font-size="48" fill="#FF3F8E">$</text>
  </g>
</svg>`;

async function render(svg, size, file) {
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  writeFileSync(join(outDir, file), buf);
  console.log('wrote', file);
}

await render(baseSvg(192), 192, 'icon-192.png');
await render(baseSvg(512), 512, 'icon-512.png');
await render(maskableSvg(512), 512, 'icon-512-maskable.png');
await render(baseSvg(180), 180, 'apple-touch-icon.png');
console.log('done');
