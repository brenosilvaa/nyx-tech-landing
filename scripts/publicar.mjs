/**
 * Publica site/ em produção na Vercel e aponta nyx-tech.vercel.app para o novo deploy.
 */

import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(raiz, 'site');
const DOMINIO = 'nyx-tech.vercel.app';

// No GitHub Actions o login vem do secret VERCEL_TOKEN; na máquina local, do `vercel login`.
const token = process.env.VERCEL_TOKEN ? ['--token', process.env.VERCEL_TOKEN] : [];

const vercel = (args) =>
  execFileSync('npx', ['--yes', 'vercel@latest', ...args, ...token, '--cwd', SITE], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();

const saida = vercel(['deploy', '--prod', '--yes']);
const url = (saida.match(/https:\/\/[a-z0-9-]+-[a-z0-9]+-[a-z0-9-]+\.vercel\.app/gi) || [])
  .find((u) => !u.endsWith(`//${DOMINIO}`) && !u.includes('nyx-tech-henna'));
if (!url) throw new Error('A Vercel não devolveu a URL do deploy.');
console.log(`Deploy: ${url}`);

vercel(['alias', 'set', url, DOMINIO]);
console.log(`Produção: https://${DOMINIO}`);
