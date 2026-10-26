/**
 * Nyx Tech — Build da versão publicada (Vercel)
 *
 * Monta dist/nyx-tech/, que a Vercel serve assim:
 *
 *   /            → api/index.mjs renderiza lendo a planilha (ou o snapshot)
 *   /api/estado  → diagnóstico: planilha ou snapshot?
 *   /img/*       → imagens como arquivos (cache longo)
 *
 * O nome da pasta vira o nome do projeto (e o subdomínio) na Vercel.
 *
 * Uso: npm run site
 */

import { readFile, writeFile, mkdir, copyFile, readdir, rm } from 'node:fs/promises';
import { join, basename, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderizar, conferir } from '../src/web/_motor.mjs';
import { imagens, fotosArquivos } from '../src/data/site.mjs';

export const PROJETO = 'nyx-tech';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const APPS = join(raiz, 'apps-script');
const WEB = join(raiz, 'src', 'web');
const DIR = join(raiz, 'dist', PROJETO);

const VERCEL = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  rewrites: [{ source: '/', destination: '/api' }],
  headers: [
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
  ],
};

/** Limpa a pasta de deploy, menos o `.vercel` que amarra o projeto. */
async function limparPasta() {
  await mkdir(DIR, { recursive: true });
  for (const nome of await readdir(DIR)) {
    if (nome === '.vercel') continue;
    await rm(join(DIR, nome), { recursive: true, force: true });
  }
}

async function main() {
  await limparPasta();
  for (const sub of ['api', 'img']) await mkdir(join(DIR, sub), { recursive: true });

  const urls = {};
  for (const [chave, caminho] of Object.entries({ ...imagens, ...fotosArquivos })) {
    const arquivo = basename(caminho);
    await copyFile(join(raiz, caminho), join(DIR, 'img', arquivo));
    urls[chave] = `/img/${arquivo}`;
  }

  const [codigo, dadosGs, pagina, estilos] = await Promise.all(
    ['Codigo.gs', 'Dados.gs', 'pagina.html', 'estilos.html'].map((f) => readFile(join(APPS, f), 'utf8')),
  );
  const fontes = { codigo, dadosGs, pagina, estilos, imagens: urls };

  await writeFile(
    join(DIR, 'api', '_fontes.mjs'),
    `/**
 * GERADO AUTOMATICAMENTE por scripts/gerar-site.mjs — não edite aqui.
 * Codigo.gs + template + CSS + carga inicial (snapshot quando a planilha falha).
 */

export const fontes = ${JSON.stringify(fontes, null, 2)};
`,
    'utf8',
  );

  for (const arquivo of ['_motor.mjs', '_planilha.mjs', 'index.mjs', 'estado.mjs']) {
    await copyFile(join(WEB, arquivo), join(DIR, 'api', arquivo));
  }

  await writeFile(join(DIR, 'package.json'), `${JSON.stringify({ type: 'module', engines: { node: '>=22' } }, null, 2)}\n`);
  await writeFile(join(DIR, 'vercel.json'), `${JSON.stringify(VERCEL, null, 2)}\n`, 'utf8');
  await writeFile(join(DIR, 'robots.txt'), 'User-agent: *\nDisallow:\n', 'utf8');
  await writeFile(join(DIR, '.vercelignore'), 'node_modules\n', 'utf8');

  const { html, dados } = renderizar(fontes, null);
  const { folhas, servicos, problemas } = conferir(html, dados, { estrito: true });
  if (problemas.length) {
    console.error('Não vou publicar uma landing com problema:');
    problemas.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }

  const usadas = [...new Set([...html.matchAll(/\/img\/[\w.-]+/g)].map((m) => m[0]))];
  const faltando = usadas.filter((u) => !Object.values(urls).includes(u));
  if (faltando.length) {
    console.error(`Imagens referenciadas e ausentes: ${faltando.join(', ')}`);
    process.exit(1);
  }

  await writeFile(join(raiz, 'dist', 'previa.html'), html, 'utf8');

  console.log(`Pasta pronta para publicar: ${DIR}`);
  console.log(`  ${folhas} seções · ${servicos} serviços · HTML de ${(html.length / 1024).toFixed(0)} KB`);
  console.log('');
  console.log('Planilha (uma vez):  npx vercel env add PLANILHA_ID production  → e redeploy');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
