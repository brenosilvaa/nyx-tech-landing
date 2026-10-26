/**
 * Nyx Tech — Testes da leitura de planilha, sem Google
 *
 * Uso: npm test   (rode `npm run site` antes)
 */

import { createServer } from 'node:http';
import { lerCsv, lerPreco, buscarLinhas } from '../src/web/_planilha.mjs';
import { renderizar, conferir } from '../src/web/_motor.mjs';
import { fontes } from '../dist/nyx-tech/api/_fontes.mjs';

let ok = 0;
function assert(cond, msg) {
  if (!cond) throw new Error(`FALHOU: ${msg}`);
  ok++;
}

function iniciais() {
  return new Function(`${fontes.dadosGs}\nreturn DADOS_INICIAIS;`)();
}

function testeCsv() {
  const texto = [
    '"Página","Grupo","Serviço","Preço","Tipo de preço","Observação","Ativo"',
    '"oferta","Presença digital","Landing page comercial","0","avaliação","","sim"',
    '"oferta","Entrega","Publicação e validação","0","avaliação","Deploy e links","sim"',
  ].join('\n');
  const linhas = lerCsv(texto);
  assert(linhas.length === 3, 'CSV: 3 linhas');
  assert(linhas[2][5] === 'Deploy e links', 'CSV: observação');
  assert(lerPreco('2.000') === 2000, 'preço 2.000 → 2000');
  assert(lerPreco('') === 0, 'preço vazio → 0');
  console.log('CSV e preço: ok');
}

function testeMotor() {
  const snap = renderizar(fontes, null);
  const c = conferir(snap.html, snap.dados, { estrito: true });
  assert(!c.problemas.length, `snapshot sem problemas: ${c.problemas.join('; ')}`);
  assert(c.servicos === 6, 'snapshot: 6 serviços');
  assert(snap.html.includes('Nyx Tech'), 'marca no HTML');
  assert(snap.html.includes('wa.me/5516991979898'), 'WhatsApp contato 1');
  assert(snap.html.includes('wa.me/5516982525124'), 'WhatsApp contato 2');
  assert(snap.html.includes('brutusbarbeariarp.com.br'), 'portfólio Brutus');
  assert(snap.html.includes('bemore-mecanica.vercel.app'), 'portfólio BeMore');
  assert(snap.html.includes('gca-detailer.vercel.app'), 'portfólio GCA');
  assert(snap.html.includes('instagram.com/nyxtechbr'), 'Instagram oficial');
  assert(snap.html.includes('id="portfolio"'), 'seção portfólio');
  assert(snap.html.includes('id="porque"'), 'seção diferenciais');
  assert(!snap.html.includes('[REGIÃO'), 'placeholder região escondido');

  const d = iniciais();
  const servicos = d.servicos.map((l) => l.slice());
  const landing = servicos.find((l) => l[2] === 'Landing page comercial');
  landing[6] = 'não';
  servicos.push(['inexistente', '', 'Serviço órfão', 99, 'a partir de', '', 'sim']);

  const textos = d.textos.filter((l) => l[0] !== 'marca.telefone');
  textos.push(['marca.nome', '']);

  const r = renderizar(fontes, { servicos, paginas: d.paginas, textos });
  assert(!r.html.includes('Landing page comercial'), 'serviço inativo some');
  assert(!r.html.includes('Serviço órfão'), 'serviço com página inexistente some');
  assert(r.dados.orfaos.length === 1, 'órfão reportado');
  assert(r.html.includes('(16) 99197-9898'), 'Textos sem telefone: snapshot completa');
  assert(r.dados.marca.nome === 'Nyx Tech', 'Textos com marca vazia: snapshot completa');

  const paginas = d.paginas.map((l) => l.slice());
  paginas.find((l) => l[0] === 'orcamento')[8] = 'não';
  const semCta = renderizar(fontes, { servicos: d.servicos, paginas, textos: d.textos });
  assert(!semCta.html.includes('id="orcamento"'), 'seção com Ativa = não some');

  const textosRegiao = d.textos.map((l) => (l[0] === 'marca.regiao' ? [l[0], 'Ribeirão Preto'] : l));
  const regiao = renderizar(fontes, { servicos: d.servicos, paginas: d.paginas, textos: textosRegiao });
  assert(regiao.html.includes('Ribeirão Preto'), 'região preenchida aparece');

  testeFotos(d, snap);

  const xss = d.servicos.map((l) => l.slice());
  xss[0][2] = '<script>alert(1)</script>';
  const esc = renderizar(fontes, { servicos: xss, paginas: d.paginas, textos: d.textos });
  assert(!esc.html.includes('<script>alert(1)'), 'nome de serviço é escapado');

  console.log('Motor (planilha simulada): ok');
}

