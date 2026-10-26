/**
 * Publica site/ em produção na Vercel e aponta nyx-tech.vercel.app para o novo deploy.
 */

import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(raiz, 'site');
const DOMINIO = 'nyx-tech.vercel.app';

const vercel = (args) =>
  execFileSync('npx', ['--yes', 'vercel@latest', ...args, '--cwd', SITE], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();

const url = vercel(['deploy', '--prod', '--yes']).split(/\s+/).filter((l) => l.startsWith('https://')).pop();
if (!url) throw new Error('A Vercel não devolveu a URL do deploy.');
console.log(`Deploy: ${url}`);

vercel(['alias', 'set', url, DOMINIO]);
console.log(`Produção: https://${DOMINIO}`);
