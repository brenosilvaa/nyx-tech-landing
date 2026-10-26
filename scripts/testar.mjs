/**
 * Confere o site/ gerado: contatos, links, imagens, SEO e ausência de Instagram.
 * `--online` também abre cada link externo do portfólio.
 */

import { readFile, access } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projetos, contatos } from '../src/dados.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(raiz, 'site');
const html = await readFile(join(SITE, 'index.html'), 'utf8');

const falhas = [];
let ok = 0;
const conferir = (cond, msg) => (cond ? ok++ : falhas.push(msg));

for (const c of contatos) {
  conferir(html.includes(`https://wa.me/${c.numero}?text=`), `WhatsApp ${c.telefone} com mensagem`);
  conferir(html.includes(c.telefone), `Telefone ${c.telefone} visível`);
}
const mensagens = [...html.matchAll(/wa\.me\/\d+\?text=([^"]+)"/g)].map((m) => decodeURIComponent(m[1]));
conferir(mensagens.length >= 4 && mensagens.every((m) => m.startsWith('Olá!')), 'Mensagens do WhatsApp codificadas');

conferir(!/instagram/i.test(html), 'Nenhuma referência ao Instagram');

for (const p of projetos) {
  conferir(html.includes(`href="${p.url}"`), `Link do projeto ${p.nome}`);
}

const ancoras = [...html.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
for (const a of new Set(ancoras)) conferir(html.includes(`id="${a}"`), `Âncora #${a} existe`);

const imagens = [...new Set([...html.matchAll(/(?:src|href)="(\/img\/[^"?]+)"/g)].map((m) => m[1]))];
for (const img of imagens) {
  try {
    await access(join(SITE, img));
    ok++;
  } catch {
    falhas.push(`Imagem ausente: ${img}`);
  }
}

const semAlt = [...html.matchAll(/<img(?![^>]*\balt=)[^>]*>/g)];
conferir(!semAlt.length, 'Toda imagem tem alt');
conferir((html.match(/<h1[\s>]/g) || []).length === 1, 'Um único h1');
conferir(/<title>[^<]+<\/title>/.test(html), 'title');
conferir(/name="description"/.test(html), 'meta description');
conferir(/property="og:image"/.test(html), 'og:image');
conferir(/rel="icon"/.test(html), 'favicon');
conferir(!html.includes('undefined'), 'Sem "undefined" no HTML');
conferir([...html.matchAll(/target="_blank"(?![^>]*rel="noopener")/g)].length === 0, 'target=_blank com noopener');

if (process.argv.includes('--online')) {
  await Promise.all(
    projetos.map(async (p) => {
      try {
        const r = await fetch(p.url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
        conferir(r.ok, `${p.nome} respondeu ${r.status}`);
      } catch (e) {
        falhas.push(`${p.nome} inacessível daqui (${e.cause?.code || e.name})`);
      }
    }),
  );
}

if (falhas.length) {
  console.error(`${falhas.length} falha(s):`);
  falhas.forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
}
console.log(`${ok} verificações passaram.`);
