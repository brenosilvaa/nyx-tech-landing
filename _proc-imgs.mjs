import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(join(process.env.USERPROFILE, '.cursor/skills/criar-landing/midia/package.json'));
const sharp = require('sharp');

const raiz = 'D:/Breno/nyx-tech-landing';
const srcDir = join(raiz, 'assets/sources/portfolio');
const outDir = join(raiz, 'assets/landing');
const imgDir = join(raiz, 'assets/img');
mkdirSync(outDir, { recursive: true });
mkdirSync(imgDir, { recursive: true });

const map = {
  'brutus-src.jpg': 'web-brutus',
  'bemore-src': 'web-bemore',
  'gca-src': 'web-gca',
  'magrao-src.png': 'web-magrao',
  'darkline-src.webp': 'web-darkline',
  'clinica-src.webp': 'web-clinica',
  'family-src': 'web-family',
  'falacomigo-src.webp': 'web-falacomigo',
  'gabriela-og': 'web-gabriela',
  'logos-og': 'web-logos',
  'cris-src.webp': 'web-cris',
  'buffet-src.webp': 'web-buffet',
  'nicolas-src.jpg': 'web-nicolas',
};

const files = readdirSync(srcDir);
for (const [srcName, chave] of Object.entries(map)) {
  const found = files.find((f) => f === srcName || f.startsWith(srcName.split('.')[0]));
  if (!found) { console.log('MISSING', srcName); continue; }
  const input = join(srcDir, found);
  const out = join(outDir, chave + '.webp');
  try {
    await sharp(input).resize({ width: 1440, height: 900, fit: 'cover', position: 'top' }).webp({ quality: 78 }).toFile(out);
    console.log('OK', chave, found);
  } catch (e) {
    console.log('FAIL', chave, e.message);
  }
}

// Logo from ig-ideia (has large logo at top) — crop upper portion; also SVG fallback
const ideia = join(outDir, 'ig-ideia.webp');
const meta = await sharp(ideia).metadata();
const cropH = Math.round(meta.height * 0.28);
const logoPng = join(imgDir, 'logo-nyxtech.png');
const logoTransp = join(imgDir, 'logo-nyxtech-transparente.png');
const icone = join(imgDir, 'icone-nyxtech.png');
const compartilhar = join(imgDir, 'compartilhar-nyxtech.jpg');

await sharp(ideia)
  .extract({ left: Math.round(meta.width * 0.18), top: Math.round(meta.height * 0.08), width: Math.round(meta.width * 0.64), height: cropH })
  .resize(640, null)
  .png()
  .toFile(logoPng);

// Make near-black background transparent
const { data, info } = await sharp(logoPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  if (r < 40 && g < 40 && b < 50) data[i + 3] = 0;
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(logoTransp);
await sharp(logoTransp).resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(icone);
await sharp(ideia).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(compartilhar);

// Clean SVG wordmark as backup quality logo
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="640" height="200">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs>
  <path d="M118 42c-34 8-58 38-58 74 0 42 34 76 76 76 28 0 52-14 66-36" fill="none" stroke="url(#g)" stroke-width="14" stroke-linecap="round"/>
  <circle cx="168" cy="78" r="10" fill="#a78bfa"/>
  <text x="230" y="105" fill="#f5f3ff" font-family="Arial Black, Helvetica, sans-serif" font-size="64" font-weight="800" letter-spacing="4">NYXTECH</text>
  <text x="232" y="138" fill="#a78bfa" font-family="Helvetica, Arial, sans-serif" font-size="18" font-weight="500" letter-spacing="10">TECHNOLOGY</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile(join(imgDir, 'logo-nyxtech-marca.png'));
await sharp(Buffer.from(svg)).resize(192, 60, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(join(imgDir, 'icone-nyxtech-wide.png'));
console.log('LOGOS OK', meta.width, meta.height);