function testeFotos(d, snap) {
  const base = { servicos: d.servicos, paginas: d.paginas, textos: d.textos };
  const vazias = d.fotos.map((l) => [l[0], '', l[2], l[3], l[4]]);
  const comFotos = (links, opcoes) =>
    renderizar(
      fontes,
      { ...base, fotos: vazias.map((l) => (links[l[0]] ? [l[0], links[l[0]], l[2], l[3], l[4]] : l)) },
      opcoes,
    );
  const heroFoto = /class="[^"]*\bhero--foto/;

  assert(snap.html.includes('id="processo"'), 'snapshot: processo');
  assert(snap.html.includes('id="studio"'), 'snapshot: galeria studio');
  assert(snap.html.includes('id="portfolio"'), 'snapshot: portfolio');
  assert(heroFoto.test(snap.html), 'snapshot: hero fotográfico');
  assert(snap.html.includes('src="/img/ig-ideia.webp"'), 'chave da aba Fotos vira arquivo em /img');
  assert(/class="faixa__trilho"[\s\S]*?Landing pages/.test(snap.html), 'faixa de serviços');
  assert(snap.html.includes('href="https://www.instagram.com/nyxtechbr/p/'), 'galeria abre posts');

  const nada = comFotos({});
  assert(!nada.html.includes('id="processo"'), 'sem foto: processo escondido');
  assert(!nada.html.includes('id="studio"'), 'sem foto: galeria escondida');
  assert(!nada.html.includes('id="portfolio"'), 'sem foto: portfolio escondido');
  assert(!heroFoto.test(nada.html), 'sem foto: hero tipográfico');

  const umaGaleria = comFotos({ 'galeria-1': 'https://exemplo.com/g1.jpg' });
  assert(!umaGaleria.html.includes('id="studio"'), 'galeria com 1 foto: escondida');
  const duasGaleria = comFotos({
    'galeria-1': 'https://exemplo.com/g1.jpg',
    'galeria-2': 'https://exemplo.com/g2.jpg',
  });
  assert(duasGaleria.html.includes('id="studio"'), 'galeria com 2 fotos: aparece');

  const umPort = comFotos({
    'portfolio-1': 'https://exemplo.com/p1.jpg',
  });
  assert(umPort.html.includes('id="portfolio"'), 'portfolio com 1 item: aparece');

  const og = renderizar(fontes, null, { base: 'https://nyx.exemplo.com' });
  assert(
    /og:image" content="https:\/\/nyx\.exemplo\.com\/img\/compartilhar-nyxtech\.jpg"/.test(og.html),
    'og:image = compartilhar absoluto',
  );
}

async function testeGviz() {
  const d = iniciais();
  const csv = (cab, linhas) =>
    [cab, ...linhas].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const abas = {
    Serviços: csv(
      ['Página', 'Grupo', 'Serviço', 'Preço', 'Tipo de preço', 'Observação', 'Ativo'],
      d.servicos.map((l) => l.map((c, i) => (i === 3 ? Number(c).toLocaleString('pt-BR') : c))),
    ),
    Páginas: csv(
      ['Página', 'Categoria', 'Título', 'Chamada', 'Layout', 'Botão', 'Fundo', 'Foto', 'Ativa'],
      d.paginas,
    ),
    Textos: csv(['Chave', 'Valor'], d.textos),
    Fotos: csv(
      ['Posição', 'Link', 'Descrição', 'Foco', 'Abrir'],
      d.fotos.map((l) => (l[0] === 'capa' ? [l[0], 'https://exemplo.com/c.jpg', l[2], '50% 40%', l[4]] : l)),
    ),
  };

  const servidor = createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.includes('/privada/')) {
      res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>Login</title>');
      return;
    }
    const aba = u.searchParams.get('sheet');
    if (!abas[aba]) return res.writeHead(400).end();
    res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8' }).end(abas[aba]);
  });
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  process.env.GVIZ_BASE = `http://127.0.0.1:${servidor.address().port}`;

  try {
    const linhas = await buscarLinhas('publica');
    assert(linhas.servicos.length === 6, 'gviz: 6 serviços lidos');
    const r = renderizar(fontes, linhas);
    assert(!conferir(r.html, r.dados, { estrito: true }).problemas.length, 'gviz: render estrito ok');
    assert(
      r.html.includes('src="https://exemplo.com/c.jpg"') && r.html.includes('object-position:50% 40%'),
      'gviz: aba Fotos lida',
    );

    delete abas.Fotos;
    const semFotos = await buscarLinhas('publica');
    assert(Array.isArray(semFotos.fotos) && !semFotos.fotos.length, 'gviz: sem aba Fotos ok');

    let erro = '';
    try {
      await buscarLinhas('privada');
    } catch (e) {
      erro = e.message;
    }
    assert(/não está pública/.test(erro), 'planilha privada: erro claro');
  } finally {
    servidor.close();
    delete process.env.GVIZ_BASE;
  }
  console.log('buscarLinhas (gviz falso): ok');
}

async function main() {
  testeCsv();
  testeMotor();
  await testeGviz();
  console.log(`\n${ok} verificações passaram. Sem Google, sem Vercel.`);
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
