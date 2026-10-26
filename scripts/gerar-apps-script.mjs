/**
 * GCA DETAILER — Gera as peças derivadas do projeto do Apps Script
 *
 *   apps-script/Dados.gs     → carga inicial (linhas das 4 abas) = snapshot
 *   apps-script/Imagens.gs   → logo em data URI (a versão Google não tem /img)
 *   apps-script/estilos.html → src/styles.css
 *
 * Codigo.gs e pagina.html são escritos à mão e não são tocados aqui.
 * Sem Chrome: o logo já é PNG leve, entra como está.
 *
 * Uso: npm run sheets
 */

import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { textos, paginas, servicos, fotos, imagens } from '../src/data/site.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(raiz, 'apps-script');

const linhasServicos = () =>
  servicos.map((s) => [s.pagina, s.grupo, s.nome, s.preco, s.tipo, s.obs || '', s.ativo || 'sim']);

const linhasPaginas = () =>
  paginas.map((p) => [p.id, p.categoria, p.titulo, p.chamada, p.layout, p.botao, p.fundo, p.foto, 'sim']);

const tabela = (linhas) =>
  linhas.map((l) => `    [${l.map((c) => JSON.stringify(c)).join(', ')}],`).join('\n');

function conferirDados() {
  const ids = new Set(paginas.map((p) => p.id));
  if (ids.size !== paginas.length) throw new Error('Há ids de página repetidos em src/data/site.mjs.');
  const orfaos = servicos.filter((s) => !ids.has(s.pagina));
  if (orfaos.length) throw new Error(`Serviço com página inexistente: ${orfaos.map((s) => s.nome).join(', ')}`);
  const precoRuim = servicos.filter((s) => !Number.isInteger(s.preco) || s.preco < 0);
  if (precoRuim.length) throw new Error(`Preço deve ser inteiro em reais: ${precoRuim.map((s) => s.nome).join(', ')}`);
}

async function escreverDados() {
  await writeFile(
    join(DIR, 'Dados.gs'),
    `/**
 * GERADO AUTOMATICAMENTE por scripts/gerar-apps-script.mjs — não edite aqui.
 * Fonte: src/data/site.mjs
 *
 * Carga inicial da planilha, usada pela função \`instalar\` e como snapshot do
 * site quando a planilha não responde. Depois de instalada, quem manda é a
 * planilha.
 */

const DADOS_INICIAIS = {
  servicos: [
${tabela(linhasServicos())}
  ],
  paginas: [
${tabela(linhasPaginas())}
  ],
  textos: [
${tabela(textos)}
  ],
  fotos: [
${tabela(fotos)}
  ],
};
`,
    'utf8',
  );
}

async function escreverImagens() {
  const tipos = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
  const partes = [];
  let total = 0;
  for (const [chave, caminho] of Object.entries(imagens)) {
    const bytes = await readFile(join(raiz, caminho));
    const url = `data:${tipos[extname(caminho).toLowerCase()]};base64,${bytes.toString('base64')}`;
    partes.push(`  ${chave}: '${url}',`);
    total += url.length;
  }
  await writeFile(
    join(DIR, 'Imagens.gs'),
    `/**
 * GERADO AUTOMATICAMENTE por scripts/gerar-apps-script.mjs — não edite aqui.
 * Imagens do projeto em data URI (só a versão Apps Script usa; a Vercel serve /img).
 */

const IMAGENS = {
${partes.join('\n')}
};
`,
    'utf8',
  );
  return total;
}

async function escreverEstilos() {
  const css = await readFile(join(raiz, 'src', 'styles.css'), 'utf8');
  if (/<!--/.test(css)) throw new Error('styles.css tem comentário HTML — isso apaga a paleta dentro de <style>.');
  await writeFile(
    join(DIR, 'estilos.html'),
    `/* GERADO AUTOMATICAMENTE por scripts/gerar-apps-script.mjs — não edite aqui.
   Fonte: src/styles.css */\n${css}`,
    'utf8',
  );
  return css.length;
}

async function main() {
  conferirDados();
  await escreverDados();
  const peso = await escreverImagens();
  const css = await escreverEstilos();
  console.log(`Dados.gs     · ${servicos.length} serviços · ${paginas.length} seções · ${textos.length} textos · ${fotos.length} fotos`);
  console.log(`Imagens.gs   · ${(peso / 1024).toFixed(0)} KB`);
  console.log(`estilos.html · ${(css / 1024).toFixed(0)} KB`);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
