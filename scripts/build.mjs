/**
 * Gera site/ (pasta publicada na Vercel): index.html, CSS, JS e vercel.json.
 * As imagens vêm de `npm run imagens` (site/img).
 */

import { writeFile, copyFile, readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { montarPagina } from '../src/pagina.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(raiz, 'site');

const VERCEL = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  cleanUrls: true,
  headers: [
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, immutable' }] },
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
};

await mkdir(SITE, { recursive: true });
const [css, js] = await Promise.all([
  readFile(join(raiz, 'src', 'styles.css'), 'utf8'),
  readFile(join(raiz, 'src', 'main.js'), 'utf8'),
]);
const versao = createHash('sha1').update(css + js).digest('hex').slice(0, 8);

await copyFile(join(raiz, 'src', 'styles.css'), join(SITE, 'styles.css'));
await copyFile(join(raiz, 'src', 'main.js'), join(SITE, 'main.js'));
await writeFile(join(SITE, 'index.html'), montarPagina({ versao }), 'utf8');
await writeFile(join(SITE, 'vercel.json'), `${JSON.stringify(VERCEL, null, 2)}\n`, 'utf8');
await writeFile(join(SITE, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8');

console.log(`site/ pronto (versão ${versao})`);
