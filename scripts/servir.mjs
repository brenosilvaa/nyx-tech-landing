/**
 * Nyx Tech — Servidor local que imita a Vercel
 *
 * Serve dist/nyx-tech/ em http://127.0.0.1:8150 com as mesmas rotas:
 *   /            → api/index.mjs
 *   /api/estado  → api/estado.mjs
 *   /img         → arquivos
 *
 * Uso:
 *   npm run servir                         → snapshot
 *   PLANILHA_ID=... npm run servir         → lê a planilha de verdade
 *   npm run servir -- --rede               → também no Wi-Fi (abrir no celular)
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { join, extname, resolve, normalize, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'nyx-tech');
const PORTA = Number(process.env.PORTA || 8150);
const NA_REDE = process.argv.includes('--rede');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
};

const funcoes = {
  '/': 'index.mjs',
  '/api': 'index.mjs',
  '/api/index': 'index.mjs',
  '/api/estado': 'estado.mjs',
};

/** Acrescenta ao `res` do Node o `status()` que a Vercel oferece. */
function comoVercel(res) {
  res.status = (codigo) => {
    res.statusCode = codigo;
    return res;
  };
  return res;
}

createServer(async (req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/\/$/, '') || '/';
  try {
    if (funcoes[caminho]) {
      const mod = await import(pathToFileURL(join(raiz, 'api', funcoes[caminho])).href);
      await mod.default(req, comoVercel(res));
      return;
    }
    if (!/^\/img\/|^\/robots\.txt$/.test(caminho)) {
      res.writeHead(404).end('Não encontrado');
      return;
    }
    const alvo = join(raiz, normalize(caminho).replace(/^([/\\])+/, ''));
    if (!alvo.startsWith(raiz + sep)) {
      res.writeHead(403).end('Fora da pasta');
      return;
    }
    const corpo = await readFile(alvo);
    res.writeHead(200, { 'content-type': TIPOS[extname(alvo).toLowerCase()] || 'application/octet-stream' });
    res.end(corpo);
  } catch (e) {
    if (!res.headersSent) res.writeHead(e.code === 'ENOENT' ? 404 : 500);
    res.end(e.code === 'ENOENT' ? 'Não encontrado' : String(e.message));
  }
}).listen(PORTA, NA_REDE ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Landing        http://127.0.0.1:${PORTA}/`);
  console.log(`Diagnóstico    http://127.0.0.1:${PORTA}/api/estado`);
  console.log(`PLANILHA_ID    ${process.env.PLANILHA_ID || '(não definida → snapshot)'}`);
  if (NA_REDE) {
    for (const i of Object.values(networkInterfaces()).flat()) {
      if (i && i.family === 'IPv4' && !i.internal) console.log(`No celular     http://${i.address}:${PORTA}/`);
    }
  }
});
