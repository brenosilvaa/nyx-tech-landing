/**
 * Gera site/img a partir do logo oficial e das capturas reais dos projetos.
 *
 *   assets/brand/logo-oficial.png  → lua, wordmark, favicon e og (fundo transparente)
 *   assets/shots/<id>-d.png        → img/projetos/<id>.webp     (1440×900 → 1200×750)
 *   assets/shots/<id>-m.png        → img/projetos/<id>-m.webp   (390×844 → 390 px)
 */

import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = join(raiz, 'site', 'img');
const LOGO = join(raiz, 'assets', 'brand', 'logo-oficial.png');
const FUNDO = { r: 5, g: 6, b: 11 };

/** Linhas brancas sobre o azul-noite do arquivo oficial → branco com alfa pela luminância. */
async function logoTransparente() {
  const { data, info } = await sharp(LOGO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const saida = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const a = Math.max(0, Math.min(1, (lum - 52) / 150));
    saida[j] = saida[j + 1] = saida[j + 2] = 255;
    saida[j + 3] = Math.round(a * 255);
  }
  return sharp(saida, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

async function recorte(png, top, height) {
  const { width } = await sharp(png).metadata();
  const faixa = await sharp(png).extract({ left: 0, top, width, height }).png().toBuffer();
  return sharp(faixa).trim({ threshold: 1 }).png().toBuffer();
}

async function marca() {
  await mkdir(SAIDA, { recursive: true });
  const transp = await logoTransparente();
  const { height } = await sharp(transp).metadata();
  const escala = height / 1024;

  const completo = await sharp(transp).trim({ threshold: 1 }).png().toBuffer();
  const lua = await recorte(transp, Math.round(220 * escala), Math.round(320 * escala));
  const palavra = await recorte(transp, Math.round(570 * escala), Math.round(110 * escala));
  const subtitulo = await recorte(transp, Math.round(690 * escala), Math.round(60 * escala));

  await sharp(completo).resize({ width: 520 }).png().toFile(join(SAIDA, 'logo.png'));
  await sharp(lua).resize({ height: 160 }).png().toFile(join(SAIDA, 'lua.png'));
  await sharp(palavra).resize({ height: 64 }).png().toFile(join(SAIDA, 'nyxtech.png'));
  await sharp(subtitulo).resize({ height: 20 }).png().toFile(join(SAIDA, 'technology.png'));

  const icone = async (lado, arquivo) => {
    const miolo = await sharp(lua).resize({ height: Math.round(lado * 0.62), width: Math.round(lado * 0.62), fit: 'inside' }).png().toBuffer();
    await sharp({ create: { width: lado, height: lado, channels: 4, background: { ...FUNDO, alpha: 1 } } })
      .composite([{ input: miolo, gravity: 'center' }])
      .png()
      .toFile(join(SAIDA, arquivo));
  };
  await icone(32, 'favicon-32.png');
  await icone(180, 'apple-touch-icon.png');
  await icone(512, 'icon-512.png');

  const og = await sharp(completo).resize({ height: 380 }).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: { ...FUNDO, alpha: 1 } } })
    .composite([{ input: og, gravity: 'center' }])
    .jpeg({ quality: 88 })
    .toFile(join(SAIDA, 'og.jpg'));
}

async function projetos() {
  const origem = join(raiz, 'assets', 'shots');
  const destino = join(SAIDA, 'projetos');
  await mkdir(destino, { recursive: true });
  for (const arquivo of await readdir(origem)) {
    const m = arquivo.match(/^([\w-]+)-(d|m)\.png$/);
    if (!m) continue;
    const [, id, tipo] = m;
    const img = sharp(join(origem, arquivo));
    if (tipo === 'd') await img.resize({ width: 1200 }).webp({ quality: 80 }).toFile(join(destino, `${id}.webp`));
    else await img.resize({ width: 390 }).webp({ quality: 80 }).toFile(join(destino, `${id}-m.webp`));
  }
}

await marca();
await projetos();
console.log('Imagens geradas em site/img');
